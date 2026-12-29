const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const ANIMAR = {n:'Animar, Soul of Elements', type:'Legendary Creature — Elemental', mc:'{U}{R}{G}', cmc:3, p:1, t:1, kw:['Protection from white', 'Protection from black'],
  o:'Protection from white and from black\nWhenever you cast a creature spell, put a +1/+1 counter on Animar.\nCreature spells you cast cost {1} less to cast for each +1/+1 counter on Animar.'};
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()'); ev('LOOK.autoPay = false');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  const S = () => ev('S');
  ev('S.bf = []; S.hand = []; TURN = {active:me.id, n:20, starter:me.id, phase:2}; commit()');
  w.__a = ev('newCard')({...ANIMAR, img:null}); w.__a.c = 3; S().bf.push(w.__a); ev('commit()');
  const crt = ev('newCard')({n:'Big', type:'Creature — Beast', mc:'{5}{G}', cmc:6, img:null, o:''});
  const ins = ev('newCard')({n:'Opt', type:'Instant', mc:'{3}{U}', cmc:4, img:null, o:''});
  w.__x = crt; w.__y = ins;
  check(ev('costMods(window.__x).less') === 3, 'Kreaturenzauber: 3 Marken → −3 (' + ev('costMods(window.__x).why.join()') + ')');
  check(ev('costMods(window.__y).less') === 0, 'Spontanzauber: keine Verbilligung');
  w.__a.c = 0; check(ev('costMods(window.__x).less') === 0, 'ohne Marken keine Verbilligung');
  // Auslöser: Kreatur wirken → +1/+1-Marke
  w.__a.c = 1; ev('commit()'); const b2 = ev('newCard')({n:'Bear', type:'Creature — Bear', mc:'', cmc:2, img:null, o:''}); S().hand.push(b2); ev('commit()'); ev('playAuto')(b2.u); await wait(300);
  for(let i = 0; i < 6 && !$('#modal').hidden; i++){ const b = [...d.querySelectorAll('#modalBox button')].find(b => /^(Ja|OK|Weiter)/.test(b.textContent.trim())); if(!b) break; b.click(); await wait(80); }
  check(w.__a.c === 2 && S().bf.some(c => c.n === 'Bear'), 'Kreatur gewirkt: Animar bekommt eine Marke (' + w.__a.c + ')');
  // KI
  ev('BOT.bf = [newCard(' + JSON.stringify({...ANIMAR, img:null}) + ')]; BOT.bf[0].c = 2; botChanged()');
  check(ev('withBot("bot", () => botBoardLess(window.__x))') === 2, 'KI: Animar mit 2 Marken → −2');
  check(ev('withBot("bot", () => botBoardLess(window.__y))') === 0, 'KI: Spontanzauber nicht verbilligt');
  console.log(fails ? `${fails} FEHLER` : 'ALLE OK'); process.exit(fails ? 1 : 0);
})();
