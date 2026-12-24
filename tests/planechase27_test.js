// Planechase (24.12.2026): Prahv – wer gezaubert hat, greift nicht an; wer angegriffen hat, zaubert nicht (ich und die KI)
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
  ['Prahv'].forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  // ich habe gezaubert → Angriff abgewiesen
  start([P['Prahv'], P['The Fourth Sphere']]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__b); commit(); spellsThisTurn(); S.spellsCast = 1');
  await ev('declareAttack(new Map([[window.__b.u, BOT_ID]]), BOT_ID)'); await wait(150); await drain();
  check(!ev('window.__b.tap') && ev('BOT.life') === 20, `Prahv: nach einem Zauber kein Angriff (Bär ungetappt)`);
  start([P['The Fourth Sphere'], P['Prahv']]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__b); commit(); spellsThisTurn(); S.spellsCast = 1');
  { const pr = ev('declareAttack(new Map([[window.__b.u, BOT_ID]]), BOT_ID)'); await wait(300); await drain(); await click('Keine') || await click('OK'); await wait(200); await drain(); }
  check(ev('window.__b.tap') === true, `ohne Prahv: der Bär greift an (getappt)`);
  // ich habe angegriffen → Zauber-Warnung
  start([P['Prahv'], P['The Fourth Sphere']]); ev('S.attackKey = turnKey()');
  w.__s = ev('newCard')({n:'Schock', type:'Instant', o:'', mc:'{R}', cmc:1, img:null});
  { const pr = ev('castWarn(window.__s, "hand")'); await wait(150); const txt = $('#modalBox').textContent; await click('Nicht wirken'); const r = await pr; check(/Prahv/.test(txt) && r === false, `Prahv: nach dem Angriff Warnung beim Zaubern`); }
  start([P['The Fourth Sphere'], P['Prahv']]); ev('S.attackKey = turnKey()');
  check(ev('castWarn(window.__s, "hand")') instanceof w.Promise ? (await ev('castWarn(window.__s, "hand")')) === true : ev('castWarn(window.__s, "hand")') === true, `ohne Prahv: keine Warnung`);
  // KI: im eigenen Zug nach dem Angriff gesperrt, nach einem Zauber kein Angriff
  start([P['Prahv'], P['The Fourth Sphere']], 'BOT_ID'); ev('BOT.atkKey = turnKey()');
  check(ev('withBot("bot", () => botCastLocked(window.__s))') === true, `Prahv: KI hat angegriffen – kann nicht zaubern`);
  ev('BOT.atkKey = null; OPP_COUNT[`oppCast|${BOT_ID}|${turnKey()}`] = 1');
  check(!!ev('withBot("bot", () => botAttackLocked())'), `Prahv: KI hat gezaubert – kann nicht angreifen`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
