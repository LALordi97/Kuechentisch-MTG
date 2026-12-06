const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = Object.fromEntries(JSON.parse(fs.readFileSync('report31_cards.json', 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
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
  const put0 = (...c) => { S().bf.push(...c); ev('commit()'); };
  // KI zieht aus leerer Bibliothek (Effekt)
  await reset(); ev('BOT.library = [newCard({n:"Island", type:"Basic Land — Island", o:""})]; BOT.life = 20; BOT.decked = false; botChanged()');
  ev('withBot(BOT_ID, () => { botDraw(2); botChanged(); })'); await wait(50);
  check(ev('BOT.life') <= 0 && ev('BOT.decked') && /muss aus der leeren Bibliothek ziehen und verliert das Spiel/.test($('#log').textContent), `KI zieht 2 bei 1 Karte: verliert (Leben ${ev('BOT.life')})`);
  check(!ev('botAlive().includes(BOT_ID)') && !ev('turnIds().includes(BOT_ID)'), 'KI ist ausgeschieden und fällt aus der Zugfolge');
  // KI im eigenen Ziehschritt
  ev('BOT.life = 20; BOT.decked = false; BOT.library = []; BOT.turn = 3; BOT.onPlay = false; botChanged()');
  ev('TURN.active = null; applyTurn({active:BOT_ID, n:30, starter:me.id})'); await wait(1500);
  check(ev('BOT.life') <= 0 && ev('TURN.active === me.id'), `KI verliert im Ziehschritt, danach bin ich am Zug (${ev('TURN.active')})`);
  // Gegner zieht durch meinen Effekt (Anfrage draw)
  ev('BOT.life = 20; BOT.decked = false; BOT.library = []; botChanged()');
  await ev('requestOpp(BOT_ID, {kind:"draw", n:1, src:"Test"})'); await wait(30);
  check(ev('BOT.life') <= 0, 'KI zieht durch meinen Effekt aus der leeren Bibliothek: verliert');
  ev('BOT.life = 20; BOT.decked = false; BOT.library = Array(5).fill(0).map(() => newCard({n:"I", type:"Basic Land — Island", o:""})); botChanged()');
  // Mahlen allein lässt nicht verlieren
  await ev('requestOpp(BOT_ID, {kind:"mill", n:5, src:"Test"})'); await wait(30);
  check(ev('BOT.life') === 20 && !ev('BOT.library.length'), 'leere Bibliothek durch Mahlen: noch nicht verloren (erst beim Ziehen)');
  // Ich ziehe aus leerer Bibliothek
  await reset(); ev('S.life = 20; S.decked = false; S.lostAnnounced = false; commit()'); ev('draw(1)'); await wait(30);
  check(/musste aus der leeren Bibliothek ziehen und verliert das Spiel/.test($('#log').textContent) && /Spiel verloren/.test($('#toast').textContent), 'ich ziehe aus leerer Bibliothek: Spiel verloren');
  // Laboratory Maniac: gewinnt statt verliert
  ev('S.decked = false; S.lostAnnounced = false; commit()'); put0(N('Laboratory Maniac', 'Creature — Human Wizard', 'If you would draw a card while your library has no cards in it, you win the game instead.', {pw:2, tg:2}));
  ev('draw(1)'); await wait(30);
  check(!ev('S.decked') && /gewinnst das Spiel/i.test($('#toast').textContent), 'mit Laboratory Maniac: gewonnen statt verloren');
  console.log(fails ? `\n${fails} FEHLER` : "\nALLES OK"); process.exit(0);
})();
