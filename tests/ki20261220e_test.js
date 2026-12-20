// KI verbessern (20.12.2026, Paket 8): Krang, Lotleth Giant, Pit of Offerings, Mabel, Mangara (ich greife mit zwei Kreaturen an), Bonder's Ornament, Voldaren Estate. Kartentext aus oracle_decks.json (Scryfall).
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
  const kr = (n, pw = 3, tg = 3) => { w.__k = ev('newCard')({...OD[n], img:null, pw, tg}); ev('BOT.bf.push(window.__k)'); return w.__k; };
  const lib = () => ev('BOT.library = Array(20).fill(0).map((_, i) => newCard({n:"Lib" + i, type:"Basic Land — Forest", o:"", img:null}))');
  reset(); lib(); ev('BOT.hand.push(newCard({n:"A", type:"Instant", o:"", img:null}))'); kr('Krang, Master Mind', 1, 5); W('botEtb(window.__k)'); check(ev('BOT.hand.length') === 4, `Krang: auf 4 Handkarten auffüllen (${ev('BOT.hand.length')})`);
  reset(); ev('BOT.gy.push(newCard({n:"G1", type:"Creature — Elf", o:"", img:null}), newCard({n:"G2", type:"Creature — Elf", o:"", img:null}), newCard({n:"L", type:"Basic Land — Forest", o:"", img:null}))'); kr('Lotleth Giant', 6, 1); W('botEtb(window.__k)'); check(ev('S.life') === 18, `Lotleth Giant: 2 Schaden (${ev('S.life')})`);
  reset(); ev('S.gy.push(newCard({n:"Drache", type:"Creature — Dragon", o:"", mc:"{6}", cmc:6, pw:6, tg:6, img:null}), newCard({n:"Rück", type:"Sorcery", o:"Flashback {2}", mc:"{1}", cmc:1, img:null}), newCard({n:"Wald", type:"Basic Land — Forest", o:"", img:null}))'); kr('Pit of Offerings'); W('botEtb(window.__k)');
  check(ev('S.ex.length') === 2 && ev('S.gy.map(c => c.n).join()') === 'Wald', 'Pit of Offerings: Drache und Flashback-Karte verbannt');
  reset(); const pw = mine('Jace', 'Legendary Planeswalker — Jace', '+1: Draw a card.', '{2}{U}{U}', 4); pw.c = 3; pw.cn = 'loyalty'; const cr = mine('Riese', 'Creature — Giant', '', '{4}', 4, 2, 2); cr.c = 2; kr('Mabel, Bitter Recluse', 3, 3); W('botEtb(window.__k)');
  check(ev('S.gy.some(c => c.n === "Jace")'), 'Mabel: drei Loyalitätsmarken weg, Jace stirbt');
  // Mangara: ich greife mit zwei Kreaturen an
  reset(); lib(); kr('Mangara, the Diplomat', 1, 4); const a1 = mine('A', 'Creature — Bear', '', '{1}', 1, 2, 2), a2 = mine('B', 'Creature — Bear', '', '{1}', 1, 2, 2); w.__at = [a1, a2]; ev('window.__ch = new Map(window.__at.map(c => [c.u, "bot"]))');
  ev('botOppAttacked(window.__at, window.__ch)'); check(ev('BOT.hand.length') === 1, 'Mangara: KI zieht, wenn ich mit zwei Kreaturen angreife');
  ev('window.__ch = new Map([[window.__at[0].u, "bot"]])'); ev('botOppAttacked(window.__at.slice(0, 1), window.__ch)'); check(ev('BOT.hand.length') === 1, 'mit einer Kreatur nicht');
  reset(); lands(4); lib(); kr("Bonder's Ornament"); w.__k.sick = false; W('botActExtra(0)'); check(ev('BOT.hand.length') === 1 && w.__k.tap, "Bonder's Ornament: zieht mit 4 Restmana");
  reset(); lands(3); lib(); kr("Bonder's Ornament"); W('botActExtra(0)'); check(ev('BOT.hand.length') === 0, "mit 3 Mana nicht");
  reset(); lands(4); kr('Voldaren Estate'); for(let i = 0; i < 2; i++){ w.__v = ev('newCard')({n:'Vamp' + i, type:'Creature — Vampire', o:'', mc:'{B}', cmc:1, pw:1, tg:1, img:null}); ev('BOT.bf.push(window.__v)'); }
  W('botActExtra(0)'); check(ev('BOT.bf.some(c => c.n === "Blood")') && ev('BOT.bf.filter(c => isLand(c) && c.tap).length') === 4, 'Voldaren Estate: Blood für {3} (zwei Vampire)');
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
