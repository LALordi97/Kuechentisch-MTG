// Planechase (28.12.2026, Paket 1): Kharasha Foothills für mich – Token-Kopien des Angreifers greifen die anderen Gegner an (Exil in der Endphase), Chaos: Kreaturen opfern, so viel Schaden an eine Kreatur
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
  const start = (deck, act = 'me.id') => { w.__d = deck; ev(`S.bf = []; S.hand = []; S.gy = []; S.ex = []; S.life = 20; S.delayed = []; S.pool = emptyPoolObj(); S.library = Array(20).fill(0).map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""})); ["bot", "bot2"].forEach(id => { BOTS[id].bf = []; BOTS[id].hand = []; BOTS[id].life = 20; }); TURN = {active:${act}, n:5, starter:me.id, phase:2}; botChanged(); pcStart(window.__d)`); };
  const card = (n, type, o = '', pw, tg) => ev('newCard')({n, type, o, pw, tg, mc:'{1}', cmc:1, img:null});
  const PX = "Prahv", KF = "Kharasha Foothills";
  w.__p = P[KF]; check(ev('planeAuto(window.__p)'), `${KF} gilt als automatisch`);
  // Angriff auf KI 1: Token-Kopie greift KI 2 an, Schaden geht an KI 2, in der Endphase verbannt
  start([P[KF], P[PX]]); w.__a = card('Bär', 'Creature — Bear', '', 3, 3); ev('S.bf.push(window.__a); commit()');
  { const pr = ev('declareAttack(new Map([[window.__a.u, "bot"]]), "bot")'); for(let i = 0; i < 30; i++){ await wait(100); if(open()){ await drain(); } } await pr; await wait(300); await drain(); await wait(1500); await drain(); }
  const toks = ev('S.bf.filter(x => x.tok && x.n === "Bär").length');
  check(toks === 1, `Kharasha: eine Token-Kopie des Bären (${toks})`);
  check(ev('(S.delayed || []).some(d => d.action === "exile" && d.n === "Bär")'), 'Kharasha: die Kopie wird in der nächsten Endphase verbannt');
  await wait(1500); await drain(); await wait(500);
  check(ev('BOTS.bot2.life') === 17 && ev('BOTS.bot.life') === 17, `Kharasha: KI 1 und KI 2 erhalten je 3 Schaden (${ev('BOTS.bot.life')}/${ev('BOTS.bot2.life')})`);
  // Chaos: zwei Kreaturen opfern → 2 Schaden an den Oger der KI
  start([P[KF], P[PX]]); w.__x = card('Elf', 'Creature — Elf', '', 1, 1); w.__y = card('Goblin', 'Creature — Goblin', '', 1, 1); w.__k = card('Oger', 'Creature — Ogre', '', 3, 2); ev('S.bf.push(window.__x, window.__y); BOT.bf.push(window.__k); botChanged(); commit()');
  ev('PC.roll = () => 0; S.pc.rolls = 0'); const pr = ev('planarRoll()');
  for(let i = 0; i < 20 && !open(); i++) await wait(100);
  for(const n of ['Elf', 'Goblin']){ const el = [...d.querySelectorAll('#modalBox .card')].find(e => e.textContent.includes(n)); if(el){ el.click(); await wait(40); } }
  await click('Fertig'); for(let i = 0; i < 20 && !open(); i++) await wait(100);
  { const b = [...d.querySelectorAll('#modalBox button, #modalBox .card')].find(e => e.textContent.includes('Oger')); if(b){ b.click(); await wait(200); } }
  await pr; await wait(300); await drain();
  check(ev('S.gy.length') === 2 && ev('S.bf.filter(x => isCreature(x)).length') === 0, `Kharasha Chaos: Elf und Goblin geopfert (${ev('S.gy.length')})`);
  check(!ev('BOT.bf.includes(window.__k)'), `Kharasha Chaos: der Oger (2 Widerstand) stirbt an 2 Schaden`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
