const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = Object.fromEntries(JSON.parse(fs.readFileSync('report35_cards.json', 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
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
  const cast = async c => { S().hand.push(c); ev('commit()'); ev('castSpell')(c.u); await wait(80); };
  const opt = {mc:''};
  // Demonic Consultation
  const ds = C('Destiny Spinner', {pw:2, tg:3}); const land = N('Forest', 'Basic Land — Forest', '{T}: Add {G}.'); S().bf.push(ds, land, N('Ench A', 'Enchantment', ''), N('Ench B', 'Enchantment', '')); ev('commit()');
  w.__ab = ds; ev('queued(() => activateAbility(window.__ab, parseAbilities(window.__ab).filter(a => a.kind === "act")[0]))'); await wait(200);
  for(let i = 0; i < 6 && open(); i++){ if(!(await clickCard('Forest'))) { const b = [...d.querySelectorAll('#modalBox button')].find(b => /^(Ja|Weiter|OK)/.test(b.textContent.trim())); if(!b) break; b.click(); } await wait(100); }
  await wait(150); w.__l = land;
  check(/Creature/.test(land.type) && /Land/.test(land.type) && /Elemental/.test(land.type), 'Wald ist eine Elemental-Kreatur und bleibt ein Land: ' + land.type);
  check(ev('power(window.__l)') === 3 && ev('tough(window.__l)') === 3, 'X = 3 Verzauberungen (Spinner + 2): ' + ev('power(window.__l)') + '/' + ev('tough(window.__l)'));
  check(ev('kwHas(window.__l, "trample") && kwHas(window.__l, "haste")'), 'Trample und Haste');
  console.log(fails ? `${fails} FEHLER` : 'ALLE OK'); process.exit(fails ? 1 : 0);
})();
