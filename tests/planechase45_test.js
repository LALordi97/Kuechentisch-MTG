// Planechase (27.12.2026, Paket 9): Chaos im Zug der KI – The Doctor's Tomb (Lebenstausch), The Doctor's Childhood Barn (ausphasen), The Moonbase (Cyberman aus meinem Friedhof)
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
  const W = e => ev(`withBot("bot", () => ${e})`);
  const fx = t => { w.__p = ev('S.pc.cur'); return W(`planeBotFx(window.__p, ${JSON.stringify(t)})`); };
  const chaos = n => P[n].o.split('\n').map(l => l.trim()).find(l => /^Whenever chaos ensues, /.test(l)).replace(/^Whenever chaos ensues, /, '').replace(/ \([^)]*\)/g, '');
  // Tomb: die KI (5 Leben) tauscht mit mir (30)
  start([P["The Doctor's Tomb"], P[PX]], 'BOT_ID'); ev('S.life = 30; BOT.life = 5; botChanged(); commit()');
  check(fx(chaos("The Doctor's Tomb")) === true && ev('S.life') === 5 && ev('BOT.life') === 30, `Tomb KI-Chaos: Lebenstausch (${ev('S.life')}/${ev('BOT.life')})`);
  ev('S.life = 3; BOT.life = 30; botChanged()'); fx(chaos("The Doctor's Tomb")); check(ev('S.life') === 3 && ev('BOT.life') === 30, `Tomb KI-Chaos: kein Tausch, wenn die KI vorne liegt`);
  // Barn: meine beste Nichtland-Karte phast aus bis zum Ebenenwechsel
  start([P["The Doctor's Childhood Barn"], P[PX]], 'BOT_ID'); w.__d = card('Drache', 'Creature — Dragon', 'Flying', 6, 6); w.__d.tap = true; w.__e = card('Elf', 'Creature — Elf', '', 1, 1); ev('S.bf.push(window.__d, window.__e); commit()');
  check(fx(chaos("The Doctor's Childhood Barn")) === true && ev('window.__d.phased') && !ev('window.__d.tap') && !ev('window.__e.phased'), `Barn KI-Chaos: mein Drache phast aus`);
  ev('planeswalk()'); await wait(400); await drain(); check(!ev('window.__d.phased'), `Barn: nach dem Ebenenwechsel ist der Drache wieder da`);
  // Moonbase: die beste Kreaturenkarte aus meinem Friedhof verdeckt als 2/2 Cyberman zur KI
  start([P["The Moonbase"], P[PX]], 'BOT_ID'); w.__d = card('Drache', 'Creature — Dragon', 'Flying', 6, 6); w.__e = card('Elf', 'Creature — Elf', '', 1, 1); ev('S.gy.push(window.__e, window.__d); commit()');
  check(fx(chaos("The Moonbase")) === true && !ev('S.gy.includes(window.__d)') && ev('S.gy.includes(window.__e)'), `Moonbase KI-Chaos: der Drache verlässt meinen Friedhof`);
  { const c = ev('BOT.bf.find(c => c.u === window.__d.u)'); check(!!c && ev('BOT.bf.find(c => c.u === window.__d.u).mfd') && W('power(BOT.bf.find(c => c.u === window.__d.u))') === 2 && ev('BOT.bf.find(c => c.u === window.__d.u).ow.id === me.id'), `Moonbase: bei der KI ein verdeckter 2/2 Cyberman, Besitzer bleibe ich`); }
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
