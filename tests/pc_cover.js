// Zeigt, welche Chaos-Wirkungen der Ebenen (tests/oracle_planes.json) die KI nicht versteht (planeBotFx oder botFx). Aufruf: node pc_cover.js   (KI verbessern, 20.12.2026)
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
  const reset = () => { ev('BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.ex = []; BOT.life = 20; S.bf = []; S.hand = []; S.gy = []; S.ex = []; S.life = 20; BOT.turn = 5; BOT.later = []; TURN = {active:BOT_ID, n:30, starter:BOT_ID, phase:2}; botChanged(); commit()'); };
  const lands = (k, type = 'Basic Land — Island') => { for(let i = 0; i < k; i++){ w.__l = ev('newCard')({n:'Land' + i, type, o:'', img:null}); ev('BOT.bf.push(window.__l)'); } };
  const mine = (n, type, o, mc, cmc, pw, tg) => { w.__m = ev('newCard')({n, type, o, mc, cmc, pw, tg, img:null}); ev('S.bf.push(window.__m); commit()'); return w.__m; };
  const W = e => ev(`withBot("bot", () => ${e})`);
  const P = JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_planes.json'), 'utf8'));
  let ok = 0, bad = [];
  for(const [n, type, o] of P){ for(const l0 of o.split('\n')){ const l = l0.trim().replace(/^[^—]{1,40} — /, ''), m = l.match(/^(?:When|Whenever) (chaos ensues), (.+)$/i); if(!m) continue;
    w.__c = ev('newCard')({n, type, o, img:null}); let r = false; try{ ev('BOT.bf = []; BOT.hand = []; BOT.gy = []; S.bf = []; S.gy = []; S.hand = []'); r = W(`planeBotFx(window.__c, ${JSON.stringify(m[2].trim().replace(/ ?\([^)]*\)/g, ''))})`) || W(`botFx(window.__c, ${JSON.stringify(m[2].trim().replace(/ ?\([^)]*\)/g, ''))}, {kind:"chaos", pid:"bot"}, true)`); }catch(e){ r = 'EXC ' + e.message; }
    if(r === true) ok++; else bad.push(n + ': ' + m[2].trim()); } }
  console.log('verstanden', ok, 'nicht', bad.length); bad.forEach(b => console.log(b.slice(0, 230)));
  process.exit(0);
})();
