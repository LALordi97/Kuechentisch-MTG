// Planechase (24.12.2026): Grixis (Unearth), Naktamun (Embalm), Stormcage Containment Facility (Escape) für Kreaturenkarten in meinem Friedhof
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
  ['Grixis', 'Naktamun', 'Stormcage Containment Facility'].forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  const labels = c => { w.__c = c; return ev('abilMenuItems(window.__c, "gy").map(i => i.l).join(" | ")'); };
  const zombie = () => ev('newCard')({n:'Zombie', type:'Creature — Zombie', o:'', mc:'{1}{B}', cmc:2, pw:2, tg:2, img:null});
  const bear = () => ev('newCard')({n:'Bär', type:'Creature — Bear', o:'', mc:'{1}{G}', cmc:2, pw:2, tg:2, img:null});
  // Grixis: schwarze Kreatur hat Unearth {1}{B}, grüne nicht
  start([P['Grixis'], P['The Fourth Sphere']]); w.__z = zombie(); w.__b = bear(); ev('S.gy = [window.__z, window.__b]; commit()');
  check(/Unearth \(\{1\}\{B\}\)/.test(labels(w.__z)) && !/Unearth/.test(labels(w.__b)), `Grixis: Unearth beim Zombie, nicht beim Bären (${labels(w.__z)})`);
  ev('S.pool.B = 1; S.pool.C = 1; commit()');
  { const it = ev('abilMenuItems(window.__z, "gy")').find(i => /Unearth/.test(i.l)); it.f(); await wait(250); await click('Bezahlen') || await click('OK'); await wait(250); await drain(); await wait(100); }
  check(ev('S.bf.some(c => c.u === window.__z.u)') && ev('kwHas(S.bf.find(c => c.u === window.__z.u), "haste")'), `Grixis: Zombie mit Unearth im Spiel, mit Eile`);
  // im Zug der KI gehört die Ebene der KI: kein Unearth für mich
  start([P['Grixis'], P['The Fourth Sphere']], 'BOT_ID'); w.__z = zombie(); ev('S.gy = [window.__z]; commit()');
  check(!/Unearth/.test(labels(w.__z)), `Grixis: im Zug der KI kein Unearth für mich`);
  // Naktamun: Embalm {1}{G}
  start([P['Naktamun'], P['The Fourth Sphere']]); w.__b = bear(); ev('S.gy = [window.__b]; commit()');
  check(/Embalm \(\{1\}\{G\}\)/.test(labels(w.__b)), `Naktamun: Embalm beim Bären (${labels(w.__b)})`);
  // Stormcage: Escape bei Kreaturen, nicht bei Spontanzaubern
  start([P['Stormcage Containment Facility'], P['The Fourth Sphere']]); w.__b = bear(); w.__i = ev('newCard')({n:'Opt', type:'Instant', o:'', mc:'{U}', cmc:1, img:null}); ev('S.gy = [window.__b, window.__i]; commit()');
  check(/Escape/.test(labels(w.__b)) && !/Escape/.test(labels(w.__i)), `Stormcage: Escape beim Bären, nicht bei Opt`);
  // ohne Ebene: nichts
  start([P['The Fourth Sphere'], P['Grixis']]); w.__z = zombie(); ev('S.gy = [window.__z]; commit()');
  check(!/Unearth|Embalm|Escape/.test(labels(w.__z)), `ohne Ebene: weder Unearth noch Embalm noch Escape`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
