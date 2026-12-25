// Planechase (25.12.2026): Lake Silencio – Split second für alle Zauber (die KI antwortet nicht), Chaos 6 Schaden und Exil statt Tod; Stensia, Ureni's Lair (ich)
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
  const LS = "Lake Silencio", ST = "Stensia", UL = "Ureni's Lair";
  [LS, ST, UL].forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  start([P[LS], P['The Fourth Sphere']]); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); ev('BOT.bf.push(window.__k); botChanged(); commit()');
  await rollPick(async () => { await clickCard('Oger'); await wait(300); });
  await wait(300); await drain();
  check(!ev('BOT.bf.includes(window.__k)') && ev('BOT.ex.some(x => x.u === window.__k.u)') && !ev('BOT.gy.some(x => x.u === window.__k.u)'), `Lake Silencio Chaos: Oger der KI stirbt und wird verbannt`);
  w.__s = card('Schock', 'Instant', 'Schock deals 2 damage to any target.');
  check(await ev('botsRespond(window.__s)') === false, `Lake Silencio: die KI antwortet nicht auf meinen Zauber`);
  // Stensia: erster Schaden an einem Spieler im Zug → +1/+1-Marke, nur einmal
  start([P[ST], P['The Fourth Sphere']]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__b); commit()');
  for(let i = 0; i < 2; i++){ ev('abilEvent({kind:"combatDamage", c:window.__b, pid:BOT_ID, much:2, first:true}, [window.__b])'); await wait(250); await drain(); }
  check(ev('window.__b.c') === 1, `Stensia: Bär erhält genau eine Marke (${ev('window.__b.c')})`);
  ev('TURN.n = 7'); ev('abilEvent({kind:"combatDamage", c:window.__b, pid:BOT_ID, much:3, first:true}, [window.__b])'); await wait(250); await drain();
  check(ev('window.__b.c') === 2, `Stensia: im nächsten Zug wieder eine Marke (${ev('window.__b.c')})`);
  await rollPick(async () => {});
  check(ev('grantedActs(window.__b).some(g => /deals 1 damage to target player or planeswalker/.test(g.text))'), `Stensia Chaos: Bär hat bis Zugende «{T}: 1 Schaden»`);
  ev('TURN.n = 9'); check(!ev('grantedActs(window.__b).some(g => g.by === "Stensia")'), `Stensia Chaos: im nächsten Zug nicht mehr`);
  // Ureni's Lair: erste Kreatur in meinem Zug wird ein 5/5 Spirit Dragon mit Flugmarke, die zweite nicht
  start([P[UL], P['The Fourth Sphere']]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); w.__w = card('Wolf', 'Creature — Wolf', '', 2, 2); ev('S.hand.push(window.__b, window.__w); commit()');
  ev('moveCard(window.__b.u, "bf")'); await wait(300); await drain(); ev('moveCard(window.__w.u, "bf")'); await wait(300); await drain();
  const B = () => ev('S.bf.find(x => x.u === window.__b.u)');
  check(ev('(() => { const c = S.bf.find(x => x.u === window.__b.u); return power(c) === 5 && tough(c) === 5 && kwHas(c, "flying") && typeMatch(c, "Dragon"); })()'), `Ureni's Lair: Bär wird ein fliegender 5/5 Drache (${ev('(() => { const c = S.bf.find(x => x.u === window.__b.u); return power(c) + "/" + tough(c); })()')})`);
  check(ev('(() => { const c = S.bf.find(x => x.u === window.__w.u); return power(c) === 2 && !typeMatch(c, "Dragon"); })()'), `Ureni's Lair: nur einmal pro Zug (Wolf bleibt 2/2)`);
  await rollPick(async () => {});
  check(ev('(() => { const c = S.bf.find(x => x.u === window.__b.u); return kwHas(c, "menace") && kwHas(c, "haste"); })()') && !ev('(() => { const c = S.bf.find(x => x.u === window.__w.u); return kwHas(c, "haste"); })()'), `Ureni's Lair Chaos: Drachen erhalten Bedrohlichkeit und Eile`);
  ev('(() => { const c = S.bf.find(x => x.u === window.__b.u); moveCard(c.u, "gy"); })()'); check(ev('(() => { const c = S.gy.find(x => x.u === window.__b.u); return !!c && !c.ureni && !typeMatch(c, "Dragon"); })()'), `Ureni's Lair: im Friedhof wieder ein Bär`);
  // im Zug der KI nicht
  start([P[UL], P['The Fourth Sphere']], 'BOT_ID'); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.hand.push(window.__b); commit()'); ev('moveCard(window.__b.u, "bf")'); await wait(300); await drain();
  check(ev('(() => { const c = S.bf.find(x => x.u === window.__b.u); return power(c) === 2; })()'), `Ureni's Lair: im Zug der KI nichts für mich`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
