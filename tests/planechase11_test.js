// Planechase für mich (22.12.2026, Paket 6): Academy at Tolaria West, Paliano, Panopticon, Tember City, The Hippodrome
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
  ['Academy at Tolaria West', 'Paliano', 'Panopticon', 'Tember City', 'The Hippodrome'].forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  // Academy at Tolaria West: Endsegment ohne Handkarten → 7 ziehen
  start([P['Academy at Tolaria West'], P['The Fourth Sphere']]); ev('S.hand = []'); ev('abilEvent({kind:"phase", phase:"end", mine:true})'); await wait(200); await drain();
  check(ev('S.hand.length') === 7, `Academy: ohne Handkarten 7 gezogen (${ev('S.hand.length')})`);
  ev('abilEvent({kind:"phase", phase:"end", mine:true})'); await wait(200); await drain(); check(ev('S.hand.length') === 7, 'Academy: mit Handkarten nichts');
  // Panopticon: im Ziehsegment eine Karte mehr
  start([P['Panopticon'], P['The Fourth Sphere']]); ev('S.hand = []'); ev('abilEvent({kind:"phase", phase:"draw", mine:true})'); await wait(200); await drain(); check(ev('S.hand.length') === 1, `Panopticon: eine zusätzliche Karte (${ev('S.hand.length')})`);
  // Tember City: die KI opfert ihre schwächste Nichtland-Karte
  start([P['Tember City'], P['The Fourth Sphere']]); ['Riese:6', 'Bär:2'].forEach(x => { const [n, pw] = x.split(':'); w.__k = ev('newCard')({n, type:'Creature — Beast', o:'', mc:'{2}', cmc:+pw, pw:+pw, tg:+pw, img:null}); ev('BOT.bf.push(window.__k)'); });
  w.__l = ev('newCard')({n:'Insel', type:'Basic Land — Island', o:'', img:null}); ev('BOT.bf.push(window.__l); botChanged(); injectBot(); commit()'); await wait(50);
  await roll(0); await wait(200); await drain(); check(ev('BOT.bf.map(c => c.n).sort().join()') === 'Insel,Riese', `Tember City: KI opfert den Bären (${ev('BOT.bf.map(c => c.n).join()')})`);
  // The Hippodrome: -5/-0 für alle
  start([P['The Hippodrome'], P['The Fourth Sphere']]); w.__g = ev('newCard')({n:'Riese', type:'Creature — Giant', o:'', pw:7, tg:7, img:null}); ev('S.bf.push(window.__g)'); w.__k = ev('newCard')({n:'Bär', type:'Creature — Bear', o:'', pw:2, tg:2, img:null}); ev('BOT.bf.push(window.__k)');
  check(ev('power(window.__g)') === 2 && ev('tough(window.__g)') === 7 && ev('withBot("bot", () => power(window.__k))') <= 0, `The Hippodrome: Riese 2/7, Bär der KI ${ev('withBot("bot", () => power(window.__k))')}`);
  // Paliano: ohne Monarch werde ich Monarch
  start([P['Paliano'], P['The Fourth Sphere']]); ev('S.monarch = false; botIds().forEach(id => { botOf(id).monarch = false; })'); w.__a = ev('newCard')({n:'Angreifer', type:'Creature — Bear', o:'', pw:2, tg:2, img:null}); ev('S.bf.push(window.__a)');
  ev('abilEvent({kind:"combatDamage", c:window.__a, pid:"bot", much:2, first:true})'); await wait(200); await drain();
  check(ev('S.monarch') === true, `Paliano: ich werde Monarch (${ev('S.monarch')})`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
