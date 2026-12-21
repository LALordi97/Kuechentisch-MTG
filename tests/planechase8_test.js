// KI verbessern (21.12.2026, Paket D): Glen Elendra, Jalira's Showroom, Glimmervoid Basin, Raiders' Allegiance, Gardens of Tranquil Repose, City of the Daleks, Dalek Intensive Care für die KI (planeBotFx)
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
  const pcSet = () => ev('PC.quiet = true; S.pc = {on:true, deck:[], cur:planeCard({n:"Test", o:"", type:"Plane — Test"}), rollKey:null, rolls:0, walks:0}');
  const fx = (n, t) => { w.__p = ev('newCard')({...PL[n], img:null}); return W(`planeBotFx(window.__p, ${JSON.stringify(t)})`); };

  reset(); const st = mine('Wurm', 'Creature — Wurm', '', '{5}{G}', 6, 6, 6); ev(`S.bf.find(c => c.n === "Wurm").ow = {id:BOT_ID, name:"KI"}`); mine('Elfe', 'Creature — Elf', '', '{G}', 1, 1, 1);
  fx('Glen Elendra', 'gain control of target creature you own.'); check(ev('BOT.bf.some(c => c.n === "Wurm")') && !ev('S.bf.some(c => c.n === "Wurm")'), 'Glen Elendra: KI holt ihren Wurm zurück');
  reset(); mine('Drache', 'Creature — Dragon', 'Flying', '{4}{R}{R}', 6, 6, 6); ev('S.library = [newCard({n:"L1", type:"Basic Land — Forest", o:"", img:null}), newCard({n:"Elfe", type:"Creature — Elf", o:"", pw:1, tg:1, img:null}), newCard({n:"L2", type:"Basic Land — Forest", o:"", img:null})]');
  fx("Jalira's Showroom", "destroy up to one target creature. Its controller reveals cards from the top of their library until they reveal a creature card. That player puts that card onto the battlefield, then puts the rest on the bottom of their library in a random order.");
  check(ev('S.gy.some(c => c.n === "Drache")') && ev('S.bf.some(c => c.n === "Elfe")') && ev('S.library.map(c => c.n).join()') === 'L2,L1', `Jalira's Showroom: Drache zerstört, Elfe kommt (${ev('S.library.map(c => c.n).join()')})`);
  reset(); mine('Elfe', 'Creature — Elf', '', '{G}', 1, 1, 1); fx("Jalira's Showroom", "destroy up to one target creature. Its controller reveals cards from the top of their library until they reveal a creature card. That player puts that card onto the battlefield, then puts the rest on the bottom of their library in a random order.");
  check(ev('S.bf.length') === 1, "Jalira's Showroom: keine Elfe");
  reset(); mine('Drache', 'Creature — Dragon', 'Flying', '{4}{R}{R}', 6, 6, 6); fx('Glimmervoid Basin', "choose target creature. Each player except that creature's controller creates a token that's a copy of that creature.");
  check(ev('BOT.bf.some(c => c.tok && c.n === "Drache")') && ev('S.bf.length') === 1, 'Glimmervoid Basin: KI erhält eine Kopie meines Drachen');
  reset(); const pi = kr('Pirat', 2, 2, 'Creature — Human Pirate'); kr('Pirat2', 2, 2, 'Creature — Human Pirate'); ev('BOT.bf[0].c = 1'); fx("Raiders' Allegiance", 'proliferate for each Pirate you control.'); check(pi.c === 3, `Raiders' Allegiance: zweimal Wuchern (${pi.c})`);
  reset(); fx('Gardens of Tranquil Repose', 'create X 3/3 black Dalek artifact creature tokens with menace, where X is one plus the number of cards exiled with Gardens of Tranquil Repose.'); check(ev('BOT.bf.filter(c => c.tok && /Dalek/.test(c.type)).length') === 1 && W('kwHas(BOT.bf[0], "menace")'), 'Gardens of Tranquil Repose: ein Dalek mit Bedrohlichkeit');
  reset(); fx('City of the Daleks', 'for each opponent, you create a 3/3 black Dalek artifact creature token with menace that attacks that opponent this turn if able. Those tokens gain haste. Sacrifice them at the beginning of the next end step.');
  check(ev('BOT.bf.length') === 1 && W('botHaste(BOT.bf[0])') && ev('BOT.later.length') === 1, 'City of the Daleks: Dalek mit Eile, später geopfert'); W('botLaterRun()'); check(ev('BOT.bf.length') === 0, 'City of the Daleks: im Endsegment geopfert');
  reset(); kr('Dalek', 3, 3, 'Artifact Creature — Dalek'); mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 3, 3); fx('Dalek Intensive Care', "target Dalek you control deals damage equal to its power to target creature you don't control."); check(ev('S.gy.some(c => c.n === "Bär")'), 'Dalek Intensive Care: Dalek tötet meinen Bären');
  reset(); w.__t = kr('Saproling', 1, 1, 'Token Creature — Saproling'); ev('window.__t.tok = true; window.__t.cmc = 0'); fx('Dalek Intensive Care', 'exile a non-Dalek creature you control. If you do, create a 3/3 black Dalek artifact creature token with menace. It gains haste until end of turn.');
  check(ev('BOT.bf.map(c => c.n).join()').includes('Dalek') && !ev('BOT.bf.some(c => c.n === "Saproling")'), 'Dalek Intensive Care: Saproling gegen Dalek getauscht');

  // Paket E
  reset(); w.__x = kr('Bär', 2, 2); fx('The Lux Foundation Library', 'put a shadow counter on target creature.'); check(W('kwHas(window.__x, "shadow")') && !ev('canBlock(newCard({n:"Y", type:"Creature — Bear", o:"", pw:2, tg:2, img:null}), window.__x)'), 'The Lux Foundation Library: Schatten-Marke, nicht mehr blockbar');
  reset(); pcSet(); kr('Elfe', 1, 1); mine('Elfe', 'Creature — Elf', '', '{G}', 1, 1, 1); fx('Mount Keralia', 'prevent all damage that planes named Mount Keralia would deal this game to permanents you control.'); ev('window.__p.c = 2');
  W(`planeBotFx(window.__p, "Mount Keralia deals damage equal to the number of pressure counters on it to each creature and each planeswalker.")`); check(ev('S.gy.length') === 1 && ev('BOT.bf.length') === 1, 'Mount Keralia: KI geschützt, meine Elfe stirbt');
  reset(); w.__x = kr('Bär', 2, 2); fx('Velis Vel', 'target creature gains all creature types until end of turn.'); check(W('typeMatch(window.__x, "Goblin") && typeMatch(window.__x, "Elf")') && !W('typeMatch(window.__x, "Equipment")'), 'Velis Vel: alle Kreaturentypen');

  // Paket F: Agyrem
  reset(); pcSet(); w.__a = mine('Riese', 'Creature — Giant', '', '{4}{G}', 5, 5, 5); fx('Agyrem', "creatures can't attack you until a player planeswalks."); check(ev('S.pc.noAtk') === ev('BOT_ID'), 'Agyrem: KI geschützt');
  ev('TURN = {active:me.id, n:31, starter:me.id, phase:2}'); await ev('declareAttack(new Map([[window.__a.u, BOT_ID]]))'); check(!w.__a.tap && ev('BOT.life') === 20, 'Agyrem: mein Angriff auf die KI wird abgewiesen');
  ev('S.pc.deck = [{n:"Naar Isle", o:"", type:"Plane — Test"}]'); await ev('planeswalk()'); check(!ev('S.pc.noAtk'), 'Agyrem: endet mit dem Ebenenwechsel');

  // Paket F: Cliffside Market (Kontrolltausch)
  reset(); mine('Drache', 'Creature — Dragon', 'Flying', '{4}{R}{R}', 6, 6, 6); w.__t = kr('Saproling', 1, 1, 'Token Creature — Saproling'); ev('window.__t.tok = true; window.__t.cmc = 0');
  fx('Cliffside Market', 'exchange control of two target permanents that share a card type.'); await wait(20);
  check(ev('BOT.bf.some(c => c.n === "Drache")') && ev('S.bf.some(c => c.n === "Saproling")') && !ev('S.bf.some(c => c.n === "Drache")'), 'Cliffside Market: Saproling gegen meinen Drachen');
  reset(); mine('Elfe', 'Creature — Elf', '', '{G}', 1, 1, 1); kr('Bär', 2, 2); fx('Cliffside Market', 'exchange control of two target permanents that share a card type.'); check(ev('S.bf.map(c => c.n).join()') === 'Elfe', 'Cliffside Market: kein Tausch ohne klaren Gewinn');

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
