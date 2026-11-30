// KI verbessern (30.11.2026): Kreaturen mit Eile wirkt die KI vor dem Kampf, und sie greifen im selben Zug an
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

  const land = n => { w.__l = ev('newCard')({n, type:'Basic Land — Mountain', o:'', img:null}); ev('BOT.bf.push(window.__l)'); };
  const hand = (n, o, pw, tg, mc, cmc, kw = []) => { w.__h = ev('newCard')({n, type:'Creature — Goblin', o, pw, tg, mc, cmc, kw, img:null}); ev('BOT.hand.push(window.__h); botChanged()'); return w.__h; };

  // 1: Eile-Kreatur auf der Hand → vor dem Kampf gewirkt und greift an
  reset(); { land('Berg1'); land('Berg2'); land('Berg3'); const h = hand('Eilgoblin', 'Haste', 3, 1, '{1}{R}', 2, ['Haste']);
    ev('withBot("bot", () => heurPrecombat())'); check(ev('BOT.bf.some(c => c.n === "Eilgoblin")'), 'Eile: vor dem Kampf gewirkt');
    const r = atk(); check(r.includes('Eilgoblin'), `Eile: greift im selben Zug an (${r.join(', ')})`); }
  // 2: ohne Eile wartet die Kreatur bis nach dem Kampf
  reset(); { land('Berg1'); land('Berg2'); land('Berg3'); hand('Langsam', '', 3, 3, '{1}{R}', 2);
    ev('withBot("bot", () => heurPrecombat())'); check(!ev('BOT.bf.some(c => c.n === "Langsam")'), 'ohne Eile: nicht vor dem Kampf gewirkt'); }
  // 3: «Flying, haste» im Text zählt auch, «gains haste» nicht
  reset(); { w.__a = ev('newCard')({n:'A', type:'Creature', o:'Flying, haste', pw:2, tg:2}); w.__b = ev('newCard')({n:'B', type:'Creature', o:'When this creature enters, target creature gains haste until end of turn.', pw:2, tg:2});
    check(ev('botHaste(window.__a)') && !ev('botHaste(window.__b)'), 'Eile erkannt: «Flying, haste» ja, «gains haste» nein'); }
  // 4: eine bereits liegende Eile-Kreatur (frisch, «sick») greift an, eine ohne Eile nicht
  reset(); { const a = cr('Frisch-Eile', 3, 1, 'Haste'); a.sick = true; const b = cr('Frisch', 3, 3); b.sick = true;
    const r = atk(); check(r.includes('Frisch-Eile') && !r.includes('Frisch'), `frisch im Spiel: nur die mit Eile greift an (${r.join(', ')})`); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
