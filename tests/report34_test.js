const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = Object.fromEntries(JSON.parse(fs.readFileSync('report34_cards.json', 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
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
  const settle = async (pref = /^(Ja|Weiter|OK|Erste)/) => { for(let i = 0; i < 30; i++){ await wait(50); if(!open()){ if(!ev('QDEPTH')) return; continue; } const b = [...d.querySelectorAll('#modalBox button')].find(b => pref.test(b.textContent.trim())); if(!b) return; b.click(); } };
  const put = (...cs) => { S().bf.push(...cs); ev('commit()'); };
  // Tinybones Joins Up: ich und die KI werfen ab
  ev(`BOT.hand = [newCard({n:"K1", type:"Instant", o:""}), newCard({n:"K2", type:"Instant", o:""})]; BOT.library = Array(10).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""})); BOT.life = 20; botChanged()`);
  S().hand.push(N('Meine', 'Instant', '')); ev('commit()');
  await cast(C('Tinybones Joins Up', opt)); await wait(200);
  check(open() && /welche Spieler/.test(title()), 'Tinybones: Spielerauswahl: ' + title());
  await click('Du'); await click('Weiter'); await wait(200); await settle();
  check(ev('BOT.hand.length') === 1 && S().hand.length === 0, `Tinybones: beide werfen ab (KI ${ev('BOT.hand.length')}, ich ${S().hand.length})`);
  // legendäre Kreatur: mahlen + 1 Leben
  lib(N('Oben', 'Instant', ''), N('Zwei', 'Instant', '')); const l0 = S().life;
  await cast(N('Legende', 'Legendary Creature — Human', '', {mc:'', pw:2, tg:2})); await wait(200);
  check(open() && /mahlen/.test(title()), 'Tinybones: Mahl-Auswahl bei legendärer Kreatur: ' + title());
  await click('Weiter'); await wait(250); await settle();
  check(ev('BOT.gy.length') === 2 && ev('BOT.life') === 19, `KI mahlt 1 und verliert 1 Leben (Friedhof ${ev('BOT.gy.length')}, Leben ${ev('BOT.life')})`);
  check(S().life === l0 && S().library.length === 2, 'ich (nicht gewählt) bleibe unverändert');
  await reset();
  // Reyhan: Kreatur mit 2 Marken stirbt → 2 Marken auf eine andere
  const rey = C('Reyhan, Last of the Abzan', {pw:0, tg:0}); rey.c = 3; const a = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); a.c = 2; const b = N('Wolf', 'Creature — Wolf', '', {pw:2, tg:2}); put(rey, a, b);
  ev('moveCard')(a.u, 'gy'); await wait(250);
  check(open(), 'Reyhan: Auslöser beim Sterben mit Marken: ' + title());
  await settle(/^(Ja)/); await wait(150); await clickCard('Wolf'); await wait(200); await settle();
  check((b.c || 0) === 2, 'Reyhan: Wolf bekommt 2 Marken (' + (b.c || 0) + ')');
  // ohne Marken: nichts
  const c0 = N('Maus', 'Creature — Mouse', '', {pw:1, tg:1}); put(c0); ev('moveCard')(c0.u, 'gy'); await wait(250);
  check(!open(), 'Reyhan: Kreatur ohne Marken löst nicht aus');
  // Kommandozone
  const cm = N('Kommandant', 'Legendary Creature — Elf', '', {pw:2, tg:2, cmdr:true}); cm.c = 1; put(cm); ev('moveCard')(cm.u, 'cz'); await wait(250);
  check(open(), 'Reyhan: auch in die Kommandozone: ' + title()); await settle(/^(Ja)/); await wait(150); await clickCard('Wolf'); await wait(200); await settle();
  check((b.c || 0) === 3, 'Wolf hat jetzt 3 Marken (' + (b.c || 0) + ')');
  console.log(fails ? `${fails} FEHLER` : 'ALLE OK'); process.exit(fails ? 1 : 0);
})();
