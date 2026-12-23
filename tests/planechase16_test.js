// Planechase (23.12.2026, Paket 2): Naar Isle (Flammenmarken), Bant (Göttlichkeitsmarke), Quicksilver Sea, New Argive für mich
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
  ['Naar Isle', 'Bant', 'Quicksilver Sea', 'New Argive'].forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  // Naar Isle: Flammenmarke in meinem Versorgungssegment, Schaden in Höhe der Marken
  start([P['Naar Isle'], P['The Fourth Sphere']]);
  await mineEv({kind:'phase', phase:'upkeep', mine:true});
  check(ev('S.pc.cur.c') === 1 && ev('S.life') === 19, `Naar Isle: 1. Versorgung – 1 Marke, 1 Schaden (${ev('S.pc.cur.c')}, ${ev('S.life')})`);
  await mineEv({kind:'phase', phase:'upkeep', mine:true});
  check(ev('S.pc.cur.c') === 2 && ev('S.life') === 17, `Naar Isle: 2. Versorgung – 2 Marken, 2 Schaden (${ev('S.pc.cur.c')}, ${ev('S.life')})`);
  ev('TURN.active = BOT_ID'); botEv('upkeep', {});
  check(ev('BOT.life') === 17 && ev('S.life') === 17, `Naar Isle bei der KI: 3. Marke, 3 Schaden an der KI (${ev('BOT.life')}, Marken ${ev('S.pc.cur.c')})`);
  // Bant: Chaos – Göttlichkeitsmarke auf meine weisse Kreatur, unzerstörbar
  start([P['Bant'], P['The Fourth Sphere']]);
  w.__r = ev('newCard')({n:'Ritter', type:'Creature — Knight', o:'', mc:'{1}{W}', cmc:2, pw:2, tg:2, img:null}); ev('S.bf.push(window.__r); commit()');
  check(!ev('kwHas(window.__r, "indestructible")'), 'Bant: Ritter vorher zerstörbar');
  await rollPick(async () => { await clickCard('Ritter'); });
  check(ev('window.__r.divinity') === 1 && ev('kwHas(window.__r, "indestructible")'), `Bant: Ritter mit Göttlichkeitsmarke unzerstörbar (${ev('window.__r.divinity')})`);
  // New Argive: Chaos – bis zur ersten historischen Karte aufdecken
  start([P['New Argive'], P['The Fourth Sphere']]);
  ev('S.library = [newCard({n:"L1", type:"Basic Land — Forest", o:""}), newCard({n:"Bär", type:"Creature — Bear", o:"", pw:2, tg:2}), newCard({n:"Held", type:"Legendary Creature — Human", o:"", pw:2, tg:2}), newCard({n:"L2", type:"Basic Land — Forest", o:""})]');
  await rollPick(async () => {});
  check(ev('S.hand.map(c => c.n).join()') === 'Held' && ev('S.library.length') === 3 && ev('S.library[0].n') === 'L2', `New Argive: Held auf die Hand, Rest unten (${ev('S.hand.map(c => c.n).join()')} / ${ev('S.library.map(c => c.n).join()')})`);
  // Quicksilver Sea: Chaos – oberste Karte gratis wirken
  start([P['Quicksilver Sea'], P['The Fourth Sphere']]);
  ev('S.library = [newCard({n:"Golem", type:"Artifact Creature — Golem", o:"", mc:"{5}", cmc:5, pw:4, tg:4}), newCard({n:"L2", type:"Basic Land — Forest", o:""})]');
  await rollPick(async () => { await click('Ja'); });
  check(ev('S.bf.some(c => c.n === "Golem")') && ev('S.library.map(c => c.n).join()') === 'L2', `Quicksilver Sea: Golem gratis ins Spiel (${ev('S.bf.map(c => c.n).join()')} / ${ev('S.library.map(c => c.n).join()')})`);
  ev('S.library = [newCard({n:"Golem2", type:"Artifact Creature — Golem", o:"", mc:"{5}", cmc:5, pw:4, tg:4}), newCard({n:"L3", type:"Basic Land — Forest", o:""})]');
  await rollPick(async () => { await click('Nein'); });
  check(ev('S.library.map(c => c.n).join()') === 'Golem2,L3' && !ev('S.bf.some(c => c.n === "Golem2")'), `Quicksilver Sea: abgelehnt – Golem2 bleibt oben (${ev('S.library.map(c => c.n).join()')})`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
