// Planechase (29.12.2026, Paket 3): Phänomen Caught in a Parallel Universe – jeder kopiert eine Kreatur des Spielers links, mit Menace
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
  const start = (deck, act = 'me.id') => { w.__d = deck; ev(`S.bf = []; S.hand = []; S.gy = []; S.life = 20; S.pool = emptyPoolObj(); S.library = Array(20).fill(0).map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""})); BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.life = 20; BOT.library = Array(20).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""})); TURN = {active:${act}, n:5, starter:me.id, phase:2}; botChanged(); pcStart(window.__d)`); };
  const card = (n, type, o = '', pw, tg) => ev('newCard')({n, type, o, pw, tg, mc:'{1}', cmc:1, img:null});
  const clickCard = async (name) => { const el = [...d.querySelectorAll('#modalBox .card')].find(e => !name || e.textContent.includes(name)); if(el){ el.click(); await wait(60); } return !!el; };
  const waitFor = async re => { for(let i = 0; i < 25 && !(open() && re.test($('#modalBox').textContent)); i++) await wait(100); };
  const CP = "Caught in a Parallel Universe", FS = "The Fourth Sphere", PX = "Prahv";
  w.__p = P[CP]; check(!!P[CP] && ev('planeAuto(window.__p)'), `${CP} gilt als automatisch`);
  // ich kopiere den Oger der KI (links von mir), die KI kopiert meinen besten (Drache statt Elf)
  start([P[FS], P[CP], P[PX]]); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); w.__g = card('Drache', 'Creature — Dragon', 'Flying', 5, 5); w.__e = card('Elf', 'Creature — Elf', '', 1, 1);
  ev('BOT.bf.push(window.__k); S.bf.push(window.__g, window.__e); botChanged(); commit()');
  ev('planeswalk()'); await waitFor(/kopierst du/); await clickCard('Oger'); await wait(600); await drain(); await wait(300);
  { const t = ev('S.bf.find(x => x.tok && x.n === "Oger")'); check(!!t && ev('kwHas(S.bf.find(x => x.tok && x.n === "Oger"), "menace")'), `Parallel Universe: ich erhalte eine Oger-Kopie mit Menace`); }
  { const t = ev('BOT.bf.find(x => x.tok && x.n === "Drache")'); check(!!t && ev('kwHas(BOT.bf.find(x => x.tok && x.n === "Drache"), "menace")') && ev('kwHas(BOT.bf.find(x => x.tok && x.n === "Drache"), "flying")'), `Parallel Universe: die KI kopiert meinen Drachen (Menace, Fliegen)`); }
  check(ev('S.bf.includes(window.__g)') && ev('BOT.bf.includes(window.__k)'), 'Parallel Universe: die Originale bleiben, wo sie sind');
  // im Zug der KI über planeSymFx
  start([P[FS], P[CP], P[PX]], 'BOT_ID'); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('BOT.bf.push(window.__k); S.bf.push(window.__b); botChanged(); commit()');
  { const pr = ev('withBot("bot", () => planeswalk())'); await waitFor(/kopierst du/); await clickCard('Oger'); await wait(600); await drain(); await pr; await wait(300); }
  check(ev('S.bf.filter(x => x.tok && x.n === "Oger").length') === 1 && ev('BOT.bf.filter(x => x.tok && x.n === "Bär").length') === 1, `Parallel Universe im Zug der KI: ich kopiere den Oger, die KI den Bären`);
  // niemand links mit Kreaturen: keine Kopie, kein Absturz
  start([P[FS], P[CP], P[PX]]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__b); botChanged(); commit()');
  ev('planeswalk()'); await wait(800); await drain(); await wait(300);
  check(ev('S.bf.filter(x => x.tok).length') === 0 && ev('BOT.bf.filter(x => x.tok && x.n === "Bär").length') === 1, 'Parallel Universe: die KI hat keine Kreatur – ich erhalte nichts, die KI kopiert den Bären');
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
