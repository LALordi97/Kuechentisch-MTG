// Planechase (24.12.2026): Gardens of Tranquil Repose, Pizza Parlor, Samut's Training Grounds, Hotel of Fears, Asmoranomardicadaistinaculdacar's Kitchen (ich; Gardens, Pizza, Samut auch KI)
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
  const botEv = (kind, e) => { w.__e = e; ev(`withBot("bot", () => { botTrig(${JSON.stringify(kind)}, Object.assign(window.__e, {pid: window.__e.pid || BOT_ID})); })`); };
  const rollPick = async (fn) => { ev('PC.roll = () => 0'); const pr = ev('planarRoll()'); await wait(300); await fn(); await wait(100); await drain(); const r = await pr; await wait(150); await drain(); return r; };
  const G = "Gardens of Tranquil Repose", PZ = "Pizza Parlor", SM = "Samut's Training Grounds";
  const HF = "Hotel of Fears", KI = "Asmoranomardicadaistinaculdacar's Kitchen";
  [G, PZ, SM, HF, KI].forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  // Gardens: meine Kreatur stirbt → Exil, Hellsicht 1
  start([P[G], P['The Fourth Sphere']]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__b); commit()');
  ev('moveCard(window.__b.u, "gy"); abilEvent({kind:"die", c:window.__b}, [window.__b])'); await wait(250);
  const txt = open() ? $('#modalBox').textContent : ''; await drain(); for(let i = 0; i < 4 && open(); i++){ await click('Fertig') || await click('Weiter'); await wait(60); } await drain();
  check(ev('S.ex.includes(window.__b)') && !ev('S.gy.includes(window.__b)'), `Gardens: mein Bär kommt ins Exil`);
  check(/Hellsicht/.test(txt), `Gardens: Hellsicht 1 für mich (${txt.slice(0, 60)})`);
  check(ev('S.pc.cur.exN') === 1, `Gardens: zählt die verbannte Karte`);
  // Kreatur der KI stirbt in meinem Zug
  w.__k = card('Wolf', 'Creature — Wolf', '', 2, 2); ev('BOT.gy.push(window.__k)');
  ev('abilEvent({kind:"die", c:window.__k, opp:true, pid:BOT_ID})'); await wait(300); await drain();
  check(ev('BOT.ex.some(x => x.u === window.__k.u)') && !ev('BOT.gy.some(x => x.u === window.__k.u)'), `Gardens: Kreatur der KI kommt ins Exil`);
  check(ev('S.pc.cur.exN') === 2, `Gardens: jetzt 2 verbannt`);
  // Chaos: 1 + 2 = 3 Daleks
  await rollPick(async () => {});
  check(ev('S.bf.filter(x => x.tok && /Dalek/.test(x.n + x.type)).length') === 3, `Gardens Chaos: 3 Dalek-Token (${ev('S.bf.filter(x => x.tok).length')})`);
  // im Zug der KI: ihre Kreatur stirbt
  start([P[G], P['The Fourth Sphere']], 'BOT_ID'); w.__k = card('Wolf', 'Creature — Wolf', '', 2, 2); ev('BOT.bf.push(window.__k)');
  ev('withBot("bot", () => botToZone(window.__k, "gy"))'); await wait(100);
  check(ev('BOT.ex.includes(window.__k)') && !ev('BOT.gy.includes(window.__k)'), `Gardens im Zug der KI: ihre Kreatur kommt ins Exil`);
  // Pizza Parlor: zwei Artefakte opfern → +2/+2 und Eile
  start([P[PZ], P['The Fourth Sphere']]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__b)');
  ['Stein', 'Krug'].forEach(n => { w.__a = card(n, 'Artifact', ''); ev('S.bf.push(window.__a)'); }); ev('commit()');
  await rollPick(async () => { await clickCard('Stein'); await clickCard('Krug'); await click('Fertig'); });
  check(ev('S.bf.filter(x => /Artifact/.test(x.type)).length') === 0, `Pizza Parlor: beide Artefakte geopfert`);
  check(ev('power(window.__b)') === 4 && ev('tough(window.__b)') === 4, `Pizza Parlor: Bär 4/4 (${ev('power(window.__b)')}/${ev('tough(window.__b)')})`);
  check(ev('kwHas(window.__b, "haste")'), `Pizza Parlor: Bär hat Eile`);
  // Samut's Training Grounds: nur von Kreaturen mit Eile blockbar
  start([P[SM], P['The Fourth Sphere']]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__b); commit()');
  await rollPick(async () => {});
  w.__k = card('Wolf', 'Creature — Wolf', '', 2, 2); w.__h = card('Goblin', 'Creature — Goblin', 'Haste', 1, 1); ev('BOT.bf.push(window.__k, window.__h)');
  check(!ev('canBlock(window.__k, window.__b)'), `Samut: Wolf ohne Eile kann den Bär nicht blocken`);
  check(ev('canBlock(window.__h, window.__b)'), `Samut: Goblin mit Eile kann blocken`);
  // KI: Chaos von Pizza Parlor und Samut's Training Grounds
  start([P[PZ], P['The Fourth Sphere']], 'BOT_ID'); w.__k = card('Wolf', 'Creature — Wolf', '', 2, 2); w.__t = card('Treasure', 'Token Artifact — Treasure', ''); w.__t.tok = true; ev('BOT.bf.push(window.__k, window.__t)');
  w.__c = P[PZ]; check(ev('withBot("bot", () => planeBotFx(window.__c, "you may sacrifice any number of artifacts. Creatures you control get +X/+X and gain haste until end of turn, where X is the number of artifacts sacrificed this way"))') === true && ev('power(window.__k)') === 3 && !ev('BOT.bf.includes(window.__t)'), `Pizza Parlor KI: opfert das Treasure, Wolf 3/3 (${ev('power(window.__k)')})`);
  start([P[SM], P['The Fourth Sphere']], 'BOT_ID'); w.__k = card('Wolf', 'Creature — Wolf', '', 2, 2); ev('BOT.bf.push(window.__k)'); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__b)');
  w.__c = P[SM]; ev(`withBot("bot", () => planeBotFx(window.__c, "until end of turn, creatures you control can't be blocked except by creatures with haste"))`);
  check(!ev('canBlock(window.__b, window.__k)'), `Samut KI: mein Bär kann den Wolf nicht blocken`);
  // Hotel of Fears: Ergebenheit Grün 3 → drei Marken auf den Bär, dann den Wolf opfern (nicht den Bär)
  start([P[HF], P['The Fourth Sphere']]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); w.__b.mc = '{1}{G}{G}'; w.__w = card('Wolf', 'Creature — Wolf', '', 2, 2); w.__w.mc = '{G}'; ev('S.bf.push(window.__b, window.__w); commit()');
  let sacList = '';
  await rollPick(async () => { await clickCard('Bär'); await wait(150); sacList = open() ? $('#modalBox').textContent : ''; await clickCard('Wolf'); });
  check(ev('(window.__b.c || 0) + (window.__b.ctr || 0)') === 3 || ev('power(window.__b)') === 5, `Hotel of Fears: Bär erhält 3 Marken (Stärke ${ev('power(window.__b)')})`);
  check(!ev('S.bf.includes(window.__w)') && ev('S.bf.includes(window.__b)'), `Hotel of Fears: Wolf geopfert, Bär bleibt`);
  check(/opfere/.test(sacList) && !/Bär/.test(sacList), `Hotel of Fears: das Ziel steht nicht zur Wahl beim Opfern (${sacList.slice(0, 80)})`);
  // Kitchen: zwei opfern → zwei ziehen, zwei Leben verlieren
  start([P[KI], P['The Fourth Sphere']]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); w.__a = card('Stein', 'Artifact', ''); ev('S.bf.push(window.__b, window.__a); commit()');
  const h0 = ev('S.hand.length');
  await rollPick(async () => { await clickCard('Bär'); await clickCard('Stein'); await click('Fertig'); });
  check(ev('S.hand.length') === h0 + 2 && ev('S.life') === 18 && !ev('S.bf.includes(window.__b)'), `Kitchen: 2 geopfert, 2 gezogen, 2 Leben verloren (Hand +${ev('S.hand.length') - h0}, Leben ${ev('S.life')})`);
  // KI: Hotel of Fears und Kitchen
  start([P[HF], P['The Fourth Sphere']], 'BOT_ID'); w.__k = card('Drache', 'Creature — Dragon', '', 5, 5); w.__k.mc = '{3}{R}{R}'; w.__t = card('Ratte', 'Creature — Rat', '', 1, 1); w.__t.tok = true; ev('BOT.bf.push(window.__k, window.__t)');
  w.__c = P[HF]; ev(`withBot("bot", () => planeBotFx(window.__c, "choose a color. Put X +1/+1 counters on target creature you control, where X is your devotion to that color. Then sacrifice another creature"))`);
  check(ev('window.__k.c') === 2 && !ev('BOT.bf.includes(window.__t)'), `Hotel of Fears KI: Drache +2 Marken, Ratte geopfert (${ev('window.__k.c')})`);
  start([P[KI], P['The Fourth Sphere']], 'BOT_ID'); w.__t = card('Food', 'Token Artifact — Food', ''); w.__t.tok = true; ev('BOT.bf.push(window.__t)'); const bh = ev('BOT.hand.length');
  w.__c = P[KI]; ev(`withBot("bot", () => planeBotFx(window.__c, "you may sacrifice any number of artifacts or creatures. Draw that many cards and lose that much life"))`);
  check(ev('BOT.hand.length') === bh + 1 && ev('BOT.life') === 19, `Kitchen KI: opfert das Food, zieht 1, verliert 1 Leben`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
