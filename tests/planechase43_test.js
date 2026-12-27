// Planechase (27.12.2026, Zweig nacht/2026-12-27): Glen Elendra – am Ende des Kampfes Kontrolltausch mit einer Kreatur, die Kampfschaden an einem Spieler gemacht hat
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
  const roll = async (r) => { ev(`PC.roll = () => ${r}; S.pc.rolls = 0`); const pr = ev('planarRoll()'); await wait(300); await drain(); const x = await pr; await wait(200); await drain(); return x; };
  const SD = "Sky Deck", MD = "Mojave Desert", KW = "Kerblam! Warehouse", PX = "Prahv", PN = "Panopticon";
  const pickTgt = async (name) => { for(let i = 0; i < 20 && !open(); i++) await wait(100); const b = [...d.querySelectorAll('#modalBox button, #modalBox .card')].find(e => e.textContent.includes(name)); if(b){ b.click(); await wait(100); } return !!b; };
  const GE = "Glen Elendra";
  w.__p = P[GE]; check(ev('planeAuto(window.__p)'), `${GE} gilt als automatisch`);
  start([P[GE], P[PX]]); w.__a = card('Bär', 'Creature — Bear', '', 2, 2); w.__b = card('Elf', 'Creature — Elf', '', 1, 1); w.__k = card('Drache', 'Creature — Dragon', 'Flying', 6, 6);
  ev('S.bf.push(window.__a, window.__b); BOT.bf.push(window.__k); botChanged(); TURN.phase = 3; commit()');
  ev('combatHitEvents([{a:window.__a, amount:2}], "bot")'); await wait(200); await drain();
  check(ev('window.__a.cdmgKey === turnKey()') && ev('window.__a.cdmgPid') === 'bot', `Glen Elendra: der Bär hat Kampfschaden an der KI gemacht`);
  ev('setTurn({...TURN, phase:4})'); for(let i = 0; i < 20 && !(open() && /tauschst du/.test($('#modalBox').textContent)); i++) await wait(100);
  check(open() && /Bär/.test($('#modalBox').textContent) && !/Elf/.test($('#modalBox').textContent), `Glen Elendra: nach dem Kampf steht nur der Bär zur Wahl`);
  await clickCard('Bär'); await wait(200); for(let i = 0; i < 20 && !(open() && /gegen welche Kreatur/.test($('#modalBox').textContent)); i++) await wait(100);
  await clickCard('Drache'); await wait(500); await drain(); await wait(300); await drain();
  check(ev('S.bf.some(x => x.n === "Drache")') && ev('BOT.bf.some(x => x.n === "Bär")'), `Glen Elendra: Bär gegen Drache getauscht`);
  // ohne Kampfschaden kein Dialog
  start([P[GE], P[PX]]); w.__a = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__a); TURN.phase = 3; commit()'); ev('setTurn({...TURN, phase:4})'); await wait(400);
  check(!(open() && /tauschst du/.test($('#modalBox').textContent)), `Glen Elendra: ohne Kampfschaden kein Tausch`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
