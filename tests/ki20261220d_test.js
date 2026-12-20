// KI verbessern (20.12.2026, Paket 6): Scapeshift der KI – getappte Länder gegen Länder mit Eintritts-Auslösern tauschen, wenn Landfall-Karten im Spiel sind. Kartentext aus oracle_decks.json (Scryfall).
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
  const land = (n, tap) => { w.__l = ev('newCard')({...(OD[n] || {n, type:'Basic Land — Forest', o:''}), img:null}); w.__l.tap = !!tap; ev('BOT.bf.push(window.__l)'); return w.__l; };
  const libL = ns => { w.__ns = ns; ev('BOT.library = window.__ns.map(n => newCard({...(window.__OD[n] || {n, type:"Basic Land — Forest", o:""}), img:null}))'); };
  w.__OD = OD;
  // mit Omnath (Landfall): Scapeshift tauscht 4 Wälder gegen Länder, Omnath macht je ein 5/5
  reset(); for(let i = 0; i < 5; i++) land('Forest'); w.__o = ev('newCard')({...OD['Omnath, Locus of Rage'], img:null, pw:5, tg:5}); ev('BOT.bf.push(window.__o)');
  libL(['Simic Growth Chamber', 'Forest', 'Forest', 'Forest', 'Forest', 'Island']); realHand('Scapeshift'); ev('BOT.hand.push(newCard({n:"Teuer", type:"Creature — Giant", o:"", mc:"{9}{G}", cmc:10, pw:9, tg:9, img:null}))'); W('botScan()'); ev('BOT.bf = BOT.bf.filter(c => !c.tok)');
  W('botScapeshift(0)'); await wait(50);
  check(ev('BOT.gy.some(c => c.n === "Scapeshift")'), 'Scapeshift gewirkt');
  check(ev('BOT.bf.filter(c => c.tok && /Elemental/.test(c.type)).length') === 4, `Omnath: ${ev('BOT.bf.filter(c => c.tok && /Elemental/.test(c.type)).length')} Elementare`);
  check(ev('BOT.bf.some(c => c.n === "Simic Growth Chamber")') || ev('BOT.hand.some(c => isLand(c))'), 'Simic Growth Chamber geholt (und ein Land zurück auf die Hand)');
  // ohne Landfall und ohne Eintritts-Länder: kein Scapeshift
  reset(); for(let i = 0; i < 5; i++) land('Forest'); libL(['Forest', 'Forest', 'Forest', 'Forest']); realHand('Scapeshift'); W('botScapeshift(0)');
  check(ev('BOT.hand.some(c => c.n === "Scapeshift")'), 'ohne Nutzen bleibt Scapeshift auf der Hand');
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
