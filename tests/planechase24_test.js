// Planechase (24.12.2026): Trail of the Mage-Rings – Spontanzauber und Hexereien haben Rebound (ich und die KI); Velis Vel (+1/+1 je Kreatur mit gemeinsamem Typ)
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
  ['Trail of the Mage-Rings', 'Velis Vel'].forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  // ich wirke eine Hexerei aus der Hand → Exil, Rebound vorgemerkt
  start([P['Trail of the Mage-Rings'], P['The Fourth Sphere']]);
  w.__s = ev('newCard')({n:'Heilung', type:'Sorcery', o:'You gain 3 life.', mc:'{1}', cmc:1, img:null}); ev('S.hand.push(window.__s); S.pool.C = 1; commit()');
  { const pr = ev('castSpell')(w.__s.u); await wait(250); await click('Bezahlen') || await click('OK'); await wait(250); await drain(); await pr; await wait(100); }
  check(ev('S.ex.includes(window.__s)') && ev('(S.rebound || []).length') === 1 && ev('S.life') === 23, `Trail: Heilung im Exil mit Rebound, 23 Leben (${ev('S.ex.includes(window.__s)')}, ${ev('S.life')})`);
  // ohne die Ebene: in den Friedhof
  start([P['The Fourth Sphere'], P['Trail of the Mage-Rings']]);
  w.__s = ev('newCard')({n:'Heilung', type:'Sorcery', o:'You gain 3 life.', mc:'{1}', cmc:1, img:null}); ev('S.hand.push(window.__s); S.pool.C = 1; S.rebound = []; commit()');
  { const pr = ev('castSpell')(w.__s.u); await wait(250); await click('Bezahlen') || await click('OK'); await wait(250); await drain(); await pr; await wait(100); }
  check(ev('S.gy.includes(window.__s)') && !ev('(S.rebound || []).length'), `ohne Trail: Heilung im Friedhof`);
  // die KI: Hexerei aus der Hand → Exil mit Rebound
  start([P['Trail of the Mage-Rings'], P['The Fourth Sphere']], 'BOT_ID');
  w.__k = ev('newCard')({n:'Wissen', type:'Sorcery', o:'Draw two cards.', mc:'{U}', cmc:1, img:null}); ev('BOT.hand.push(window.__k); BOT.bf.push(newCard({n:"Insel", type:"Basic Land — Island", o:""}))');
  ev('withBot("bot", () => botCastHeur(window.__k))');
  check(ev('BOT.ex.includes(window.__k)') && ev('!!window.__k._rebound'), `Trail: die KI legt Wissen mit Rebound ins Exil`);
  // Velis Vel: Elf-Krieger (ich), Elf-Druide (KI), Goblin (ich), Wechselbalg (KI)
  start([P['Velis Vel'], P['The Fourth Sphere']]);
  w.__e = card('Elfe', 'Creature — Elf Warrior', '', 1, 1); w.__g = card('Goblin', 'Creature — Goblin', '', 1, 1); w.__d = card('Druide', 'Creature — Elf Druid', '', 1, 1); w.__c = card('Wandler', 'Creature — Shapeshifter', 'Changeling', 1, 1);
  ev('S.bf.push(window.__e, window.__g); BOT.bf.push(window.__d); botChanged(); commit()');
  check(ev('power(window.__e)') === 2 && ev('tough(window.__e)') === 2 && ev('power(window.__g)') === 1 && ev('withBot("bot", () => power(window.__d))') === 2, `Velis Vel: Elfe 2/2, Goblin 1/1, Druide der KI 2/2 (${ev('power(window.__e)')}, ${ev('power(window.__g)')}, ${ev('withBot("bot", () => power(window.__d))')})`);
  ev('BOT.bf.push(window.__c); botChanged(); commit()');
  check(ev('power(window.__e)') === 3 && ev('power(window.__g)') === 2 && ev('withBot("bot", () => power(window.__c))') === 4, `Velis Vel: mit Wechselbalg – Elfe 3, Goblin 2, Wandler 4 (${ev('power(window.__e)')}, ${ev('power(window.__g)')}, ${ev('withBot("bot", () => power(window.__c))')})`);
  start([P['The Fourth Sphere'], P['Velis Vel']]); ev('S.bf.push(window.__e); BOT.bf.push(window.__d); botChanged(); commit()');
  check(ev('power(window.__e)') === 1, `ohne Velis Vel: Elfe 1/1`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
