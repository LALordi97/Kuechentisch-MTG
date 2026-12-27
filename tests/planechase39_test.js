// Planechase (27.12.2026, Paket 2): Chaos-Wirkungen im Zug der KI – Lorwyn Arena (Clash), Besieged Viking Village, Forbidden Peach Orchard, Ood Sphere, Pompeii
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
  const fx = (n, t) => { w.__p = ev('S.pc.cur'); return W(`planeBotFx(window.__p, ${JSON.stringify(t)})`); };
  // Lorwyn Arena: Clash der KI gewinnt (Drache 5 gegen Sumpf 0) → zieht und wirkt einen Zauber gratis
  start([P["Lorwyn Arena"], P[PX]], 'BOT_ID'); w.__dr = card('Drache', 'Creature — Dragon', '', 5, 5); w.__dr.cmc = 5; w.__b = card('Bär', 'Creature — Bear', '', 2, 2); w.__b.cmc = 2;
  ev('BOT.library.unshift(window.__dr); BOT.hand.push(window.__b); botChanged(); commit()');
  check(fx('', 'clash with target opponent') === true, `Lorwyn Arena: die KI versteht den Clash`);
  check(ev('BOT.bf.includes(window.__b)'), `Lorwyn Arena: gewonnen – die KI wirkt den Bären gratis`);
  check(ev('S.library.length') === 20, `Lorwyn Arena: meine Bibliothek bleibt unverändert (${ev('S.library.length')})`);
  // im Versorgungssegment der KI («When you planeswalk here, and at the beginning of your upkeep» mit Komma)
  w.__dr2 = card('Riese', 'Creature — Giant', '', 6, 6); w.__dr2.cmc = 6; ev('BOT.library.unshift(window.__dr2); botChanged()'); { const l0 = ev('BOT.library.length'); W('planeBotPhase("upkeep")'); check(ev('BOT.library.length') === l0 - 1, `Lorwyn Arena: Clash auch in der Versorgung der KI – gewonnen, sie zieht (${l0} → ${ev('BOT.library.length')})`); }
  // Besieged Viking Village: Unzerstörbar-Marke auf eine Kreatur, die angegriffen hat
  start([P["Besieged Viking Village"], P[PX]], 'BOT_ID'); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); w.__k2 = card('Elf', 'Creature — Elf', '', 1, 1);
  ev('BOT.bf.push(window.__k, window.__k2); window.__k.atkKey = turnKey(); botChanged()');
  fx('', 'put an indestructible counter on target creature you control that attacked this turn');
  check(W('kwHas(window.__k, "indestructible")') && !W('kwHas(window.__k2, "indestructible")'), `Viking Village: nur der angreifende Oger wird unzerstörbar`);
  // Forbidden Peach Orchard: Wurm mit so vielen Marken wie Food im Spiel
  start([P["Forbidden Peach Orchard"], P[PX]], 'BOT_ID'); ev('S.bf.push(newCard({n:"Food", type:"Token Artifact — Food", o:""}), newCard({n:"Food", type:"Token Artifact — Food", o:""})); commit()');
  fx('', 'create an 0/0 green Worm creature token with trample. Put X +1/+1 counters on it, where X is the number of Foods on the battlefield');
  { const wm = ev('BOT.bf.find(c => /Worm/.test(c.n + c.type))'); check(!!wm && W('power(BOT.bf.find(c => /Worm/.test(c.n + c.type)))') === 2 && W('kwHas(BOT.bf.find(c => /Worm/.test(c.n + c.type)), "trample")'), `Peach Orchard: 2/2-Wurm mit Trampelschaden`); }
  // Ood Sphere: die KI stachelt meine beste Blockerin auf
  start([P["Ood Sphere"], P[PX]], 'BOT_ID'); w.__a = card('Mauer', 'Creature — Wall', '', 0, 6); w.__c = card('Elf', 'Creature — Elf', '', 1, 1); ev('S.bf.push(window.__a, window.__c); commit()');
  fx('', "for each opponent, goad up to one target creature that opponent controls. Until your next turn, those creatures can't become tapped unless they're being declared as attackers");
  check(!!ev('window.__a.goad') && !ev('window.__c.goad'), `Ood Sphere: meine Mauer ist aufgestachelt`);
  // Pompeii: 2 Ausbruchsmarken – 2 Schaden an allem, jeder opfert ein Land, Ebenenwechsel
  start([P["Pompeii"], P[PX]], 'BOT_ID'); ev('S.pc.cur.c = 2; S.pc.cur.cn = "eruption"'); w.__a = card('Bär', 'Creature — Bear', '', 2, 2); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3);
  ev('S.bf.push(window.__a, newCard({n:"Swamp", type:"Basic Land — Swamp", o:""})); BOT.bf.push(window.__k, newCard({n:"Island", type:"Basic Land — Island", o:""})); botChanged(); commit()');
  fx('', 'Pompeii deals damage to each creature and each player equal to the number of eruption counters on Pompeii. Each player sacrifices a land of their choice. Then planeswalk'); await wait(400); await drain();
  check(ev('S.gy.includes(window.__a)') && ev('BOT.bf.includes(window.__k)'), `Pompeii: mein Bär stirbt, der Oger der KI überlebt`);
  check(ev('S.life') === 18 && ev('BOT.life') === 18, `Pompeii: je 2 Schaden (${ev('S.life')}/${ev('BOT.life')})`);
  check(!ev('S.bf.some(c => isLand(c))') && !ev('BOT.bf.some(c => isLand(c))'), `Pompeii: jeder opfert ein Land`);
  check(ev('S.pc.cur && S.pc.cur.n') === PX, `Pompeii: danach Ebenenwechsel (${ev('S.pc.cur && S.pc.cur.n')})`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
