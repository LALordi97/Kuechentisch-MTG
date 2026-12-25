// Planechase (25.12.2026): Phänomene Reality Shaping und Unleash the Flux, Enigma Ridges, Grand Ossuary (ich und die KI)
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
  const RS = "Reality Shaping", UF = "Unleash the Flux", ER = "Enigma Ridges", GO = "Grand Ossuary";
  const rollPick = async (fn) => { ev('PC.roll = () => 0'); const pr = ev('planarRoll()'); await wait(300); await fn(); await wait(100); await drain(); const r = await pr; await wait(150); await drain(); return r; };
  [RS, UF, ER, GO].forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  // Reality Shaping: ich bringe den Bär aus der Hand ins Spiel, die KI ihren Oger
  start([P['The Fourth Sphere'], P[RS], P['Prahv']]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); w.__k.cmc = 3; ev('S.hand.push(window.__b); BOT.hand.push(window.__k); botChanged(); commit()');
  ev('planeswalk()'); for(let i = 0; i < 15 && !(open() && /bleibende Karte/.test($('#modalBox').textContent)); i++) await wait(100);
  await clickCard('Bär'); await wait(300); await drain(); await wait(300); await drain();
  check(ev('S.bf.includes(window.__b)') && !ev('S.hand.includes(window.__b)'), `Reality Shaping: mein Bär kommt ins Spiel`);
  check(ev('BOT.bf.includes(window.__k)'), `Reality Shaping: der Oger der KI kommt ins Spiel`);
  // Unleash the Flux: Münzwurf gewonnen → eine Runde
  start([P['The Fourth Sphere'], P[UF], P['Prahv']]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); w.__a = card('Stein', 'Artifact', ''); w.__k = card('Krug', 'Artifact', '');
  ev('S.bf.push(window.__b, window.__a); BOT.bf.push(window.__k); botChanged(); commit()'); ev('PC.coin = () => true'); // Münzwurf gewonnen
  ev('planeswalk()'); for(let i = 0; i < 15 && !(open() && /Nichtland/.test($('#modalBox').textContent)); i++) await wait(100);
  await clickCard('Stein'); await wait(400); await drain(); await wait(300); await drain();
  check(!ev('S.bf.includes(window.__a)') && ev('S.bf.includes(window.__b)'), `Unleash the Flux: ich opfere den Stein, der Bär bleibt`);
  check(!ev('BOT.bf.includes(window.__k)'), `Unleash the Flux: die KI opfert den Krug`);
  // Enigma Ridges: die KI hat 3 Länder, ich 1 → ich hole bis zu 2 Standardländer, die KI keine
  start([P['The Fourth Sphere'], P[ER], P['Prahv']]); w.__l = card('Wald', 'Basic Land — Forest', ''); ev('S.bf.push(window.__l)');
  for(let i = 0; i < 3; i++){ w.__l = card('Insel', 'Basic Land — Island', ''); ev('BOT.bf.push(window.__l)'); } ev('botChanged(); commit()'); const h0 = ev('S.hand.length'), bh0 = ev('BOT.hand.length');
  ev('planeswalk()'); for(let i = 0; i < 15 && !(open() && /Standardländer/.test($('#modalBox').textContent)); i++) await wait(100);
  await clickCard('Swamp'); await wait(60); { const els = [...d.querySelectorAll('#modalBox .card')]; if(els[1]){ els[1].click(); await wait(60); } } await click('Fertig'); await wait(300); await drain();
  check(ev('S.hand.length') === h0 + 2 && ev('S.hand.slice(-2).every(x => /Swamp/.test(x.n))'), `Enigma Ridges: ich nehme 2 Sümpfe auf die Hand (${ev('S.hand.length') - h0})`);
  check(ev('BOT.hand.length') === bh0, `Enigma Ridges: die KI hat am meisten Länder und sucht nichts`);
  // Grand Ossuary: mein 3/3 stirbt → 3 Marken verteilen (2 auf den Bär, 1 auf den Wolf)
  start([P[GO], P['The Fourth Sphere']]); w.__o = card('Oger', 'Creature — Ogre', '', 3, 3); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); w.__w = card('Wolf', 'Creature — Wolf', '', 2, 2); ev('S.bf.push(window.__o, window.__b, window.__w); commit()');
  ev('moveCard(window.__o.u, "gy")'); for(let i = 0; i < 10 && !open(); i++) await wait(100);
  await clickCard('Bär'); await wait(150); await clickCard('Bär'); await wait(150); await clickCard('Wolf'); await wait(300); await drain();
  check(ev('window.__b.c') === 2 && ev('window.__w.c') === 1, `Grand Ossuary: 3 Marken verteilt (Bär ${ev('window.__b.c')}, Wolf ${ev('window.__w.c')})`);
  // Kreatur der KI stirbt in meinem Zug → die KI legt die Marken auf ihre beste Kreatur
  w.__k = card('Luchs', 'Creature — Cat', '', 2, 2); w.__r = card('Riese', 'Creature — Giant', '', 4, 4); ev('BOT.bf.push(window.__r); BOT.gy.push(window.__k); botChanged()');
  ev('abilEvent({kind:"die", c:window.__k, opp:true, pid:BOT_ID})'); await wait(300); await drain();
  check(ev('window.__r.c') === 2, `Grand Ossuary: die KI legt 2 Marken auf den Riesen (${ev('window.__r.c')})`);
  // Chaos: alle verbannen ihre Kreaturen, Saprolinge nach Stärke, Ebenenwechsel
  await rollPick(async () => {}); await wait(300); await drain();
  check(ev('S.bf.filter(x => x.tok && /Saproling/.test(x.n + x.type)).length') === 7 && ev('S.ex.includes(window.__b)'), `Grand Ossuary Chaos: 7 Saprolinge für mich (${ev('S.bf.filter(x => x.tok).length')})`);
  check(ev('BOT.bf.filter(x => /Saproling/.test(x.n + x.type)).length') === 6 && !ev('BOT.bf.includes(window.__r)'), `Grand Ossuary Chaos: 6 Saprolinge für die KI (${ev('BOT.bf.filter(x => /Saproling/.test(x.n + x.type)).length')})`);
  check(ev('S.pc.cur.n') !== GO, `Grand Ossuary Chaos: danach Ebenenwechsel`);
  // Grand Ossuary im Zug der KI: ihr 3/3 stirbt → Marken auf den Riesen; Chaos verbannt auch meine Kreaturen
  start([P[GO], P['The Fourth Sphere']], 'BOT_ID'); w.__o = card('Oger', 'Creature — Ogre', '', 3, 3); w.__r = card('Riese', 'Creature — Giant', '', 4, 4); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('BOT.bf.push(window.__o, window.__r); S.bf.push(window.__b); botChanged(); commit()');
  ev('withBot("bot", () => botToZone(window.__o, "gy"))'); await wait(100);
  check(ev('window.__r.c') === 3, `Grand Ossuary KI: Riese erhält 3 Marken (${ev('window.__r.c')})`);
  w.__c = ev('S.pc.cur'); ev('withBot("bot", () => planeBotFx(window.__c, "each player exiles all creatures they control and creates X 1/1 green Saproling creature tokens, where X is the total power of the creatures they exiled this way. Then planeswalk"))'); await wait(400); await drain();
  check(ev('BOT.bf.filter(x => /Saproling/.test(x.n + x.type)).length') === 7 && ev('S.bf.filter(x => x.tok && /Saproling/.test(x.n + x.type)).length') === 2 && ev('S.ex.includes(window.__b)'), `Grand Ossuary KI Chaos: KI 7, ich 2 Saprolinge`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
