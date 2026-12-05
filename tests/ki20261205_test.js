// KI verbessern (05.12.2026): Fahrzeuge bemannen (botCrew, crewN, crewedNow)
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  const reset = () => { ev('BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.life = 20; S.bf = []; S.hand = []; S.life = 20; botChanged(); commit()'); };
  const own = (n, pw, tg, x = {}) => { w.__b = ev('newCard')({n, type:'Creature — Bear', o:'', pw, tg, cmc:2, img:null, ...x}); ev('BOT.bf.push(window.__b); botChanged()'); return w.__b; };
  const veh = (n, pw, tg, crew) => { w.__b = ev('newCard')({n, type:'Artifact — Vehicle', o:`Crew ${crew} (Tap any number of creatures you control with total power ${crew} or more: This Vehicle becomes an artifact creature until end of turn.)`, pw, tg, cmc:2, img:null}); ev('BOT.bf.push(window.__b); botChanged()'); return w.__b; };
  const crew = () => ev('withBot("bot", () => botCrew())');
  const isC = c => ev('isCreature')(c);

  // 1: Kreatur mit Einsatzverzögerung bemannt das Fahrzeug
  reset(); { const v = veh('Kopter', 3, 3, 1), k = own('Neu', 1, 1); k.sick = true; crew(); check(isC(v) && k.tap, `kranke Kreatur bemannt den Kopter (${isC(v)}, ${k.tap})`); }
  // 2: schwächere angriffsbereite Kreatur bemannt ein stärkeres Fahrzeug
  reset(); { const v = veh('Panzer', 5, 5, 2), k = own('Bär', 2, 2); crew(); check(isC(v) && k.tap, 'Bär (2) bemannt den Panzer (5)'); }
  // 3: stärkere Kreatur bemannt kein schwächeres Fahrzeug
  reset(); { const v = veh('Kopter', 3, 3, 1), k = own('Riese', 4, 4); crew(); check(!isC(v) && !k.tap, 'Riese (4) bleibt Angreifer, Kopter (3) bleibt unbemannt'); }
  // 4: zu wenig Stärke → kein Bemannen
  reset(); { const v = veh('Panzer', 6, 6, 3), k = own('Wicht', 1, 1); k.sick = true; crew(); check(!isC(v) && !k.tap, 'zu wenig Stärke: nichts passiert'); }
  // 5: Fahrzeug, das erst diesen Zug kam, wird nicht bemannt
  reset(); { const v = veh('Kopter', 3, 3, 1), k = own('Neu', 1, 1); v.sick = true; k.sick = true; crew(); check(!isC(v) && !k.tap, 'neues Fahrzeug: nicht bemannt'); }
  // 6: bemanntes Fahrzeug gilt beim Angriff als Kreatur
  reset(); { const v = veh('Kopter', 3, 3, 1), k = own('Neu', 1, 1); k.sick = true; crew(); const atk = ev('withBot("bot", () => botChooseAttackers().map(c => c.n))'); check(atk.includes('Kopter'), `bemannter Kopter greift an (${atk})`); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
