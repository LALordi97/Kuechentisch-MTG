// KI verbessern (27.12.2026, b): aktivierte Fähigkeiten – Faerie Mastermind, Fountainport, Cauldron of Essence (botActExtra), Vito und Bitter Reunion vor dem Angriff (botPreAttack)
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
  const A = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_decks.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc, img:null}]));
  const real = (n, pw, tg) => { const c = ev('newCard')({...A[n]}); if(pw != null){ c.pw = pw; c.tg = tg; } return c; };
  const lands = (k, t = 'Basic Land — Swamp', nm = 'Swamp') => { for(let i = 0; i < k; i++) ev(`BOT.bf.push(newCard({n:"${nm}", type:"${t}", o:""}))`); };
  // Faerie Mastermind: mit Restmana zieht jeder Spieler, die KI dank Auslöser zweimal
  start([P[PX]], 'BOT_ID'); ev('BOT.bf = []'); w.__f = real('Faerie Mastermind', 2, 1); ev('BOT.bf.push(window.__f)'); lands(4, 'Basic Land — Island', 'Island'); ev('botChanged()');
  { const h = ev('BOT.hand.length'), m = ev('S.hand.length'); W('botActExtra(0)'); await wait(200); check(ev('S.hand.length') === m + 1 && ev('BOT.hand.length') >= h + 1, `Faerie Mastermind: ich ziehe eine, die KI mindestens eine (${ev('BOT.hand.length') - h})`); }
  // Fountainport: 1/1-Fisch für {3} und 1 Leben
  start([P[PX]], 'BOT_ID'); ev('BOT.bf = []'); w.__fp = real('Fountainport'); ev('BOT.bf.push(window.__fp)'); lands(3); ev('botChanged()');
  W('botActExtra(0)'); check(ev('BOT.bf.some(c => /Fish/.test(c.n + c.type))') && ev('BOT.life') === 19 && ev('window.__fp.tap'), `Fountainport: Fisch für {3} und 1 Leben`);
  // Cauldron of Essence: Token opfern, beste Kreatur aus dem Friedhof zurück
  start([P[PX]], 'BOT_ID'); ev('BOT.bf = []'); w.__ce = real('Cauldron of Essence'); w.__t = card('Zombie', 'Token Creature — Zombie', '', 2, 2); w.__t.tok = true; w.__d = card('Drache', 'Creature — Dragon', 'Flying', 6, 6); w.__d.cmc = 6;
  ev('BOT.bf.push(window.__ce, window.__t); BOT.gy.push(window.__d)'); lands(2); lands(1, 'Basic Land — Forest', 'Forest'); ev('botChanged()');
  W('botActExtra(0)'); check(ev('BOT.bf.includes(window.__d)') && !ev('BOT.bf.includes(window.__t)'), `Cauldron of Essence: Zombie-Token geopfert, Drache zurück`);
  // Vito: Lebensverknüpfung vor dem Angriff
  start([P[PX]], 'BOT_ID'); ev('BOT.bf = []; BOT.hand = []'); w.__v = real('Vito, Thorn of the Dusk Rose', 1, 3); w.__o = card('Oger', 'Creature — Ogre', '', 4, 4); ev('BOT.bf.push(window.__v, window.__o)'); lands(5); ev('botChanged()');
  W('botPreAttack()'); check(W('kwHas(window.__o, "lifelink")'), `Vito: der Oger hat vor dem Angriff Lebensverknüpfung`);
  W('botClearEot()'); check(!W('kwHas(window.__o, "lifelink")'), `Vito: am Zugende weg`);
  // Bitter Reunion: frisch gewirkte Kreaturen erhalten Eile
  start([P[PX]], 'BOT_ID'); ev('BOT.bf = []; BOT.hand = []'); w.__br = real('Bitter Reunion'); w.__o = card('Oger', 'Creature — Ogre', '', 4, 4); w.__o.sick = true; ev('BOT.bf.push(window.__br, window.__o)'); lands(1, 'Basic Land — Mountain', 'Mountain'); ev('botChanged()');
  W('botPreAttack()'); check(!ev('BOT.bf.includes(window.__br)') && W('botHaste(window.__o)'), `Bitter Reunion: geopfert, der Oger hat Eile`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
