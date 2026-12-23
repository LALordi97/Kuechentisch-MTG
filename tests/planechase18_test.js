// Planechase (23.12.2026, Paket 4): The Maelstrom, The Aether Flues (Versorgungssegment), Inys Haen (Länder aller Spieler beim Wegwechseln) für mich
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
  const walk = async (fn) => { const pr = ev('planeswalk()'); await wait(300); if(fn) await fn(); await wait(100); await drain(); await pr; await wait(150); await drain(); };
  ['The Maelstrom', 'The Aether Flues', 'Inys Haen'].forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  // The Maelstrom: bleibende Karte oben – ins Spiel; Spontanzauber – unter die Bibliothek
  start([P['The Maelstrom'], P['The Fourth Sphere']]);
  ev('S.library = [newCard({n:"Golem", type:"Artifact Creature — Golem", o:"", pw:3, tg:3}), newCard({n:"Opt", type:"Instant", o:""}), newCard({n:"L", type:"Basic Land — Forest", o:""})]');
  await mineEv({kind:'phase', phase:'upkeep', mine:true});
  check(ev('S.bf.some(c => c.n === "Golem")'), `Maelstrom: Golem kommt ins Spiel (${ev('S.bf.map(c => c.n).join()')})`);
  await mineEv({kind:'phase', phase:'upkeep', mine:true});
  check(ev('S.library.map(c => c.n).join()') === 'L,Opt', `Maelstrom: Opt kommt unter die Bibliothek (${ev('S.library.map(c => c.n).join()')})`);
  // The Aether Flues: Kreatur opfern, nächste Kreatur aus der Bibliothek ins Spiel
  start([P['The Fourth Sphere'], P['The Aether Flues']]);
  w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__b); commit()');
  ev('S.library = [newCard({n:"L1", type:"Basic Land — Forest", o:""}), newCard({n:"Opt", type:"Instant", o:""}), newCard({n:"Drache", type:"Creature — Dragon", o:"Flying", pw:5, tg:5}), newCard({n:"L2", type:"Basic Land — Forest", o:""})]');
  await walk(async () => { await clickCard('Bär'); await wait(60); await click('OK'); await click('Fertig'); });
  check(ev('S.pc.cur.n') === 'The Aether Flues' && ev('S.bf.some(c => c.n === "Drache")') && ev('S.gy.some(c => c.n === "Bär")') && ev('S.library.length') === 3, `Aether Flues: Bär geopfert, Drache ins Spiel, Rest eingemischt (${ev('S.bf.map(c => c.n).join()')} / ${ev('S.library.length')})`);
  // Inys Haen: beim Wegwechseln bringen alle ihre Länder aus dem Friedhof getappt zurück
  start([P['Inys Haen'], P['The Fourth Sphere']]);
  ev('S.gy = [newCard({n:"Wald", type:"Basic Land — Forest", o:""}), newCard({n:"Opt", type:"Instant", o:""})]; BOT.gy = [newCard({n:"Insel", type:"Basic Land — Island", o:""})]');
  await walk();
  check(ev('S.pc.cur.n') === 'The Fourth Sphere' && ev('S.bf.some(c => c.n === "Wald" && c.tap)') && ev('S.gy.map(c => c.n).join()') === 'Opt' && ev('BOT.bf.some(c => c.n === "Insel" && c.tap)'), `Inys Haen: Wald (ich) und Insel (KI) getappt zurück (${ev('S.bf.map(c => c.n).join()')} / ${ev('BOT.bf.map(c => c.n).join()')})`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
