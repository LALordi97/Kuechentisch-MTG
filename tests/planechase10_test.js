// Planechase für mich (22.12.2026, Paket 5): Akoum, Lethe Lake, Nephalia (Mühlen bis zehn), Agyrem, Murasa, Naya, Littjara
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
  ['Akoum', 'Lethe Lake', 'Nephalia', 'Agyrem', 'Murasa', 'Naya', 'Littjara'].forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  // Mühlen mit Zahlwort
  w.__s = ev('newCard')({n:'Q', type:'Sorcery', o:'', img:null}); ev('S.library = Array(12).fill(0).map((_, i) => newCard({n:"K" + i, type:"Instant", o:"", img:null})); S.gy = []');
  ev('runSteps(parseSteps("Mill ten cards.", window.__s), window.__s, {})'); await wait(100); check(ev('S.gy.length') === 10 && ev('S.library.length') === 2, `«mill ten cards» (${ev('S.gy.length')})`);
  // Agyrem: die KI greift mich nicht an
  start([P['Agyrem'], P['The Fourth Sphere']]); await roll(0);
  check(ev('S.pc.noAtk === me.id') && ev('withBot("bot", () => botDefenders().some(x => x.id === me.id))') === false, 'Agyrem: die KI kann mich nicht angreifen');
  await (async () => { const pr = ev('planeswalk()'); await wait(200); await drain(); await pr; })(); check(ev('withBot("bot", () => botDefenders().some(x => x.id === me.id))') === true, 'nach dem Ebenenwechsel wieder angreifbar');
  // Murasa: mein Land und ein Land der KI
  start([P['Murasa'], P['The Fourth Sphere']]); w.__f = ev('newCard')({n:'Wald', type:'Basic Land — Forest', o:'', img:null}); ev('S.bf.push(window.__f); commit()');
  await rollPick(() => clickCard('Wald')); check(ev('isCreature(window.__f)') && ev('power(window.__f)') === 4 && /Land/.test(ev('window.__f.type')), `Murasa: mein Wald wird eine 4/4-Kreatur (${ev('window.__f.type')} ${ev('isCreature(window.__f)')} ${ev('power(window.__f)')} ${ev('isLand(window.__f)')})`);
  start([P['Murasa'], P['The Fourth Sphere']]); w.__i = ev('newCard')({n:'Insel', type:'Basic Land — Island', o:'', img:null}); ev('BOT.bf.push(window.__i); botChanged(); injectBot(); commit()'); await wait(50);
  await rollPick(() => clickCard('Insel')); check(ev('BOT.bf[0] && isCreature(BOT.bf[0]) && BOT.bf[0].pw === 4'), `Murasa: Insel der KI wird eine 4/4-Kreatur (${ev('BOT.bf[0] && BOT.bf[0].type')})`);
  // Naya: +1/+1 je Land
  start([P['Naya'], P['The Fourth Sphere']]); for(let i = 0; i < 3; i++){ w.__l = ev('newCard')({n:'Wald' + i, type:'Basic Land — Forest', o:'', img:null}); ev('S.bf.push(window.__l)'); }
  w.__g = ev('newCard')({n:'Elfe', type:'Creature — Elf', o:'', mc:'{G}', cmc:1, pw:1, tg:1, img:null}); ev('S.bf.push(window.__g); commit()');
  await rollPick(() => clickCard('Elfe')); check(ev('power(window.__g)') === 4 && ev('tough(window.__g)') === 4, `Naya: Elfe +3/+3 (${ev('power(window.__g)')}/${ev('tough(window.__g)')})`);
  // Littjara: Kreaturentyp wählen, +1/+1-Marke auf jede eigene Kreatur dieses Typs
  start([P['Littjara'], P['The Fourth Sphere']]); w.__e1 = ev('newCard')({n:'Elfe1', type:'Creature — Elf', o:'', pw:1, tg:1, img:null}); w.__e2 = ev('newCard')({n:'Elfe2', type:'Creature — Elf Druid', o:'', pw:1, tg:1, img:null}); w.__b = ev('newCard')({n:'Bär', type:'Creature — Bear', o:'', pw:2, tg:2, img:null}); ev('S.bf.push(window.__e1, window.__e2, window.__b); commit()');
  await rollPick(async () => { await click('Elf'); }); check(ev('window.__e1.c') === 1 && ev('window.__e2.c') === 1 && !ev('window.__b.c'), `Littjara: Elfen erhalten je eine Marke, der Bär nicht (${ev('window.__e1.c')}, ${ev('window.__e2.c')}, ${ev('window.__b.c')})`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
