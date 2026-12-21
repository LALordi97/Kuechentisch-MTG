// KI verbessern (20.12.2026, Paket 10): die KI opfert eine Kreatur in Antwort auf mein Removal (Viscera Seer, Goblin Bombardment, Carrion Feeder, Warren Soultrader); Mother of Runes gibt Schutz vor der Farbe meiner Quelle. Kartentext aus oracle_decks.json (Scryfall).
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const OD = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_decks.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  const reset = () => { ev('BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.ex = []; BOT.life = 20; S.bf = []; S.hand = []; S.gy = []; S.ex = []; S.life = 20; BOT.turn = 5; BOT.later = []; TURN = {active:BOT_ID, n:30, starter:BOT_ID, phase:2}; botChanged(); commit()'); };
  const lands = (k, type = 'Basic Land — Island') => { for(let i = 0; i < k; i++){ w.__l = ev('newCard')({n:'Land' + i, type, o:'', img:null}); ev('BOT.bf.push(window.__l)'); } };
  const mine = (n, type, o, mc, cmc, pw, tg) => { w.__m = ev('newCard')({n, type, o, mc, cmc, pw, tg, img:null}); ev('S.bf.push(window.__m); commit()'); return w.__m; };
  const W = e => ev(`withBot("bot", () => ${e})`);
  const realHand = n => { w.__h = ev('newCard')({...OD[n], img:null}); ev('BOT.hand.push(window.__h); botChanged()'); return w.__h; };
  const castIt = c => { w.__c = c; const plan = W('castPlan(window.__c)'); w.__p = plan; if(!plan) return false; W('castFromHand(window.__c, window.__p)'); W('heurResolve(window.__c)'); return true; };
  const B = n => ev(`BOT.bf.find(c => c.n === ${JSON.stringify(n)})`);
  const kr = (n, pw = 2, tg = 2) => { w.__k = ev('newCard')({...(OD[n] || {n, type:'Creature — Bear', o:''}), img:null, pw, tg}); ev('BOT.bf.push(window.__k)'); return w.__k; };
  // Goblin Bombardment: mein Verbannen → die KI opfert und trifft meinen 1/1
  reset(); kr('Goblin Bombardment'); const v = kr('Opfer', 3, 3); mine('Elfe', 'Creature — Elf Druid', '{T}: Add {G}.', '{G}', 1, 1, 1);
  W(`receiveHitBot({kind:"exile", card:"${v.u}", src:"Swords"})`); await wait(30);
  check(ev(`BOT.gy.some(c => c.u === "${v.u}")`) && !ev(`BOT.ex.some(c => c.u === "${v.u}")`), 'Goblin Bombardment: Kreatur geopfert statt verbannt');
  check(ev('S.gy.some(c => c.n === "Elfe")'), '1 Schaden tötet meine Elfe');
  // Carrion Feeder: zerstören → opfern, +1/+1 auf Carrion Feeder
  reset(); const cf = kr('Carrion Feeder', 1, 1); const v2 = kr('Opfer', 3, 3); W(`receiveHitBot({kind:"destroy", card:"${v2.u}"})`); check(cf.c === 1 && ev(`BOT.gy.some(c => c.u === "${v2.u}")`), 'Carrion Feeder: +1/+1-Marke');
  // nicht tödlicher Schaden: kein Opfer
  reset(); kr('Viscera Seer', 1, 1); const v3 = kr('Opfer', 3, 3); W(`receiveHitBot({kind:"damage", amount:2, card:"${v3.u}"})`); check(ev(`BOT.bf.some(c => c.u === "${v3.u}")`), '2 Schaden an 3/3: kein Opfer');
  // unzerstörbar und zerstören: kein Opfer
  reset(); kr('Viscera Seer', 1, 1); w.__k = ev('newCard')({n:'Gott', type:'Creature — God', o:'Indestructible', kw:['Indestructible'], pw:5, tg:5, img:null}); ev('BOT.bf.push(window.__k)'); W(`receiveHitBot({kind:"destroy", card:"${w.__k.u}"})`); check(ev('BOT.bf.includes(window.__k)'), 'unzerstörbar: kein Opfer');
  // Warren Soultrader: «another» – opfert sich nicht selbst, Treasure
  reset(); const ws = kr('Warren Soultrader', 1, 1); W(`receiveHitBot({kind:"exile", card:"${ws.u}"})`); check(ev(`BOT.ex.some(c => c.u === "${ws.u}")`), 'Warren Soultrader opfert sich nicht selbst');
  reset(); kr('Warren Soultrader', 1, 1); const v4 = kr('Opfer', 3, 3); W(`receiveHitBot({kind:"exile", card:"${v4.u}"})`); check(ev('BOT.bf.some(c => /Treasure/.test(c.n))') && ev('BOT.life') === 19, 'Warren Soultrader: Treasure für 1 Leben');
  // Mother of Runes: mein Swords to Plowshares (weiss) → Schutz vor Weiss
  reset(); const mo = kr('Mother of Runes', 1, 1); mo.sick = false; const dr = kr('Drache', 5, 5); ev('S.gy.push(newCard({n:"Swords", type:"Instant", o:"Exile target creature.", mc:"{W}", cmc:1, img:null}))');
  W(`receiveHitBot({kind:"exile", card:"${dr.u}", src:"Swords"})`); check(ev(`BOT.bf.some(c => c.u === "${dr.u}")`) && mo.tap, 'Mother of Runes: Drache geschützt, Mutter getappt');
  // farblose Quelle: kein Schutz
  reset(); const mo2 = kr('Mother of Runes', 1, 1); mo2.sick = false; const dr2 = kr('Drache', 5, 5); ev('S.bf.push(newCard({n:"Walking Ballista", type:"Artifact Creature — Construct", o:"", mc:"{X}{X}", cmc:0, pw:0, tg:0, img:null}))');
  W(`receiveHitBot({kind:"damage", amount:5, card:"${dr2.u}", src:"Walking Ballista"})`); check(!ev(`BOT.bf.some(c => c.u === "${dr2.u}")`) && !mo2.tap, 'farblose Quelle: kein Schutz');
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
