// Planechase (23.12.2026, Zweig nacht/2026-12-23): Raven's Run – Wither für alle Kreaturen (Kampf), Chaos 1/2/3 -1/-1-Marken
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
  w.__p = P["Raven's Run"]; check(ev('planeAuto(window.__p)'), "Raven's Run gilt als automatisch");
  // Wither: mein 2/2 geblockt von einer 0/4-Wand der KI → zwei -1/-1-Marken
  start([P["Raven's Run"], P['The Fourth Sphere']]);
  w.__a = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__a)'); w.__b = card('Wand', 'Creature — Wall', '', 0, 4); ev('BOT.bf = [window.__b]; botChanged(); commit()');
  check(ev('kwHas(window.__a, "wither")'), 'Raven\'s Run: Bär hat Wither');
  ev('resolveCombat([window.__a], new Map([[window.__a.u, window.__b]]), false)'); await wait(150); await drain();
  const b = ev('BOT.bf').find(c => c.n === 'Wand'); check(!!b && ev('tough')(b) === 2 && b.c === -2, `Wither: Wand 0/4 → 0/2 mit zwei -1/-1-Marken (${b && ev('tough')(b)}, ${b && b.c})`);
  // ohne Raven's Run: normaler Schaden, keine Marken
  start([P['The Fourth Sphere'], P["Raven's Run"]]);
  w.__a = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__a)'); w.__b = card('Wand', 'Creature — Wall', '', 0, 4); ev('BOT.bf = [window.__b]; botChanged(); commit()');
  ev('resolveCombat([window.__a], new Map([[window.__a.u, window.__b]]), false)'); await wait(150); await drain();
  check(!ev('window.__b.c'), `ohne Raven's Run: keine Marken (${ev('window.__b.c')})`);
  // Chaos: 1, 2, 3 -1/-1-Marken auf drei Kreaturen
  start([P["Raven's Run"], P['The Fourth Sphere']]);
  w.__x = card('Eins', 'Creature — Elf', '', 3, 3); w.__y = card('Zwei', 'Creature — Elf', '', 3, 3); ev('S.bf.push(window.__x, window.__y)'); w.__z = card('Drei', 'Creature — Orc', '', 3, 3); ev('BOT.bf = [window.__z]; botChanged(); injectBot(); commit()'); await wait(50);
  await rollPick(async () => { await clickCard('Eins'); await wait(80); await clickCard('Zwei'); await wait(80); await clickCard('Drei'); });
  check(ev('tough(window.__x)') === 2 && ev('tough(window.__y)') === 1 && !ev('BOT.bf.some(c => c.n === "Drei")'), `Raven's Run Chaos: Eins 2, Zwei 1, Drei der KI stirbt (${ev('tough(window.__x)')}, ${ev('tough(window.__y)')}, ${ev('BOT.bf.map(c => c.n).join()')})`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
