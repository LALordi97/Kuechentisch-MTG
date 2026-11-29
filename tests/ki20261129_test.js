// KI verbessern (29.11.2026): im klaren Vorteil nimmt die KI Abtausche im Angriff an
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
  const cr = (n, pw, tg, o = '') => { w.__c = ev('newCard')({n, type:'Creature — Test', o, pw, tg, img:null}); w.__c.sick = false; ev('BOT.bf.push(window.__c)'); return w.__c; };
  const mine = (n, o, pw, tg) => { w.__m = ev('newCard')({n, type:'Creature — Test', o, pw, tg, img:null}); ev('S.bf.push(window.__m); commit()'); return w.__m; };
  const reset = () => { ev('BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.life = 20; S.bf = []; S.life = 20; botChanged(); commit()'); };
  const atk = () => ev('withBot("bot", () => botChooseAttackers().map(c => c.n))');

  // 1: KI 4× 2/2 gegen meinen 2/2, gleiche Leben → greift an (Abtausch ok)
  reset(); { cr('A', 2, 2); cr('B', 2, 2); cr('C', 2, 2); cr('D', 2, 2); mine('X', '', 2, 2);
    const r = atk(); check(r.length >= 3, `im Vorteil: Abtausch angenommen (${r.join(', ')})`); }
  // 2: KI 2× 2/2 gegen meine 2× 2/2 → bleibt zu Hause
  reset(); { cr('A', 2, 2); cr('B', 2, 2); mine('X', '', 2, 2); mine('Y', '', 2, 2);
    const r = atk(); check(r.length === 0, `kein Vorteil: kein Abtausch (${r.join(', ')})`); }
  // 3: im Vorteil, aber mein Blocker tötet ohne zu sterben → kein Angriff mit dem Kleinen
  reset(); { cr('A', 2, 2); cr('B', 2, 2); cr('C', 2, 2); cr('D', 2, 2); mine('Mauer', '', 3, 4);
    const r = atk(); check(r.length === 0, `schlechter Block möglich: bleibt zu Hause (${r.join(', ')})`); }
  // 4: im Vorteil bei der Anzahl, aber weniger Leben → kein Abtausch
  reset(); { cr('A', 2, 2); cr('B', 2, 2); cr('C', 2, 2); cr('D', 2, 2); mine('X', '', 2, 2); ev('BOT.life = 10; S.life = 20');
    const r = atk(); check(r.length === 0, `weniger Leben: kein Abtausch (${r.join(', ')})`); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
