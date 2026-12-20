// KI verbessern (20.12.2026, Paket 9): Crackle with Power (X-Brand, ein Ziel), Quartzwood Crasher. Kartentext aus oracle_decks.json (Scryfall).
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const OD = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_decks.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  const reset = () => { ev('BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.ex = []; BOT.life = 20; S.bf = []; S.hand = []; S.gy = []; S.ex = []; S.life = 20; BOT.turn = 5; BOT.later = []; TURN = {active:BOT_ID, n:30, starter:BOT_ID, phase:2}; botChanged(); commit()'); };
  const lands = (k, type = 'Basic Land — Island') => { for(let i = 0; i < k; i++){ w.__l = ev('newCard')({n:'Land' + i, type, o:'', img:null}); ev('BOT.bf.push(window.__l)'); } };
  const mine = (n, type, o, mc, cmc, pw, tg) => { w.__m = ev('newCard')({n, type, o, mc, cmc, pw, tg, img:null}); ev('S.bf.push(window.__m); commit()'); return w.__m; };
  const W = e => ev(`withBot("bot", () => ${e})`);
  const realHand = n => { w.__h = ev('newCard')({...OD[n], img:null}); ev('BOT.hand.push(window.__h); botChanged()'); return w.__h; };
  const castIt = c => { w.__c = c; const plan = W('castPlan(window.__c)'); w.__p = plan; if(!plan) return false; W('castFromHand(window.__c, window.__p)'); W('heurResolve(window.__c)'); return true; };
  const B = n => ev(`BOT.bf.find(c => c.n === ${JSON.stringify(n)})`);
  const mts = k => { for(let i = 0; i < k; i++){ w.__l = ev('newCard')({n:'Berg' + i, type:'Basic Land — Mountain', o:'', img:null}); ev('BOT.bf.push(window.__l)'); } };
  // tödlich: 8 Gebirge → X = 2 → 10 Schaden
  reset(); mts(8); ev('S.life = 10'); const cr = realHand('Crackle with Power'); w.__c = cr;
  check(W('xo(window.__c)') === 'Crackle with Power deals 10 damage to any target.', `xo: ${W('xo(window.__c)')}`);
  W('botLethalBurn()'); await wait(30); check(ev('S.life') <= 0, `tödlicher Brand mit X = 2 (${ev('S.life')})`);
  // nicht tödlich: X = 1 gegen meinen grossen Drachen
  reset(); mts(5); mine('Drache', 'Creature — Dragon', 'Flying', '{4}{R}{R}', 6, 5, 5); realHand('Crackle with Power'); W('heurPrecombat()'); await wait(30);
  check(ev('S.gy.some(c => c.n === "Drache")'), 'X = 1: 5 Schaden töten meinen Drachen');
  reset(); w.__q = ev('newCard')({...OD['Quartzwood Crasher'], img:null, pw:6, tg:6}); ev('BOT.bf.push(window.__q)'); w.__t = ev('newCard')({n:'Trampler', type:'Creature — Beast', o:'Trample', kw:['Trample'], mc:'{3}', cmc:3, pw:4, tg:4, img:null}); ev('BOT.bf.push(window.__t)');
  W(`botTrig("dmg", {c:window.__q, much:6, victim:me.id, pid:me.id, first:true, atk:[window.__q, window.__t]})`); W(`botTrig("dmg", {c:window.__t, much:4, victim:me.id, pid:me.id, first:false, atk:[window.__q, window.__t]})`); await wait(50);
  check(ev('BOT.bf.filter(c => c.tok && c.pw === 10).length') === 1, `Quartzwood Crasher: ein 10/10-Dinosaurier (${ev('BOT.bf.filter(c => c.tok).map(c => c.pw).join()')})`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
