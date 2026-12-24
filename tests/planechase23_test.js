// Planechase (24.12.2026): Bowie Base One (Goad beim Spieler zur Linken), Jalira's Showroom (Chaos) für mich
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
  ["Bowie Base One", "Jalira's Showroom"].forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  // Bowie Base One: zu Beginn meines Endsegments – Kreatur der KI (Spieler zur Linken) aufstacheln
  start([P['Bowie Base One'], P['The Fourth Sphere']]);
  w.__b = card('Wolf', 'Creature — Wolf', '', 2, 2); ev('BOT.bf.push(window.__b); botChanged(); commit()');
  w.__e = {kind:'phase', phase:'end', mine:true}; ev('abilEvent(window.__e)'); await wait(250); await clickCard('Wolf'); await wait(100); await drain();
  check(!!ev('window.__b.goad'), `Bowie Base One: der Wolf der KI ist aufgestachelt (${ev('JSON.stringify(window.__b.goad)')})`);
  // Jalira's Showroom: Chaos – Kreatur der KI zerstören, die KI bringt die erste Kreatur ihrer Bibliothek ins Spiel
  start([P["Jalira's Showroom"], P['The Fourth Sphere']]);
  w.__b = card('Wolf', 'Creature — Wolf', '', 2, 2); ev('BOT.bf.push(window.__b); BOT.library = [newCard({n:"Insel", type:"Basic Land — Island", o:""}), newCard({n:"Riese", type:"Creature — Giant", o:"", pw:4, tg:4, mc:"{4}", cmc:4}), newCard({n:"Insel2", type:"Basic Land — Island", o:""})]; botChanged(); commit()');
  await rollPick(async () => { await clickCard('Wolf'); });
  check(!ev('BOT.bf.includes(window.__b)') && ev('BOT.bf.some(c => c.n === "Riese")') && ev('BOT.library.length') === 2 && ev('BOT.library[1].n') === 'Insel', `Jalira: Wolf zerstört, Riese ins Spiel, Insel unten (${ev('BOT.bf.map(c => c.n).join()')} / ${ev('BOT.library.map(c => c.n).join()')})`);
  // Jalira's Showroom: eigene Kreatur zerstören, ich bringe eine Kreatur aus meiner Bibliothek
  start([P["Jalira's Showroom"], P['The Fourth Sphere']]);
  w.__a = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__a); S.library = [newCard({n:"Sumpf", type:"Basic Land — Swamp", o:""}), newCard({n:"Drache", type:"Creature — Dragon", o:"", pw:5, tg:5, mc:"{5}", cmc:5})]; commit()');
  await rollPick(async () => { await clickCard('Bär'); });
  check(!ev('S.bf.includes(window.__a)') && ev('S.bf.some(c => c.n === "Drache")') && ev('S.library.map(c => c.n).join()') === 'Sumpf', `Jalira: Bär zerstört, Drache ins Spiel (${ev('S.bf.map(c => c.n).join()')})`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
