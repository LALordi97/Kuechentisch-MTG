const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = Object.fromEntries(JSON.parse(fs.readFileSync('report36_cards.json', 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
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
  await cast(C('Bonus Round', opt)); await settle();
  check(ev('bonusRoundOn()'), 'Bonus Round aktiv');
  const l0 = S().life; await cast(N('Heilung', 'Sorcery', 'You gain 3 life.', {mc:''})); await wait(200); await settle();
  check(S().life === l0 + 6, 'meine Hexerei wird kopiert (+' + (S().life - l0) + ' Leben)');
  // KI wirkt einen Spontanzauber: wird auch kopiert
  ev(`BOT.life = 20; BOT.hand = [newCard({n:"Heal", type:"Instant", o:"You gain 4 life.", mc:"", cmc:0})]; botChanged()`);
  ev('withBot("bot", () => botCastHeur(BOT.hand[0], "Test"))'); await wait(200);
  check(ev('BOT.life') === 28, 'KI-Spontanzauber wird kopiert (Leben ' + ev('BOT.life') + ')');
  // nächster Zug: vorbei
  ev('TURN.n += 1'); check(!ev('bonusRoundOn()'), 'im nächsten Zug nicht mehr aktiv');
  const l1 = S().life; await cast(N('Heilung', 'Sorcery', 'You gain 3 life.', {mc:''})); await wait(200); await settle();
  check(S().life === l1 + 3, 'danach keine Kopie mehr');
  console.log(fails ? `${fails} FEHLER` : 'ALLE OK'); process.exit(fails ? 1 : 0);
})();
