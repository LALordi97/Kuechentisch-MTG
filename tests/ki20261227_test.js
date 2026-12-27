// KI verbessern (27.12.2026): Mirrored Depths im Zug der KI (Münzwurf beim Wirken), Animate Dead der KI – verlässt die Aura das Spiel, wird die Kreatur geopfert; Kerblam! Warehouse im Zug der KI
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
  // Mirrored Depths: verloren → neutralisiert, gewonnen → im Spiel
  start([P["Mirrored Depths"], P[PX]], 'BOT_ID'); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); w.__b.mc = ''; w.__b.cmc = 0; w.__c = card('Elf', 'Creature — Elf', '', 1, 1); w.__c.mc = ''; w.__c.cmc = 0;
  ev('BOT.hand.push(window.__b, window.__c); botChanged(); PC.coin = () => 0');
  W('botCastHeur(window.__b)'); check(!ev('BOT.bf.includes(window.__b)') && ev('BOT.gy.includes(window.__b)'), `Mirrored Depths: Münzwurf verloren – der Bär der KI geht in den Friedhof`);
  ev('PC.coin = () => 1'); W('botCastHeur(window.__c)'); check(ev('BOT.bf.includes(window.__c)'), `Mirrored Depths: Münzwurf gewonnen – der Elf der KI kommt ins Spiel`);
  ev('PC.coin = null');
  // Animate Dead: Aura weg → Kreatur geopfert
  start([P[PX]], 'BOT_ID'); w.__k = card('Drache', 'Creature — Dragon', '', 5, 5); w.__k.cmc = 5;
  w.__an = card('Animate Dead', 'Enchantment — Aura', 'Enchant creature card in a graveyard\nWhen this Aura enters, if it\'s on the battlefield, it loses "enchant creature card in a graveyard" and gains "enchant creature put onto the battlefield with this Aura." Return enchanted creature card to the battlefield under your control and attach this Aura to it. When this Aura leaves the battlefield, that creature\'s controller sacrifices it.\nEnchanted creature gets -1/-0.');
  ev('BOT.gy.push(window.__k); BOT.bf.push(window.__an); botChanged()'); W('botAnimateResolve(window.__an)');
  check(ev('BOT.bf.includes(window.__k)'), `Animate Dead: der Drache der KI kommt aus dem Friedhof`);
  W('botToZone(window.__an, "gy")'); await wait(150);
  check(!ev('BOT.bf.includes(window.__k)') && ev('BOT.gy.includes(window.__k)'), `Animate Dead: Aura zerstört – der Drache wird geopfert`);
  // über meinen Zerstören-Effekt (hitOpponent)
  ev('BOT.gy.splice(BOT.gy.indexOf(window.__k), 1); BOT.gy.push(window.__k); BOT.gy.splice(BOT.gy.indexOf(window.__an), 1); BOT.bf.push(window.__an); botChanged()'); W('botAnimateResolve(window.__an)');
  check(ev('BOT.bf.includes(window.__k)'), `Animate Dead: wieder belebt`);
  ev('TURN = {active:me.id, n:6, starter:me.id, phase:2}; hitOpponent("bot", {kind:"destroy", card:window.__an.u, src:"Test"})'); await wait(300); await drain();
  check(!ev('BOT.bf.includes(window.__an)') && !ev('BOT.bf.includes(window.__k)'), `Animate Dead: meine Zerstörung der Aura – der Drache wird geopfert`);
  // Kerblam! Warehouse im Zug der KI: entbehrliche Artefakt-Token opfern, Münzwurf gewonnen → 3 Schaden
  start([P["Kerblam! Warehouse"], P[PX]], 'BOT_ID'); w.__a = card('Bär', 'Creature — Bear', '', 3, 3); ev('S.bf.push(window.__a); commit()');
  ev('BOT.bf.push(newCard({n:"Clue", type:"Token Artifact — Clue", o:"", tok:true}), newCard({n:"Treasure", type:"Token Artifact — Treasure", o:"", tok:true})); botChanged(); PC.coin = () => 1');
  w.__p = ev('S.pc.cur'); W(`planeBotFx(window.__p, ${JSON.stringify('until your next turn, noncreature artifacts you control gain "{T}, Sacrifice this artifact: Flip a coin. If you win the flip, this artifact deals 3 damage to any target."')})`); await wait(200); await drain();
  check(!ev('BOT.bf.some(c => c.n === "Clue")') && ev('BOT.bf.some(c => c.n === "Treasure")'), `Kerblam!: die KI opfert den Hinweis, behält den Schatz`);
  check(ev('S.gy.includes(window.__a)') || ev('S.life') === 17, `Kerblam!: 3 Schaden an meinem Bären oder mir (Leben ${ev('S.life')})`);
  ev('PC.coin = null');
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
