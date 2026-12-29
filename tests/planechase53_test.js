// Planechase (29.12.2026, Paket 2): Kharasha Foothills im Zug der KI – Token-Kopien der Angreifer greifen jeden anderen Gegner an, Exil in der Endphase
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
  ev('BOTS.bot2 = Object.assign(freshBot(), {active:true, deckName:"Zwei", library:Array(20).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""}))}); botChanged()');
  const drain = async () => { for(let i = 0; i < 8 && open(); i++){ if(!(await click('Weiter')) && !(await click('Ja')) && !(await click('OK'))) break; await wait(60); } };
  ev('PC.quiet = true');
  const start = deck => { w.__d = deck; ev(`S.bf = []; S.hand = []; S.gy = []; S.ex = []; S.life = 20; S.delayed = []; S.library = Array(20).fill(0).map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""})); ["bot", "bot2"].forEach(id => { BOTS[id].bf = []; BOTS[id].hand = []; BOTS[id].gy = []; BOTS[id].ex = []; BOTS[id].life = 20; BOTS[id].later = []; BOTS[id].library = Array(20).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""})); }); useBot("bot"); TURN = {active:me.id, n:5, starter:me.id, phase:2}; botChanged(); pcStart(window.__d)`); };
  const card = (n, type, o = '', pw, tg) => ev('newCard')({n, type, o, pw, tg, mc:'{1}', cmc:1, img:null});
  const botTurn = async () => { ev('PC.roll = () => 3; useBot("bot"); BOT.active = true; TURN = {active:BOT_ID, n:TURN.n + 1, starter:BOT_ID, phase:2}'); let done = false; const p = ev('botTurn()'); Promise.resolve(p).then(() => { done = true; }); for(let i = 0; i < 400 && !done; i++){ await wait(20); if(open()){ const b = [...d.querySelectorAll('#modalBox button')].find(x => /Blocker bestätigen|Weiter|^OK|Keine/.test(x.textContent.trim())); if(b) b.click(); } } await wait(50); await drain(); };
  const KF = "Kharasha Foothills", PX = "Prahv";
  // mit Kharasha: der Oger der KI greift einen Gegner an, die Kopie den anderen → ich und KI 2 erhalten je 3
  start([P[KF], P[PX]]); w.__a = card('Oger', 'Creature — Ogre', '', 3, 3); ev('BOTS.bot.bf.push(window.__a); botChanged(); commit()');
  await botTurn(); await wait(200);
  check(ev('S.life') === 17 && ev('BOTS.bot2.life') === 17, `Kharasha (KI): ich und KI 2 erhalten je 3 Schaden (${ev('S.life')}/${ev('BOTS.bot2.life')})`);
  check(ev('BOTS.bot.bf.filter(x => x.tok).length') === 0, 'Kharasha (KI): die Token-Kopie ist in der Endphase verbannt');
  check(ev('BOTS.bot.bf.includes(window.__a)'), 'Kharasha (KI): der Oger selbst bleibt');
  // ohne Kharasha: nur ein Gegner wird getroffen
  start([P[PX], P[KF]]); w.__a = card('Oger', 'Creature — Ogre', '', 3, 3); ev('BOTS.bot.bf.push(window.__a); botChanged(); commit()');
  await botTurn(); await wait(200);
  check(ev('S.life') + ev('BOTS.bot2.life') === 37, `ohne Kharasha: nur ein Gegner erhält 3 Schaden (${ev('S.life')}/${ev('BOTS.bot2.life')})`);
  // ich blocke die Kopie mit einer 1/4-Mauer: kein Schaden an mich
  start([P[KF], P[PX]]); w.__a = card('Oger', 'Creature — Ogre', '', 3, 3); w.__m = card('Mauer', 'Creature — Wall', 'Defender', 1, 4); ev('BOTS.bot.bf.push(window.__a); S.bf.push(window.__m); BOTS.bot2.bf.push(newCard({n:"Riese", type:"Creature — Giant", o:"", pw:5, tg:5})); botChanged(); commit()');
  ev('window.__blk = []; const ob = openBlockDialog; openBlockDialog = async atk => { window.__blk.push(atk.map(a => a.n + (a.tok ? "*" : ""))); const m = new Map(); const m0 = S.bf.find(x => x.n === "Mauer"); if(m0 && atk[0]) m.set(atk[0].u, m0); return m; }');
  await botTurn(); await wait(200);
  const blk = ev('JSON.stringify(window.__blk)');
  check(/Oger/.test(blk), `Kharasha (KI): ich sehe einen Angriff mit dem Oger oder seiner Kopie (${blk})`);
  check(ev('S.life') === 20, `Kharasha (KI): geblockt, kein Schaden an mich (${ev('S.life')})`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
