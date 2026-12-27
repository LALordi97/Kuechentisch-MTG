// Planechase (27.12.2026, Paket 10): Chaos im Zug der KI für Ebenen aus dem Ebenen-Deck – Black Lotus Lounge, Cat Café, Demo Tables, LobbyCon, The Drum, Welcome to Valley, Unleash the Flux, Jalira's Show; dazu pc_soak.js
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
  const chaos = n => ev('noReminder')(P[n].o).split('\n').map(l => l.trim()).find(l => /^(?:[^—]{1,40} — )?Whenever chaos ensues, /i.test(l)).replace(/^(?:[^—]{1,40} — )?Whenever chaos ensues, /i, '').replace(/\.$/, '');
  // Black Lotus Lounge: je Artefakt-Token eine Karte
  start([P["Black Lotus Lounge"], P[PX]], 'BOT_ID'); ev('BOT.bf.push(newCard({n:"Treasure", type:"Token Artifact — Treasure", o:"", tok:true}), newCard({n:"Clue", type:"Token Artifact — Clue", o:"", tok:true})); S.bf.push(newCard({n:"Food", type:"Token Artifact — Food", o:"", tok:true})); botChanged(); commit()');
  { const b0 = ev('BOT.hand.length'), m0 = ev('S.hand.length'); check(fx(chaos("Black Lotus Lounge")) === true && ev('BOT.hand.length') === b0 + 2 && ev('S.hand.length') === m0 + 1, `Black Lotus Lounge: KI zieht 2, ich 1`); }
  // Cat Café: X/X-Katze, X = meiste Marken
  start([P["Cat Café"], P[PX]], 'BOT_ID'); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); w.__k.c = 3; ev('BOT.bf.push(window.__k); botChanged()');
  fx(chaos("Cat Café")); { const ok = ev('BOT.bf.some(c => /Cat/.test(c.n + c.type) && c.tok)'); check(ok && W('power(BOT.bf.find(c => /Cat/.test(c.n + c.type) && c.tok))') === 3 && W('botHaste(BOT.bf.find(c => /Cat/.test(c.n + c.type) && c.tok))'), `Cat Café: 3/3-Katze mit Eile`); }
  // Demo Tables: Leben, dann Ebenenwechsel
  start([P["Demo Tables"], P[PX]], 'BOT_ID'); fx(chaos("Demo Tables")); await wait(300); await drain();
  check(ev('BOT.life') === 25 && ev('S.pc.cur.n') === PX, `Demo Tables: KI +5 Leben, Ebenenwechsel (${ev('BOT.life')}, ${ev('S.pc.cur.n')})`);
  // LobbyCon: Marken auf die beste eigene Kreatur
  start([P["LobbyCon"], P[PX]], 'BOT_ID'); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); ev('BOT.bf.push(window.__k); botChanged()'); fx(chaos("LobbyCon"));
  check(W('power(window.__k)') === 10, `LobbyCon: Oger mit 7 Marken (${W('power(window.__k)')})`);
  // The Drum: Zug der KI endet
  start([P["The Drum, Mining Facility"], P[PX]], 'BOT_ID'); fx(chaos("The Drum, Mining Facility")); check(ev('BOT.endTurnNow') === true, `The Drum: der Zug der KI endet`); ev('delete BOT.endTurnNow');
  // Welcome to Valley: 1/1-Kopie der besten eigenen Kreatur
  start([P["Welcome to Valley"], P[PX]], 'BOT_ID'); w.__d = card('Drache', 'Creature — Dragon', 'Flying', 6, 6); ev('BOT.bf.push(window.__d); botChanged()'); fx(chaos("Welcome to Valley"));
  { const c = ev('BOT.bf.find(c => c.n === "Drache" && c.tok)'); check(!!c && W('power(BOT.bf.find(c => c.n === "Drache" && c.tok))') === 1 && W('kwHas(BOT.bf.find(c => c.n === "Drache" && c.tok), "flying")'), `Welcome to Valley: 1/1-Drache mit Fliegen`); }
  // Unleash the Flux von der KI: jeder opfert die schwächste Nichtland-Karte, Münzwurf verloren → noch einmal
  start([P[PX]], 'BOT_ID'); w.__a = card('Bär', 'Creature — Bear', '', 2, 2); w.__b = card('Drache', 'Creature — Dragon', '', 6, 6); w.__k = card('Elf', 'Creature — Elf', '', 1, 1); w.__k2 = card('Riese', 'Creature — Giant', '', 7, 7);
  ev('S.bf.push(window.__a, window.__b); BOT.bf.push(window.__k, window.__k2); botChanged(); commit()'); { let n = 0; ev('PC.coin = () => 0'); w.__flip = () => (n++ ? 1 : 0); ev('PC.coin = () => window.__flip()'); }
  w.__p = P["Unleash the Flux"]; W(`planeBotFx(window.__p, "each player sacrifices a nonland permanent of their choice, then you flip a coin. If you lose the flip, repeat this process")`);
  check(!ev('S.bf.includes(window.__a)') && !ev('S.bf.includes(window.__b)') && !ev('BOT.bf.includes(window.__k)') && !ev('BOT.bf.includes(window.__k2)'), `Unleash the Flux: einmal verloren – zwei Runden geopfert`);
  ev('PC.coin = null');
  // Jalira's Show: die KI verwandelt ihren schwachen Token in die nächste Kreatur ihrer Bibliothek
  start([P["Jalira's Show"], P[PX]], 'BOT_ID'); w.__t = card('Diener', 'Token Creature — Servo', '', 1, 1); w.__t.tok = true; w.__d = card('Drache', 'Creature — Dragon', '', 6, 6); ev('BOT.bf.push(window.__t); BOT.library.splice(2, 0, window.__d); botChanged()');
  W(`planeBotFx(window.__p = S.pc.cur, "destroy up to one target creature. When you do, its controller reveals cards from the top of their library until they reveal a creature card. The player puts that card onto the battlefield, then puts the rest on the bottom of their library in a random order")`);
  check(!ev('BOT.bf.includes(window.__t)') && ev('BOT.bf.includes(window.__d)') && ev('BOT.library.length') === 20, `Jalira's Show: Token weg, Drache im Spiel, Rest unter die Bibliothek (${ev('BOT.library.length')})`);
  // ohne eigenes Ziel: meine grösste Bedrohung, ich bekomme die nächste Kreatur meiner Bibliothek
  start([P["Jalira's Show"], P[PX]], 'BOT_ID'); w.__a = card('Riese', 'Creature — Giant', 'Trample', 7, 7); w.__e = card('Elf', 'Creature — Elf', '', 1, 1); ev('S.bf.push(window.__a); S.library.splice(1, 0, window.__e); commit()');
  W(`planeBotFx(window.__p = S.pc.cur, "destroy up to one target creature. When you do, its controller reveals cards from the top of their library until they reveal a creature card. The player puts that card onto the battlefield, then puts the rest on the bottom of their library in a random order")`);
  check(ev('S.gy.includes(window.__a)') && ev('S.bf.includes(window.__e)'), `Jalira's Show: mein Riese zerstört, der Elf kommt ins Spiel`);
  // LobbyCon: Sleep-Deprived-Token
  start([P["LobbyCon"], P[PX]], 'BOT_ID'); W('planeBotFx(window.__p = S.pc.cur, "create a Sleep Deprived token")'); check(ev('BOT.bf.some(c => c.n === "Sleep Deprived" && c.tok)'), `LobbyCon: Sleep-Deprived-Token für die KI`);
  // symmetrische Wirkung im Zug der KI über meine Schritte: New Player's Journey beim Wechsel
  start([P[PX], P["New Player's Journey"]], 'BOT_ID'); ev('BOT.library.unshift(newCard({n:"Island", type:"Basic Land — Island", o:""})); S.library.unshift(newCard({n:"Forest", type:"Basic Land — Forest", o:""})); botChanged()');
  { const b0 = ev('BOT.hand.length'), m0 = ev('S.hand.length'); w.__p = P["New Player's Journey"]; const c = ev('planeCard(window.__p)'); w.__c = c; W('planeBotEvent({kind:"planeswalkTo", c:window.__c})');
    for(let i = 0; i < 20 && !(open() && /Standardland/.test($('#modalBox').textContent)); i++) await wait(100); await clickCard('Forest'); await wait(300); await drain();
    check(ev('S.hand.length') === m0 + 1 && ev('BOT.hand.length') === b0 + 1, `New Player's Journey im Zug der KI: ich wähle ein Standardland, die KI nimmt eins`);
    check(!/von Hand ausführen/.test(d.querySelector('#log').textContent.split('Journey').slice(-1)[0] || ''), `New Player's Journey: nichts von Hand`); }
  // Lorwyn Arena beim Wechsel im Zug der KI: «When you planeswalk here, and at the beginning of your upkeep, clash …»
  start([P[PX], P["Lorwyn Arena"]], 'BOT_ID'); w.__p = P["Lorwyn Arena"]; w.__c = ev('planeCard(window.__p)'); const n0 = ev('d = document.querySelector("#log").children.length');
  W('planeBotEvent({kind:"planeswalkTo", c:window.__c})'); await wait(200);
  { const t = [...d.querySelectorAll('#log > div')].slice(n0).map(x => x.textContent).join(' '); check(/Clash/.test(t) && !/von Hand/.test(t), `Lorwyn Arena: beim Wechsel im Zug der KI ein Clash`); }
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
