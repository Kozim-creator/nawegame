// Версия для своего сайта: онлайн через PeerJS (напрямую между игроками) и подарочные коды.
(() => {
  if (window.claude && window.claude.use) return;

  if (!S.pid) {
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    S.pid = [...crypto.getRandomValues(new Uint8Array(8))].map((v) => abc[v % abc.length]).join('');
    save();
  }
  if (!S.nick) S.nick = 'Боец-' + S.pid.slice(0, 3);
  if (!S.used) S.used = [];

  /* ---------- онлайн: первый в комнате — хост, он пересылает позиции остальным ---------- */
  function join(name) {
    return new Promise((resolve, reject) => {
      if (!window.Peer) return reject(new Error('PeerJS не загрузился'));
      const hostId = 'rubezh-game-' + name;
      let done = false, peer = null, timer = null, loop = null;
      let myId = '', mine = {}, others = {};
      const fail = (e) => { if (done) return; done = true; clearTimeout(timer); peer && peer.destroy(); reject(e); };
      const ready = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resolve({
          peers: () => [{ peer: myId, sameTab: true, presence: mine }].concat(
            Object.keys(others).filter((id) => id !== myId).map((id) => ({
              peer: id, sameTab: false, presence: others[id] || {}, by: others[id] && others[id].g && others[id].g.nick,
            }))),
          presence: async (v) => { if (v.g) v.g.nick = S.nick; mine = v; },
          leave: async () => { clearInterval(loop); peer.destroy(); },
        });
      };
      timer = setTimeout(() => fail(new Error('timeout')), 12000);

      const asHost = () => {
        const conns = {};
        peer = new Peer(hostId);
        peer.on('open', (id) => {
          myId = id;
          loop = setInterval(() => {
            const all = Object.assign({}, others, { [myId]: mine });
            for (const c of Object.values(conns)) if (c.open) c.send({ all });
          }, 60);
          ready();
        });
        peer.on('connection', (c) => {
          c.on('open', () => { conns[c.peer] = c; });
          c.on('data', (d) => { if (d && d.p) others[c.peer] = d.p; });
          const drop = () => { delete conns[c.peer]; delete others[c.peer]; };
          c.on('close', drop);
          c.on('error', drop);
        });
        peer.on('error', (e) => {
          if (e.type === 'unavailable-id' && !done) { peer.destroy(); asGuest(); } else fail(e);
        });
      };

      const asGuest = () => {
        peer = new Peer();
        peer.on('error', fail);
        peer.on('open', (id) => {
          myId = id;
          const c = peer.connect(hostId);
          c.on('open', () => {
            loop = setInterval(() => { if (c.open) c.send({ p: mine }); }, 60);
            ready();
          });
          c.on('data', (d) => { if (d && d.all) others = d.all; });
          c.on('close', () => {
            clearInterval(loop);
            others = {};
            alertLobby('Связь с хостом потеряна. Выйдите в лобби и войдите снова.');
          });
        });
      };
      asHost();
    });
  }
  cloud.room = { join };
  cloud.user = { profiles: async (ids) => Object.fromEntries(ids.map((i) => [i, { name: String(i).slice(0, 16) }])) };

  /* ---------- вкладки ---------- */
  onlineUI = (msg) => '<h3>Ваш ник</h3><input id="nick" maxlength="16" value="' + esc(S.nick) + '">' +
    '<h3>Комната</h3><div class="row">' + ['1', '2', '3', '4'].map((c) => btn('№' + c, 'data-code="' + c + '"', (S.code || '1') === c)).join('') +
    '</div><h3>Карта</h3><div class="row">' + Object.keys(MAPS).filter((k) => k !== 'custom' || cloud.shared).map((k) => btn(MAPS[k].n, 'data-s="map:' + k + '"', S.map === k)).join('') +
    '</div><button data-join="1" class="on" style="width:100%;margin-top:12px;font-size:18px">🌐 Войти в бой</button>' +
    '<p style="color:var(--m);margin-top:8px">Отправьте друзьям ссылку на сайт. Выберите одну комнату и карту. Первый вошедший — хост: пока он в игре, комната работает.</p><p>' + (msg || '') + '</p>';

  const header = document.querySelector('header');
  const addTab = (id, label) => {
    const b = document.createElement('button');
    b.dataset.tab = id;
    b.textContent = label;
    header.insertBefore(b, $('coins'));
  };
  addTab('code', '🎁 Код');
  // вкладка админа видна только по адресу сайт/#admin и всё равно требует пароль
  if (location.hash === '#admin') addTab('make', '👑 Админ');

  let note = '', made = '';
  const baseUI = ui;
  ui = (msg) => {
    baseUI(msg);
    if (tab === 'code') {
      $('panel').innerHTML = '<h3>Ваш ID игрока</h3><p style="font-size:24px;letter-spacing:3px;user-select:text;-webkit-user-select:text">' + S.pid +
        '</p><p style="color:var(--m)">Отправьте ID админу, он пришлёт код.</p><h3>Код</h3><input id="gift" placeholder="Вставьте код">' +
        '<button data-act="redeem" class="on">Получить</button><p>' + esc(note) + '</p>';
    }
    if (tab === 'make') {
      $('panel').innerHTML = '<h3>Выдать игроку</h3><input id="pw" type="password" placeholder="Пароль админа"><input id="who" placeholder="ID игрока" maxlength="8">' +
        '<input id="sum" type="number" value="10000" placeholder="Сколько монет"><label><input id="all" type="checkbox" style="width:auto"> все скины и ножи</label>' +
        '<button data-act="editor">🛠 Открыть 3D-редактор карты</button><button data-act="make" class="on">Создать код</button><textarea readonly rows="4">' + esc(made) + '</textarea><p>' + esc(note) + '</p>';
    }
  };

  async function api(body) {
    const r = await fetch('/api/gift', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await r.json().catch(() => ({ error: 'Сервер кодов не отвечает (он работает только на Vercel)' }));
    if (!r.ok) throw new Error(data.error || 'Ошибка сервера');
    return data;
  }
  $('lobby').addEventListener('click', async (e) => {
    const act = e.target.dataset && e.target.dataset.act;
    if (!act || ['register', 'login', 'logout'].includes(act)) return;
    e.stopImmediatePropagation();
    try {
      if (act === 'editor') {
        const password = $('pw').value;
        await api({ action: 'check', password });
        cloud.admin = true;
        cloud.publishMap = (map) => account({ action: 'setmap', password, map });
        note = '';
        openEditor();
        return;
      }
      if (act === 'make') {
        const data = await api({ action: 'make', password: $('pw').value, player: $('who').value, coins: $('sum').value, unlock: $('all').checked });
        made = data.code;
        note = 'Код готов. Скопируйте и отправьте игроку.';
      } else {
        const gift = await api({ action: 'redeem', code: $('gift').value, player: S.pid });
        if (S.used.includes(gift.id)) note = 'Этот код уже использован.';
        else {
          S.used.push(gift.id);
          S.coins += gift.coins;
          if (gift.unlock) { S.owned = SK.map((s) => s[0]); S.knives = Object.keys(KNIVES); }
          save();
          note = 'Получено: ◆ ' + gift.coins.toLocaleString('ru') + (gift.unlock ? ' и все скины' : '');
        }
      }
    } catch (err) {
      note = err.message;
    }
    ui();
  }, true);

  /* ---------- регистрация и сохранение на сервере ---------- */
  async function account(body) {
    const r = await fetch('/api/account', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await r.json().catch(() => ({ error: 'Сервер аккаунтов не отвечает (он работает только на Vercel)' }));
    if (!r.ok) throw new Error(data.error || 'Ошибка сервера');
    return data;
  }
  const TOKEN = 'rubezh-session';
  let session = null, accNote = '', timer = null;
  try { session = JSON.parse(localStorage.getItem(TOKEN)); } catch (e) {}
  const localSave = save;
  const progress = () => { const p = Object.assign({}, S); delete p.custom; return p; };
  const push = () => { if (session) account({ action: 'save', token: session.token, progress: progress() }).catch((e) => { accNote = e.message; }); };
  save = () => { localSave(); if (session) { clearTimeout(timer); timer = setTimeout(push, 1500); } };
  const take = (p) => { if (p) { Object.assign(S, p); localSave(); applyCustom(); show(S.primary); } };
  const keepSession = (v) => { session = v; try { v ? localStorage.setItem(TOKEN, JSON.stringify(v)) : localStorage.removeItem(TOKEN); } catch (e) {} };
  addTab('acc', '👤 Аккаунт');
  const prevUI = ui;
  ui = (msg) => {
    prevUI(msg);
    if (tab !== 'acc') return;
    $('panel').innerHTML = (session
      ? '<h3>Вы вошли как</h3><p style="font-size:22px">' + esc(session.nick) + '</p><p style="color:var(--m)">Монеты и скины сохраняются на сервере.</p><button data-act="logout">Выйти</button>'
      : '<h3>Регистрация и вход</h3><input id="login" placeholder="Ник (3–16 символов)" maxlength="16"><input id="pass" type="password" placeholder="Пароль (от 6 символов)" maxlength="64"><div class="row"><button data-act="register" class="on">Зарегистрироваться</button><button data-act="login">Войти</button></div>') +
      '<p>' + esc(accNote) + '</p>';
  };
  $('lobby').addEventListener('click', async (e) => {
    const act = e.target.dataset && e.target.dataset.act;
    if (!['register', 'login', 'logout'].includes(act)) return;
    e.stopImmediatePropagation();
    try {
      if (act === 'logout') {
        clearTimeout(timer);
        await account({ action: 'save', token: session.token, progress: progress() });
        keepSession(null);
        localStorage.removeItem('rubezh');
        location.reload();
        return;
      }
      const data = await account({ action: act, nick: $('login').value, password: $('pass').value, progress: progress() });
      keepSession({ token: data.token, nick: data.nick });
      S.nick = data.nick;
      take(data.progress);
      accNote = 'Готово!';
    } catch (err) {
      accNote = err.message;
    }
    ui();
  }, true);
  if (session) account({ action: 'load', token: session.token }).then((d) => { take(d.progress); ui(); }).catch((e) => { accNote = e.message; });
  account({ action: 'getmap' }).then((d) => { if (d.map) { cloud.shared = d.map; applyCustom(); ui(); } }).catch(() => {});

  $('panel').addEventListener('input', (e) => { if (e.target.id === 'nick') { S.nick = e.target.value.trim().slice(0, 16) || 'Боец'; save(); } });
  // клавиши в полях ввода не должны управлять игрой
  const css = document.createElement('style');
  css.textContent = '#panel input,#panel textarea{display:block;width:100%;margin:6px 0;padding:8px;border-radius:8px;border:1px solid #34455a;background:#0b1119;color:var(--t);font:inherit;user-select:text;-webkit-user-select:text}';
  document.head.appendChild(css);
  ui();
})();
