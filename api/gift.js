// Коды подарков. Пароль админа задаётся в Vercel: переменная ADMIN_PASSWORD (не в коде).
const crypto = require('crypto');

module.exports = (req, res) => {
  const reply = (status, body) => res.status(status).json(body);
  if (req.method !== 'POST') return reply(405, { error: 'Только POST' });
  const secret = process.env.ADMIN_PASSWORD;
  if (!secret || secret.length < 8) return reply(500, { error: 'На Vercel не задан ADMIN_PASSWORD (минимум 8 символов)' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  if (!body) return reply(400, { error: 'Пустой запрос' });

  const sign = (data) => crypto.createHmac('sha256', secret).update(data).digest('base64url');
  const same = (a, b) => {
    const x = crypto.createHash('sha256').update(String(a)).digest();
    const y = crypto.createHash('sha256').update(String(b)).digest();
    return crypto.timingSafeEqual(x, y);
  };
  const player = String(body.player || '').trim().toUpperCase();

  if (body.action === 'check') {
    if (!same(body.password, secret)) return setTimeout(() => reply(403, { error: 'Неверный пароль' }), 1500);
    return reply(200, { ok: true });
  }

  if (body.action === 'make') {
    if (!same(body.password, secret)) return setTimeout(() => reply(403, { error: 'Неверный пароль' }), 1500);
    const coins = Math.floor(Number(body.coins) || 0);
    if (!/^[A-Z0-9]{8}$/.test(player)) return reply(400, { error: 'ID игрока — 8 букв и цифр' });
    if (coins < 0 || coins > 10000000) return reply(400, { error: 'Сумма от 0 до 10 000 000' });
    const data = Buffer.from(JSON.stringify({ p: player, c: coins, u: body.unlock ? 1 : 0, n: crypto.randomBytes(6).toString('hex') })).toString('base64url');
    return reply(200, { code: data + '.' + sign(data) });
  }

  if (body.action === 'redeem') {
    const [data, sig] = String(body.code || '').trim().split('.');
    if (!data || !sig || !same(sig, sign(data))) return reply(400, { error: 'Неверный код' });
    const gift = JSON.parse(Buffer.from(data, 'base64url').toString());
    if (gift.p !== player) return reply(400, { error: 'Этот код для другого игрока' });
    return reply(200, { coins: gift.c, unlock: !!gift.u, id: gift.n });
  }
  return reply(400, { error: 'Неизвестное действие' });
};
