// KI verbessern (21.12.2026, Paket C): Ebenenwechsel- und Phänomen-Auslöser der KI (planeBotFx) – Aretopolis, Kilnspire District, Furnace Layer, Grove of the Dreampods, Ketria, Mount Keralia, Norn's Seedcore, Orzhova, Inys Haen, Sanctum of Serra, Planewide Disaster, The Great Aerie, The Maelstrom, The Aether Flues, Cliffside Market, Reality Shaping, Interplanar Tunnel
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
  const tr = n => { w.__p = ev('newCard')({...PL[n], img:null}); const l = PL[n].o.split('\n').map(l => l.trim().replace(/^[^—]{1,40} — /, '')).find(l => /^(?:When|Whenever) (?:you encounter|you planeswalk (?:to|away))[^,]*, /i.test(l)); const t = l.replace(/^(?:When|Whenever) [^,]+, /i, '').replace(/ ?\([^)]*\)/g, ''); return W(`planeBotFx(window.__p, ${JSON.stringify(t)})`); };
  const pcSet = names => { w.__d = names.map(n => ({n, o:PL[n].o, type:PL[n].type, phen:/^Phenomenon/.test(PL[n].type) || undefined})); ev('PC.quiet = true; S.pc = {on:true, deck:window.__d, cur:planeCard({n:"Test", o:"", type:"Plane — Test"}), rollKey:null, rolls:0, walks:0}'); };
  const libC = arr => { w.__a = arr; ev('BOT.library = window.__a.map(([n, type, pw]) => newCard({n, type, o:"", pw, tg:pw, mc:"{3}", cmc:3, img:null}))'); };

  reset(); check(tr('Aretopolis') && ev('BOT.life') === 21 && W(`planeBotFx(window.__p, "put a scroll counter on Aretopolis, then you gain life equal to the number of scroll counters on it.")`) && ev('BOT.life') === 23, `Aretopolis: Schriftrollenmarken geben 1, dann 2 Leben (${ev('BOT.life')})`);
  reset(); w.__p = ev('newCard')({...PL['Kilnspire District'], img:null}); W(`planeBotFx(window.__p, "put a charge counter on Kilnspire District, then add {R} for each charge counter on it.")`); check(W('(BOT.float || []).length') === 1, 'Kilnspire District: ein {R}');
  reset(); ev('S.hand = [newCard({n:"Wald", type:"Basic Land — Forest", o:"", img:null})]; BOT.hand = [newCard({n:"Insel", type:"Basic Land — Island", o:"", img:null})]'); tr('Furnace Layer');
  check(ev('S.life') === 17 && ev('S.hand.length') === 0 || ev('BOT.life') === 17 && ev('BOT.hand.length') === 0, `Furnace Layer: zufälliger Spieler wirft ein Land ab und verliert 3 (${ev('S.life')}/${ev('BOT.life')})`);
  reset(); libC([['L1', 'Basic Land — Forest', 0], ['Wurm', 'Creature — Wurm', 6], ['L2', 'Basic Land — Forest', 0]]); tr('Grove of the Dreampods'); check(ev('BOT.bf.some(c => c.n === "Wurm")') && ev('BOT.library.length') === 2, 'Grove of the Dreampods: Wurm ins Spiel');
  reset(); w.__x = kr('Bär', 2, 2); tr('Ketria'); check(W('kwHas(window.__x, "trample")'), 'Ketria: Trampelschaden-Marke');
  reset(); mine('Elfe', 'Creature — Elf', '', '{G}', 1, 1, 1); w.__p = ev('newCard')({...PL['Mount Keralia'], img:null}); ev('window.__p.c = 2'); W(`planeBotFx(window.__p, "Mount Keralia deals damage equal to the number of pressure counters on it to each creature and each planeswalker.")`); check(ev('S.gy.length') === 1, 'Mount Keralia: 2 Schaden durch Druckmarken');
  reset(); w.__p = ev('newCard')({n:'Testebene', type:'Plane — Test', o:'When you planeswalk to Testebene, chaos ensues.\nWhenever chaos ensues, Testebene deals 3 damage to target player or planeswalker.', img:null}); W(`planeBotFx(window.__p, "chaos ensues")`); check(ev('S.life') === 17, `«chaos ensues» als Wirkung (Norn's Seedcore, Oteclán): ${ev('S.life')}`);
  reset(); ev('S.gy = [newCard({n:"Riese", type:"Creature — Giant", o:"", pw:5, tg:5, img:null})]; BOT.gy = [newCard({n:"Wurm", type:"Creature — Wurm", o:"", pw:6, tg:6, img:null})]'); tr('Orzhova');
  check(ev('S.bf.some(c => c.n === "Riese")') && ev('BOT.bf.some(c => c.n === "Wurm")'), 'Orzhova: alle Kreaturen aus den Friedhöfen zurück');
  reset(); ev('S.gy = [newCard({n:"Wald", type:"Basic Land — Forest", o:"", img:null})]; BOT.gy = [newCard({n:"Insel", type:"Basic Land — Island", o:"", img:null})]'); w.__p = ev('newCard')({...PL['Inys Haen'], img:null}); W(`planeBotFx(window.__p, "each player returns all land cards from their graveyard to the battlefield tapped.")`);
  check(ev('S.bf.some(c => c.n === "Wald" && c.tap)') && ev('BOT.bf.some(c => c.n === "Insel" && c.tap)'), `Inys Haen: Länder getappt zurück (${ev('JSON.stringify(S.bf.map(c => [c.n, c.tap]))')} ${ev('JSON.stringify(BOT.bf.map(c => [c.n, c.tap]))')})`);
  reset(); mine('Wald', 'Basic Land — Forest', '', '', 0); mine('Ring', 'Artifact', '', '{1}', 1); mine('Riese', 'Creature — Giant', '', '{4}{G}', 5, 5, 5); kr('Bär', 2, 2); lands(1); tr('Sanctum of Serra');
  check(ev('S.bf.map(c => c.n).join()') === 'Wald' && ev('BOT.bf.length') === 1, 'Sanctum of Serra: alle nicht-Land bleibenden Karten zerstört');
  reset(); mine('Ring', 'Artifact', '', '{1}', 1); mine('Riese', 'Creature — Giant', '', '{4}{G}', 5, 5, 5); kr('Bär', 2, 2); tr('Planewide Disaster'); check(ev('S.bf.map(c => c.n).join()') === 'Ring' && ev('BOT.bf.length') === 0, 'Planewide Disaster: alle Kreaturen');
  reset(); const s1 = kr('Bär', 2, 2), s2 = kr('Elfe', 1, 1); w.__p = ev('newCard')({...PL['The Great Aerie'], img:null}); W(`planeBotFx(window.__p, "bolster 3")`); check(s2.c === 3 && !s1.c, 'Bolster 3 auf die kleinste Kreatur');
  reset(); libC([['Wurm', 'Creature — Wurm', 6]]); tr('The Maelstrom'); check(ev('BOT.bf.some(c => c.n === "Wurm")'), 'The Maelstrom: bleibende Karte ins Spiel');
  reset(); libC([['Blitz', 'Instant', 0], ['X', 'Instant', 0]]); tr('The Maelstrom'); check(ev('BOT.library[1].n') === 'Blitz', 'The Maelstrom: Spontanzauber unter die Bibliothek');
  reset(); w.__t = kr('Saproling', 1, 1, 'Token Creature — Saproling'); ev('window.__t.tok = true; window.__t.cmc = 0'); libC([['L1', 'Basic Land — Forest', 0], ['Wurm', 'Creature — Wurm', 6]]); tr('The Aether Flues');
  check(ev('BOT.bf.map(c => c.n).join()') === 'Wurm', 'The Aether Flues: Token geopfert, Wurm ins Spiel');
  reset(); kr('Drache', 6, 6); libC([['Wurm', 'Creature — Wurm', 6]]); tr('The Aether Flues'); check(ev('BOT.bf.map(c => c.n).join()') === 'Drache', 'The Aether Flues: opfert keinen Drachen');
  reset(); ev('BOT.life = 8; S.life = 30'); tr('Cliffside Market'); check(ev('BOT.life') === 30 && ev('S.life') === 8, 'Cliffside Market: tauscht Leben mit mir');
  reset(); ev('BOT.life = 25'); tr('Cliffside Market'); check(ev('BOT.life') === 25 && ev('S.life') === 20, 'Cliffside Market: kein Tausch, wenn die KI vorne liegt');
  reset(); ev('BOT.hand = [newCard({n:"Koloss", type:"Artifact Creature — Golem", o:"", pw:9, tg:9, mc:"{9}", cmc:9, img:null})]'); tr('Reality Shaping'); check(ev('BOT.bf.some(c => c.n === "Koloss")'), 'Reality Shaping: Koloss ins Spiel');
  reset(); pcSet(['Pools of Becoming', 'Naar Isle', 'Akoum', 'Prahv', 'Sea of Sand', 'Murasa', 'Edge of Malacol']); tr('Interplanar Tunnel'); check(ev('S.pc.deck.length') === 7 && ev('S.pc.deck[0].n') !== 'Edge of Malacol', `Interplanar Tunnel: eine Ebene oben (${ev('S.pc.deck[0].n')})`);

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
