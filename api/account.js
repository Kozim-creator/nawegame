// Регистрация, вход, сохранение прогресса и общая карта. Хранилище — Upstash Redis.
const crypto = require('crypto');

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const KEY = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(...cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: JSON.stringify(cmd) });
  const data = await r.json();
  if (data.error) throw new Error(data.error);
  return data.result;
}
const sign = (s) => crypto.createHmac('sha256', KEY).update('session:' + s).digest('base64url');
const safeEqual = (a, b) => {
  const x = crypto.createHash('sha256').update(String(a)).digest();
  const y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
};
const makeToken = (id) => {
  const data = Buffer.from(JSON.stringify({ id, exp: Date.now() + 30 * 864e5 })).toString('base64url');
  return data + '.' + sign(data);
};
const readToken = (token) => {
  const [data, sig] = String(token || '').split('.');
  if (!data || !sig || !safeEqual(sig, sign(data))) return null;
  const t = JSON.parse(Buffer.from(data, 'base64url').toString());
  return t.exp > Date.now() ? t.id : null;
};
const clean = (p) => {
  const text = JSON.stringify(p && typeof p === 'object' ? p : {});
  return text.length > 20000 ? null : text;
};

module.exports = async (req, res) => {
  const reply = (status, body) => res.status(status).json(body);
  if (req.method !== 'POST') return reply(405, { error: 'Только POST' });
  if (!URL_ || !KEY) return reply(500, { error: 'База данных не подключена (см. README)' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  if (!body) return reply(400, { error: 'Пустой запрос' });

  try {
    if (body.action === 'getmap') {
      const map = await redis('GET', 'map');
      return reply(200, { map: map ? JSON.parse(map) : null });
    }
    if (body.action === 'setmap') {
      const admin = process.env.ADMIN_PASSWORD;
      if (!admin || !safeEqual(body.password, admin)) return reply(403, { error: 'Неверный пароль админа' });
      const map = clean(body.map);
      if (!map) return reply(400, { error: 'Карта слишком большая' });
      await redis('SET', 'map', map);
      return reply(200, { ok: true });
    }
    if (body.action === 'register' || body.action === 'login') {
      const nick = String(body.nick || '').trim();
      const password = String(body.password || '');
      if (!/^[A-Za-zА-Яа-яЁё0-9_-]{3,16}$/.test(nick)) return reply(400, { error: 'Ник: 3–16 букв, цифр, _ или -' });
      if (password.length < 6 || password.length > 64) return reply(400, { error: 'Пароль: от 6 до 64 символов' });
      const id = nick.toLowerCase();
      // не больше 10 попыток в минуту на один ник
      const tries = await redis('INCR', 'try:' + id);
      if (tries === 1) await redis('EXPIRE', 'try:' + id, 60);
      if (tries > 10) return reply(429, { error: 'Слишком много попыток, подождите минуту' });

      if (body.action === 'register') {
        const salt = crypto.randomBytes(16).toString('hex');
        const hash = crypto.scryptSync(password, salt, 32).toString('hex');
        const created = await redis('SET', 'user:' + id, JSON.stringify({ nick, salt, hash }), 'NX');
        if (!created) return reply(409, { error: 'Такой ник уже занят' });
        await redis('SET', 'save:' + id, clean(body.progress) || '{}');
        return reply(200, { token: makeToken(id), nick });
      }
      const raw = await redis('GET', 'user:' + id);
      const user = raw && JSON.parse(raw);
      if (!user || !safeEqual(crypto.scryptSync(password, user.salt, 32).toString('hex'), user.hash)) {
        return reply(403, { error: 'Неверный ник или пароль' });
      }
      const progress = await redis('GET', 'save:' + id);
      return reply(200, { token: makeToken(id), nick: user.nick, progress: progress ? JSON.parse(progress) : null });
    }
    const id = readToken(body.token);
    if (!id) return reply(401, { error: 'Войдите в аккаунт заново' });
    if (body.action === 'load') {
      const progress = await redis('GET', 'save:' + id);
      return reply(200, { progress: progress ? JSON.parse(progress) : null });
    }
    if (body.action === 'save') {
      const progress = clean(body.progress);
      if (!progress) return reply(400, { error: 'Слишком много данных' });
      await redis('SET', 'save:' + id, progress);
      return reply(200, { ok: true });
    }
    return reply(400, { error: 'Неизвестное действие' });
  } catch (e) {
    return reply(500, { error: 'Ошибка базы данных' });
  }
};
