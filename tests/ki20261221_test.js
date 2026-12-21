// KI verbessern (21.12.2026, Paket B): Ancient Copper/Gold/Silver Dragon der KI – W20 bei Kampfschaden an einen Spieler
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
  const PL = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_planes.json'), 'utf8')).map(([n, type, o]) => [n, {n, type, o}]));
  const chaos = n => { w.__p = ev('newCard')({...PL[n], img:null}); const t = PL[n].o.split('\n').map(l => l.trim().replace(/^[^—]{1,40} — /, '')).find(l => /^Whenever chaos ensues, /i.test(l)).replace(/^Whenever chaos ensues, /i, '').replace(/ ?\([^)]*\)/g, ''); return W(`planeBotFx(window.__p, ${JSON.stringify(t)})`); };
  const kr = (n, pw, tg, type = 'Creature — Bear', o = '') => { w.__k = ev('newCard')({n, type, o, mc:'{2}', cmc:2, pw, tg, img:null}); ev('BOT.bf.push(window.__k)'); return w.__k; };

  reset(); mine('Riese', 'Creature — Giant', '', '{4}{G}', 5, 5, 5); mine('Elfe', 'Creature — Elf', '{T}: Add {G}.', '{G}', 1, 1, 1);
  const dragon = n => { w.__k = ev('newCard')({...OD[n], pw:6, tg:5, img:null}); ev('BOT.bf.push(window.__k)'); return w.__k; };
  ev('BOT_D20 = () => 7');
  reset(); const cu = dragon('Ancient Copper Dragon'); W('botTrig("dmg", {c:window.__k, much:6, victim:me.id, pid:me.id, first:true, atk:[window.__k]})');
  check(ev('BOT.bf.filter(c => /Treasure/.test(c.n)).length') === 7, `Ancient Copper Dragon: 7 Schätze (${ev('BOT.bf.filter(c => /Treasure/.test(c.n)).length')})`);
  if(OD['Ancient Gold Dragon']){ reset(); dragon('Ancient Gold Dragon'); W('botTrig("dmg", {c:window.__k, much:7, victim:me.id, pid:me.id, first:true, atk:[window.__k]})');
    const f = ev('BOT.bf.filter(c => c.tok && /Faerie/.test(c.type || c.n))'); check(f.length === 7 && W(`kwHas(BOT.bf.find(c => c.tok && /Faerie/.test(c.type || c.n)), "flying")`), `Ancient Gold Dragon: 7 fliegende Faerie Dragons (${f.length})`); }
  if(OD['Ancient Silver Dragon']){ reset(); ev('BOT.library = Array(5).fill(0).map((_, i) => newCard({n:"Lib" + i, type:"Instant", o:"", img:null}))'); dragon('Ancient Silver Dragon'); W('botTrig("dmg", {c:window.__k, much:8, victim:me.id, pid:me.id, first:true, atk:[window.__k]})');
    check(ev('BOT.hand.length') === 5 && ev('BOT.noMax') === true, `Ancient Silver Dragon: zieht so viele wie möglich (${ev('BOT.hand.length')}), kein Handkartenlimit`); }
  reset(); dragon('Ancient Copper Dragon'); w.__o = ev('newCard')({n:'Bär', type:'Creature — Bear', o:'', pw:2, tg:2, img:null}); ev('BOT.bf.push(window.__o)'); W('botTrig("dmg", {c:window.__o, much:2, victim:me.id, pid:me.id, first:true, atk:[window.__o]})');
  check(ev('BOT.bf.filter(c => /Treasure/.test(c.n)).length') === 0, 'Ancient Copper Dragon: nur bei eigenem Kampfschaden');
  ev('BOT_D20 = null');
  // Discover der KI
  reset(); ev('BOT.library = [newCard({n:"L1", type:"Basic Land — Forest", o:"", img:null}), newCard({n:"Riese", type:"Creature — Giant", o:"", pw:5, tg:5, mc:"{4}{G}", cmc:5, img:null}), newCard({n:"Bär", type:"Creature — Bear", o:"", pw:2, tg:2, mc:"{1}{G}", cmc:2, img:null}), newCard({n:"L2", type:"Basic Land — Forest", o:"", img:null})]');
  w.__s = ev('newCard')({n:'Quelle', type:'Creature — Dinosaur', o:'When this creature enters, discover 3.', img:null}); check(W('botFx(window.__s, "discover 3", {kind:"enter", pid:BOT_ID})') && ev('BOT.bf.some(c => c.n === "Bär")') && ev('BOT.library.length') === 3, 'Discover 3: Bär gratis ins Spiel, Rest unter die Bibliothek');
  reset(); ev('BOT.library = [newCard({n:"Blitz", type:"Instant", o:"Lightning Bolt deals 3 damage to any target.", mc:"{R}", cmc:1, img:null})]'); W('botFx(window.__s, "discover 3", {kind:"enter", pid:BOT_ID})'); check(ev('BOT.hand.some(c => c.n === "Blitz")'), 'Discover 3: Spontanzauber auf die Hand');

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
