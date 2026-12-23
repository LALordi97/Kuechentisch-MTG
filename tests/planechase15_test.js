// Planechase (23.12.2026): Ebenen-Auslöser für jeden Spieler – Fields of Summer, Coal Hill School, Goldmeadow, Undercity Reaches, Immersturm (ich und KI, egal wessen Zug)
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
  const names = ['Fields of Summer', 'Coal Hill School', 'Goldmeadow', 'Undercity Reaches', 'Immersturm'];
  names.forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  // Fields of Summer: ich wirke in meinem Zug und im Zug der KI, die KI wirkt
  start([P['Fields of Summer'], P['The Fourth Sphere']]);
  await mineEv({kind:'cast', c:card('Schock', 'Instant')});
  check(ev('S.life') === 22, `Fields of Summer: ich wirke – 2 Leben (${ev('S.life')})`);
  ev('TURN.active = BOT_ID');
  await mineEv({kind:'cast', c:card('Schock', 'Instant')});
  check(ev('S.life') === 24, `Fields of Summer im Zug der KI: ich wirke – auch 2 Leben (${ev('S.life')})`);
  botEv('cast', {c:card('Opt', 'Instant')});
  check(ev('BOT.life') === 22, `Fields of Summer: die KI wirkt – sie erhält 2 Leben, einmal (${ev('BOT.life')})`);
  ev('TURN.active = me.id'); botEv('cast', {c:card('Opt', 'Instant')});
  check(ev('BOT.life') === 24 && ev('S.life') === 24, `Fields of Summer in meinem Zug: die KI wirkt – nur sie erhält 2 (${ev('BOT.life')}/${ev('S.life')})`);
  // Coal Hill School: nur historische Zauber
  start([P['Coal Hill School'], P['The Fourth Sphere']]);
  await mineEv({kind:'cast', c:card('Bär', 'Creature — Bear', '', 2, 2)});
  check(ev('S.hand.length') === 0, `Coal Hill School: Bär ist nicht historisch – keine Karte (${ev('S.hand.length')})`);
  await mineEv({kind:'cast', c:card('Ring', 'Artifact')});
  check(ev('S.hand.length') === 1, `Coal Hill School: Artefakt – ich ziehe eine Karte (${ev('S.hand.length')})`);
  botEv('cast', {c:card('Held', 'Legendary Creature — Human', '', 2, 2)});
  check(ev('BOT.hand.length') === 1, `Coal Hill School: die KI wirkt eine legendäre Kreatur und zieht (${ev('BOT.hand.length')})`);
  // Goldmeadow: Land tritt ein – drei Ziegen für dessen Beherrscher
  start([P['Goldmeadow'], P['The Fourth Sphere']]);
  w.__l = card('Wald', 'Basic Land — Forest'); ev('S.bf.push(window.__l)');
  await mineEv({kind:'enter', c:w.__l});
  check(ev('S.bf.filter(c => /Goat/.test(c.type || c.n)).length') === 3, `Goldmeadow: mein Land – drei Ziegen (${ev('S.bf.map(c => c.n).join()')})`);
  w.__l2 = card('Insel', 'Basic Land — Island'); ev('BOT.bf.push(window.__l2)'); botEv('enter', {c:w.__l2});
  check(ev('BOT.bf.filter(c => /Goat/.test(c.type || c.n)).length') === 3 && ev('S.bf.filter(c => /Goat/.test(c.type || c.n)).length') === 3, `Goldmeadow: Land der KI – drei Ziegen für die KI (${ev('BOT.bf.map(c => c.n).join()')})`);
  // Undercity Reaches: Kampfschaden an einen Spieler – darf ziehen
  start([P['Undercity Reaches'], P['The Fourth Sphere']]);
  w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__b)');
  await mineEv({kind:'combatDamage', c:w.__b, pid:'bot', much:2});
  check(ev('S.hand.length') === 1, `Undercity Reaches: mein Bär trifft – ich ziehe (${ev('S.hand.length')})`);
  w.__o = card('Ork', 'Creature — Orc', '', 3, 3); ev('BOT.bf.push(window.__o)'); botEv('dmg', {c:w.__o, much:3, victim:ev('me.id')});
  check(ev('BOT.hand.length') === 1, `Undercity Reaches: der Ork der KI trifft – die KI zieht (${ev('BOT.hand.length')})`);
  // Immersturm: Kreatur tritt ein – Schaden in Höhe ihrer Stärke
  start([P['Immersturm'], P['The Fourth Sphere']]);
  w.__k = card('Ziel', 'Creature — Goblin', '', 1, 3); ev('BOT.bf.push(window.__k); botChanged(); injectBot(); commit()'); await wait(50);
  w.__r = card('Riese', 'Creature — Giant', '', 4, 4); ev('S.bf.push(window.__r)');
  w.__e = {kind:'enter', c:w.__r}; ev('abilEvent(window.__e)'); await wait(250); await click('Ja'); await wait(150); await clickCard('Ziel'); await wait(150); await drain(); await wait(100);
  check(!ev('BOT.bf.some(c => c.n === "Ziel")'), `Immersturm: Riese (4) tötet die Kreatur der KI (${ev('BOT.bf.map(c => c.n).join()')})`);
  w.__d2 = card('Drache', 'Creature — Dragon', 'Flying', 5, 5); ev('BOT.bf.push(window.__d2)'); const before = ev('S.life') + ev('S.bf.length');
  botEv('enter', {c:w.__d2}); await wait(100);
  check(ev('S.life') + ev('S.bf.length') < before, `Immersturm: Drache der KI tritt ein und fügt mir oder meiner Kreatur Schaden zu (Leben ${ev('S.life')}, Feld ${ev('S.bf.map(c => c.n).join()')})`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
