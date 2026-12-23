// Planechase (23.12.2026, Paket 5): Minamo (blaue Karte für jeden Spieler), Esper (Chaos) für mich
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
  ['Minamo', 'Esper'].forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  // Minamo: Chaos – ich und die KI holen je eine blaue Karte zurück
  start([P['Minamo'], P['The Fourth Sphere']]);
  ev('S.gy = [newCard({n:"Opt", type:"Instant", o:"", mc:"{U}", cmc:1}), newCard({n:"Schock", type:"Instant", o:"", mc:"{R}", cmc:1})]; BOT.gy = [newCard({n:"Counterspell", type:"Instant", o:"", mc:"{U}{U}", cmc:2}), newCard({n:"Bolt", type:"Instant", o:"", mc:"{R}", cmc:1})]');
  await rollPick(async () => { await clickCard('Opt'); await wait(60); await click('OK'); await click('Fertig'); });
  check(ev('S.hand.map(c => c.n).join()') === 'Opt' && ev('BOT.hand.map(c => c.n).join()') === 'Counterspell', `Minamo: Opt (ich) und Counterspell (KI) zurück (${ev('S.hand.map(c => c.n).join()')} / ${ev('BOT.hand.map(c => c.n).join()')})`);
  // Minamo: Zauber wirken – darf ziehen
  await mineEv({kind:'cast', c:card('Schock', 'Instant')});
  check(ev('S.hand.length') === 2, `Minamo: ich wirke – ziehe eine Karte (${ev('S.hand.length')})`);
  // Esper: Chaos – weisse/blaue/schwarze Kreaturen erhalten Wachsamkeit, Bedrohlichkeit, Lebensverknüpfung
  start([P['Esper'], P['The Fourth Sphere']]);
  w.__a = ev('newCard')({n:'Ritter', type:'Creature — Knight', o:'', mc:'{W}', cmc:1, pw:2, tg:2, img:null}); w.__g = ev('newCard')({n:'Ork', type:'Creature — Orc', o:'', mc:'{R}', cmc:1, pw:2, tg:2, img:null}); ev('S.bf.push(window.__a, window.__g); commit()');
  await rollPick(async () => {});
  check(ev('kwHas(window.__a, "lifelink")') && ev('kwHas(window.__a, "menace")') && !ev('kwHas(window.__g, "lifelink")'), `Esper: Ritter mit Lebensverknüpfung und Bedrohlichkeit, Ork nicht`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
