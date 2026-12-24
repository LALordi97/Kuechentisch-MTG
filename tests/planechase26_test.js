// Planechase (24.12.2026): Jund – gewirkte schwarze, rote oder grüne Kreaturen erhalten Devour 5 (für mich); Shiv – meine Kreaturen haben «{R}: +1/+0»
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const P = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_planes.json'), 'utf8')).map(([n, type, o]) => [n, {n, type, o, img:null, phen:/Phenomenon/.test(type)}]));
const open = () => !$('#modal').hidden;
const click = async t => { const b = [...d.querySelectorAll('#modalBox button')].find(b => b.textContent.trim().startsWith(t)); if(b){ b.click(); await wait(40); } return !!b; };
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()'); ev('LOOK.autoPay = false');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  const drain = async () => { for(let i = 0; i < 8 && open(); i++){ if(!(await click('Weiter')) && !(await click('Ja')) && !(await click('OK'))) break; await wait(60); } };
  ev('PC.quiet = true');
  const clickCard = async (name) => { const el = [...d.querySelectorAll('#modalBox .card')].find(e => !name || e.textContent.includes(name)); if(el){ el.click(); await wait(40); } return !!el; };
  const start = (deck, act = 'me.id') => { w.__d = deck; ev(`S.bf = []; S.hand = []; S.gy = []; S.life = 20; S.pool = emptyPoolObj(); S.library = Array(20).fill(0).map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""})); BOT.bf = []; BOT.hand = []; BOT.life = 20; BOT.library = Array(20).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""})); TURN = {active:${act}, n:5, starter:me.id, phase:2}; pcStart(window.__d)`); };
  const card = (n, type, o = '', pw, tg) => ev('newCard')({n, type, o, pw, tg, mc:'{1}', cmc:1, img:null});
  const mineEv = async (e) => { w.__e = e; ev('abilEvent(window.__e)'); await wait(250); await drain(); await wait(100); };
  const botEv = (kind, e) => { w.__e = e; ev(`withBot("bot", () => { botTrig(${JSON.stringify(kind)}, Object.assign(window.__e, {pid: window.__e.pid || BOT_ID})); })`); };
  const rollPick = async (fn) => { ev('PC.roll = () => 0'); const pr = ev('planarRoll()'); await wait(300); await fn(); await wait(100); await drain(); const r = await pr; await wait(150); await drain(); return r; };
  ['Jund', 'Shiv'].forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  const cast = async (c, pick) => { w.__g = c; ev('S.hand.push(window.__g); S.pool.R = 1; S.pool.U = 1; commit()'); const pr = ev('play')(c.u); await wait(250); await click('Bezahlen') || await click('OK'); await wait(300); if(pick){ await clickCard(pick); await click('OK') || await click('Fertig'); } await wait(200); await drain(); await pr; await wait(150); await drain(); };
  // Jund: roter Goblin verschlingt den Bären → 5 Marken
  start([P['Jund'], P['The Fourth Sphere']]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__b); commit()');
  w.__x = ev('newCard')({n:'Goblin', type:'Creature — Goblin', o:'', mc:'{R}', cmc:1, pw:1, tg:1, img:null}); await cast(w.__x, 'Bär');
  check(ev('S.bf.some(c => c.u === window.__x.u)') && !ev('S.bf.includes(window.__b)') && ev('power(S.bf.find(c => c.u === window.__x.u))') === 6, `Jund: Goblin verschlingt den Bären – 6/6 (${ev('(S.bf.find(c => c.u === window.__x.u) || {}).c')})`);
  // blaue Kreatur: kein Devour
  start([P['Jund'], P['The Fourth Sphere']]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__b); commit()');
  w.__y = ev('newCard')({n:'Meervolk', type:'Creature — Merfolk', o:'', mc:'{U}', cmc:1, pw:1, tg:1, img:null}); await cast(w.__y, null);
  check(ev('S.bf.includes(window.__b)') && ev('power(S.bf.find(c => c.u === window.__y.u))') === 1, `Jund: blaue Kreatur ohne Devour`);
  // Shiv: Fähigkeit im Menü, {R} bezahlen → +1/+0
  start([P['Shiv'], P['The Fourth Sphere']]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__b); S.pool.R = 1; commit()');
  { const it = ev('abilMenuItems(window.__b, "bf")').find(i => /^Shiv: \{R\}/.test(i.l)); check(!!it, `Shiv: Fähigkeit «{R}: +1/+0» im Menü des Bären`);
    if(it){ it.f(); await wait(250); await click('Bezahlen') || await click('OK'); await wait(250); await drain(); await wait(150); } }
  check(ev('power(window.__b)') === 3 && ev('tough(window.__b)') === 2, `Shiv: Bär 3/2 (${ev('power(window.__b)')}/${ev('tough(window.__b)')})`);
  start([P['The Fourth Sphere'], P['Shiv']]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__b); commit()');
  check(!ev('abilMenuItems(window.__b, "bf")').some(i => /^Shiv/.test(i.l)), `ohne Shiv: keine Fähigkeit`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
