// Planechase (28.12.2026, Paket 4): Phänomene Human—Time Lord Meta-Crisis und Gravitational Capture (ich und die KI)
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
  const start = (deck, act = 'me.id') => { w.__d = deck; ev(`S.bf = []; S.hand = []; S.gy = []; S.life = 20; S.pool = emptyPoolObj(); S.library = Array(20).fill(0).map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""})); BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.life = 20; BOT.library = Array(20).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""})); TURN = {active:${act}, n:5, starter:me.id, phase:2}; botChanged(); pcStart(window.__d)`); };
  const card = (n, type, o = '', pw, tg) => ev('newCard')({n, type, o, pw, tg, mc:'{1}', cmc:1, img:null});
  const clickCard = async (name) => { const el = [...d.querySelectorAll('#modalBox .card')].find(e => !name || e.textContent.includes(name)); if(el){ el.click(); await wait(60); } return !!el; };
  const waitFor = async re => { for(let i = 0; i < 25 && !(open() && re.test($('#modalBox').textContent)); i++) await wait(100); };
  const MC = "Human—Time Lord Meta-Crisis", GC = "Gravitational Capture", FS = "The Fourth Sphere", PX = "Prahv";
  [MC, GC].forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  // Meta-Crisis: ich wähle Doktor (legendär) und den Riesen (Stärke 4) → nicht legendäre Token-Kopie mit 4 Marken; die KI kopiert ihren Oger
  start([P[FS], P[MC], P[PX]]); w.__a = card('Doktor', 'Legendary Creature — Time Lord', '', 2, 2); w.__r = card('Riese', 'Creature — Giant', '', 4, 4); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); w.__e = card('Elf', 'Creature — Elf', '', 1, 1);
  ev('S.bf.push(window.__a, window.__r); BOT.bf.push(window.__k, window.__e); botChanged(); commit()');
  ev('planeswalk()'); await waitFor(/erste Kreatur/); await clickCard('Doktor'); await waitFor(/zweite Kreatur/); await clickCard('Riese'); await wait(600); await drain();
  { const t = ev('S.bf.find(x => x.tok && x.n === "Doktor")'); check(!!t && !/Legendary/.test(t.type) && t.c === 4 && ev('power(S.bf.find(x => x.tok && x.n === "Doktor"))') === 6, `Meta-Crisis: nicht legendäre Doktor-Kopie mit 4 Marken (${t && t.type}, ${t && t.c})`); }
  check(ev('BOT.bf.filter(x => x.tok && x.n === "Oger").length') === 1 && ev('BOT.bf.find(x => x.tok && x.n === "Oger").c') === 1, `Meta-Crisis: die KI kopiert ihren Oger, 1 Marke (Stärke des Elfs)`);
  // Gravitational Capture: oben liegt bei mir ein Artefakt, bei der KI eine Kreatur → getauscht (Besitzer bleiben)
  start([P[FS], P[GC], P[PX]]); w.__x = card('Stein', 'Artifact', ''); w.__y = card('Hund', 'Creature — Dog', '', 2, 2); w.__z = card('Gross', 'Creature — Giant', '', 7, 7); w.__z.cmc = 7;
  ev('S.library.splice(1, 0, window.__x); BOT.library.unshift(window.__z); BOT.library.splice(2, 0, window.__y); botChanged()');
  ev('planeswalk()'); await wait(800); await drain(); await wait(300);
  check(ev('S.bf.some(x => x.n === "Hund" && x.ow && x.ow.id === "bot")'), 'Gravitational Capture: der Hund der KI kommt unter meine Kontrolle (Besitzerin KI)');
  check(ev('BOT.bf.some(x => x.n === "Stein" && x.ow && x.ow.id === me.id)'), 'Gravitational Capture: mein Stein kommt unter die Kontrolle der KI');
  check(ev('BOT.library.some(x => x.n === "Gross")') && ev('S.library.filter(x => x.n === "Swamp").length') === 20, 'Gravitational Capture: übersprungene Karten bleiben in der Bibliothek (unten)');
  // Im Zug der KI: beide Phänomene laufen über meine Schritte (planeSymFx)
  start([P[FS], P[MC], P[PX]], 'BOT_ID'); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('BOT.bf.push(window.__k); S.bf.push(window.__b); botChanged(); commit()');
  { const pr = ev('withBot("bot", () => planeswalk())'); await waitFor(/erste Kreatur/); await clickCard('Bär'); await wait(600); await drain(); await pr; await wait(300); }
  check(ev('S.bf.filter(x => x.tok && x.n === "Bär").length') === 1 && ev('BOT.bf.filter(x => x.tok && x.n === "Oger").length') === 1, `Meta-Crisis im Zug der KI: ich und die KI erhalten je eine Token-Kopie`);
  start([P[FS], P[GC], P[PX]], 'BOT_ID'); w.__x = card('Stein', 'Artifact', ''); w.__y = card('Hund', 'Creature — Dog', '', 2, 2); ev('S.library.unshift(window.__x); BOT.library.unshift(window.__y); botChanged()');
  { const pr = ev('withBot("bot", () => planeswalk())'); await wait(800); await drain(); await pr; await wait(300); }
  check(ev('S.bf.some(x => x.n === "Hund")') && ev('BOT.bf.some(x => x.n === "Stein")'), 'Gravitational Capture im Zug der KI: Karten getauscht');
  // Riptide Island im Zug der KI (aus pc_soak): ihre Slivers +X/+X und Eile
  start([P['Riptide Island'], P[PX]], 'BOT_ID'); w.__s1 = card('Sliver A', 'Creature — Sliver', '', 1, 1); w.__s2 = card('Sliver B', 'Creature — Sliver', '', 1, 1); w.__o = card('Oger', 'Creature — Ogre', '', 3, 3); ev('BOT.bf.push(window.__s1, window.__s2, window.__o); botChanged()');
  w.__c = ev('S.pc.cur'); check(ev('withBot("bot", () => planeBotFx(window.__c, "Slivers you control gain haste and get +X/+X until end of turn, where X is the number of Slivers you control."))') === true, 'Riptide Island KI-Chaos verstanden');
  check(ev('withBot("bot", () => power(window.__s1))') === 3 && ev('withBot("bot", () => power(window.__o))') === 3, `Riptide Island KI-Chaos: Sliver 3/3, Oger unverändert (${ev('withBot("bot", () => power(window.__s1))')})`);
  // Pompeii im Zug der KI (aus pc_soak): «put an eruption counter on it»
  start([P['Pompeii'], P[PX]], 'BOT_ID'); w.__c = ev('S.pc.cur'); const c0 = ev('S.pc.cur.c || 0');
  check(ev('withBot("bot", () => planeBotFx(window.__c, "put an eruption counter on it"))') === true && ev('S.pc.cur.c') === c0 + 1 && ev('S.pc.cur.cn') === 'eruption', `Pompeii KI: Ausbruchsmarke auf der Ebene (${ev('S.pc.cur.c')})`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
