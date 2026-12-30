const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = Object.fromEntries(JSON.parse(fs.readFileSync('report37_cards.json', 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
const C = (n, x = {}) => ev('newCard')({...T[n], img:null, ...x});
const N = (n, type, o = '', x = {}) => ev('newCard')({n, type, o, img:null, ...x});
const title = () => ($('#modalBox h2') || {}).textContent || '';
const open = () => !$('#modal').hidden;
const click = async t => { const b = [...d.querySelectorAll('#modalBox button')].find(b => b.textContent.trim().startsWith(t)); if(b){ b.click(); await wait(40); } return !!b; };
const clickCard = async name => { const el = [...d.querySelectorAll('#modalBox .card')].find(e => !name || e.textContent.includes(name)); if(el){ el.click(); await wait(40); } return !!el; };
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()'); ev('LOOK.autoPay = false');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  const S = () => ev('S'), B = () => ev('BOT.life');
  const drain = async () => { for(let i = 0; i < 6 && open(); i++){ if(!(await click('Abbrechen')) && !(await click('Kein')) && !(await click('Nein')) && !(await click('Erledigt'))) break; await wait(40); } };
  const reset0 = () => ev('S.bf = []; S.hand = []; S.gy = []; S.ex = []; S.library = []; S.pool = emptyPoolObj(); S.lifeLock = null; S.protect = null; BOT.bf = []; botChanged(); TURN = {active:me.id, n:20, starter:me.id, phase:2}; commit()');
  const reset = async () => { await wait(80); await drain(); reset0(); await wait(20); };
  const lib = (...c) => { S().library.push(...c); ev('commit()'); };
  const btns = () => [...d.querySelectorAll('#modalBox button')].map(b => b.textContent.trim());
  const M = n => ev('cardMenu')(n.c, n.z);
  const cast = async c => { S().hand.push(c); ev('commit()'); ev("playAuto")(c.u); await wait(80); };
  const opt = {mc:''};
  // Demonic Consultation
  const settle = async () => { for(let i = 0; i < 30; i++){ await wait(50); if(!open()){ if(!ev('QDEPTH')) return; continue; } const b = [...d.querySelectorAll('#modalBox button')].find(b => /^(Ja|Weiter|OK|Erste)/.test(b.textContent.trim())); if(!b) return; b.click(); } };
  const act1 = async (c, i) => { w.__ab = c; ev(`queued(() => activateAbility(window.__ab, parseAbilities(window.__ab).filter(a => a.kind === "act")[${i}]))`); await wait(150); };
  // Root Maze
  S().bf.push(C('Root Maze')); ev('commit()');
  const fo = N('Forest', 'Basic Land — Forest', '{T}: Add {G}.'); S().hand.push(fo); ev('commit()'); ev('play')(fo.u); await wait(150);
  check(fo.tap, 'Root Maze: mein Land kommt getappt');
  await cast(N('Sol Ring', 'Artifact', '{T}: Add {C}{C}.', {mc:''})); await wait(150); check(S().bf.find(c => c.n === 'Sol Ring').tap, 'Root Maze: mein Artefakt kommt getappt');
  await cast(N('Bär', 'Creature — Bear', '', {mc:'', pw:2, tg:2})); await wait(150); check(!S().bf.find(c => c.n === 'Bär').tap, 'Kreatur nicht betroffen');
  ev(`BOT.bf = []; BOT.hand = [newCard({n:"Island", type:"Basic Land — Island", o:"{T}: Add {U}."})]; botChanged()`); ev('withBot("bot", () => botPlayLand())'); await wait(100);
  check(ev('BOT.bf.some(c => c.n === "Island" && c.tap)'), 'Root Maze: KI-Land kommt getappt');
  await reset();
  // Northampton Farm
  const farm = C('Northampton Farm'); const cr = N('Rhino', 'Creature — Rhino', '', {pw:4, tg:4}); S().bf.push(farm, cr); ev('commit()');
  await act1(farm, 0); await settle(); check(S().ex.some(c => c.n === 'Rhino' && c.exWith === farm.u), 'Farm: Rhino im Exil (mit der Farm)');
  S().ex.push(Object.assign(N('Brief', 'Sorcery', ''), {exWith:farm.u})); farm.tap = false; ev('commit()');
  await act1(farm, 1); await settle(); await wait(150);
  check(S().bf.some(c => c.n === 'Rhino') && S().hand.some(c => c.n === 'Brief') && !S().bf.includes(farm), 'Farm geopfert: Rhino zurück ins Spiel, Rest auf die Hand');
  await reset();
  // Sanctum of Eternity
  const san = C('Sanctum of Eternity'); const cm = N('Mein Kommandant', 'Legendary Creature — Elf', '', {pw:2, tg:2, cmdr:true}); S().bf.push(san, cm); ev('commit()');
  await act1(san, 0); await settle(); check(S().hand.some(c => c.n === 'Mein Kommandant'), 'Sanctum: Kommandant auf die Hand');
  console.log(fails ? `${fails} FEHLER` : 'ALLE OK'); process.exit(fails ? 1 : 0);
})();
