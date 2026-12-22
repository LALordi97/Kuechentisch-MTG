// Planechase (22.12.2026, Paket 8): The Zephyr Maze (alle), Ketria, The Great Aerie (Bolster, Widerstandskraft-Kampf) für mich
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
  const drain = async () => { for(let i = 0; i < 8 && open(); i++){ if(!(await click('Weiter')) && !(await click('Ja')) && !(await click('Abbrechen')) && !(await click('Kein')) && !(await click('Nein'))) break; await wait(60); } };
  ev('PC.quiet = true');
  const LOFT = P['Selesnya Loft Gardens'];
  const start = (deck, act = 'me.id') => { w.__d = deck; ev(`S.bf = []; S.hand = []; S.gy = []; S.life = 20; S.pool = emptyPoolObj(); S.library = Array(20).fill(0).map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""})); BOT.bf = []; BOT.hand = []; TURN = {active:${act}, n:5, starter:me.id, phase:2}; pcStart(window.__d)`); };
  const clickCard = async (name) => { const el = [...d.querySelectorAll('#modalBox .card')].find(e => !name || e.textContent.includes(name)); if(el){ el.click(); await wait(40); } return !!el; };
  const rollPick = async (fn) => { ev('PC.roll = () => 0'); const pr = ev('planarRoll()'); await wait(300); await fn(); await wait(100); await drain(); const r = await pr; await wait(150); await drain(); return r; };
  const roll = async f => { ev(`PC.roll = () => ${f}`); const pr = ev('planarRoll()'); await wait(300); await drain(); const r = await pr; await wait(200); await drain(); return r; };
  ['The Zephyr Maze', 'Ketria', 'The Great Aerie'].forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  // The Zephyr Maze
  start([P['The Zephyr Maze'], P['The Fourth Sphere']]); w.__v = ev('newCard')({n:'Vogel', type:'Creature — Bird', o:'Flying', pw:1, tg:1, img:null}); w.__b = ev('newCard')({n:'Bär', type:'Creature — Bear', o:'', pw:2, tg:2, img:null}); ev('S.bf.push(window.__v, window.__b)');
  w.__k = ev('newCard')({n:'Riese', type:'Creature — Giant', o:'', pw:5, tg:5, img:null}); ev('BOT.bf.push(window.__k)');
  check(ev('power(window.__v)') === 3 && ev('power(window.__b)') === 0 && ev('withBot("bot", () => power(window.__k))') === 3, `Zephyr Maze: Vogel 3, Bär 0, Riese der KI 3 (${ev('power(window.__v)')}, ${ev('power(window.__b)')}, ${ev('withBot("bot", () => power(window.__k))')})`);
  // The Great Aerie: Bolster 3 beim Hinwechseln
  start([P['The Fourth Sphere'], P['The Great Aerie']]); w.__a = ev('newCard')({n:'Klein', type:'Creature — Elf', o:'', pw:1, tg:1, img:null}); w.__g = ev('newCard')({n:'Gross', type:'Creature — Giant', o:'', pw:4, tg:4, img:null}); ev('S.bf.push(window.__a, window.__g); commit()');
  await (async () => { const pr = ev('planeswalk()'); await wait(300); await drain(); await pr; await wait(150); await drain(); })();
  check(ev('S.pc.cur.n') === 'The Great Aerie' && ev('window.__a.c') === 3 && !ev('window.__g.c'), `Bolster 3 auf die kleinste Kreatur (${ev('window.__a.c')})`);
  // Chaos: Widerstandskraft-Kampf mit einer Kreatur der KI
  w.__k = ev('newCard')({n:'Ork', type:'Creature — Orc', o:'', pw:3, tg:3, img:null}); ev('BOT.bf.push(window.__k); botChanged(); injectBot(); commit()'); await wait(50);
  await rollPick(async () => { await clickCard('Gross'); await wait(60); await clickCard('Ork'); });
  check(!ev('BOT.bf.some(c => c.n === "Ork")') && ev('S.bf.includes(window.__g)'), `Great Aerie: Gross (4) tötet den Ork (3) und überlebt (${ev('BOT.bf.map(c => c.n).join()')})`);
  // Ketria: Schlüsselwortmarke beim Hinwechseln, Chaos: bleibende Karte suchen
  start([P['The Fourth Sphere'], P['Ketria']]); w.__e = ev('newCard')({n:'Elfe', type:'Creature — Elf', o:'', pw:1, tg:1, img:null}); ev('S.bf.push(window.__e); commit()');
  ev('S.library = [newCard({n:"L1", type:"Basic Land — Forest", o:"", img:null}), newCard({n:"Spruch", type:"Instant", o:"", img:null}), newCard({n:"Golem", type:"Artifact Creature — Golem", o:"", pw:3, tg:3, mc:"{3}", cmc:3, img:null}), newCard({n:"L2", type:"Basic Land — Forest", o:"", img:null})]');
  await (async () => { const pr = ev('planeswalk()'); await wait(300); await clickCard('Elfe'); await wait(60); await click('Trample'); await wait(60); await drain(); await pr; await wait(150); await drain(); })();
  check(ev('kwHas(window.__e, "trample")'), `Ketria: Elfe erhält eine Trample-Marke (${JSON.stringify(ev('window.__e.kwc'))})`);
  await rollPick(async () => { await click('Ins Spiel'); });
  check(ev('S.bf.some(c => c.n === "Golem")') && ev('S.ex.length') === 2 && ev('S.library.map(c => c.n).join()') === 'L2', `Ketria-Chaos: Golem ins Spiel, zwei Karten verbannt (${ev('S.ex.map(c => c.n).join()')})`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
