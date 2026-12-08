// Nacht 08.12.2026: offene Karten aus oracle_decks.json – Text aus night20261208_cards.json (Scryfall)
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'night20261208_cards.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
const C = (n, x = {}) => { if(!T[n]) throw new Error('Karte fehlt: ' + n); return ev('newCard')({...T[n], img:null, ...x}); };
const N = (n, type, o = '', x = {}) => ev('newCard')({n, type, o, img:null, ...x});
const open = () => !$('#modal').hidden;
const click = async t => { const b = [...d.querySelectorAll('#modalBox button')].find(b => b.textContent.trim().startsWith(t)); if(b){ b.click(); await wait(40); } return !!b; };
const clickCard = async t => { const el = [...d.querySelectorAll('#modalBox .card')].find(e => e.textContent.includes(t)); if(el){ el.click(); await wait(40); } return !!el; };
const cardsShown = () => [...d.querySelectorAll('#modalBox .card')].map(e => e.textContent);
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()'); ev('LOOK.autoPay = false');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  const S = () => ev('S');
  const drain = async () => { for(let i = 0; i < 8 && open(); i++){ if(!(await click('Abbrechen')) && !(await click('Kein')) && !(await click('Nein')) && !(await click('Erledigt'))) break; await wait(40); } };
  const reset0 = () => ev('S.bf = []; S.hand = []; S.gy = []; S.ex = []; S.cz = []; S.delayed = []; S.library = Array(10).fill(0).map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""})); S.pool = emptyPoolObj(); S.attacking = []; S.life = 20; BOT.bf = []; BOT.gy = []; BOT.ex = []; BOT.life = 20; BOT.library = Array(20).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""})); botChanged(); TURN = {active:me.id, n:20, starter:me.id, phase:2}; commit()');
  const reset = async () => { await wait(80); await drain(); reset0(); ev('S.fogs = []; S.fogMeKey = null'); await wait(20); };
  const put = (...c) => { S().bf.push(...c); ev('commit()'); };
  const opp = (n, x = {}) => { w.__o = N(n, 'Creature — Bear', '', {pw:2, tg:2, ...x}); ev('BOT.bf.push(window.__o); botChanged(); commit()'); return w.__o; };
  const abil = (c, re) => ev('parseAbilities')(c).find(a => re.test((a.line || '') + ' ' + (a.text || '')));
  const run = async (c, re, ctx = {}) => { const a = abil(c, re); if(!a) throw new Error('Fähigkeit fehlt: ' + c.n + ' ' + re); const pr = ev('runAbility')(c, a, ctx); await wait(150); return pr; };
  const pt = c => `${ev('power')(c)}/${ev('tough')(c)}`;
  const kw = (c, k) => ev('kwHas')(c, k);
  const spell = async (n, x = {}) => { w.__sp = C(n, x); Object.assign(w.__sp, x); const pr = ev('abilSpellResolve')(w.__sp); await wait(200); return pr; };

  const BID = ev('BOT_ID');
  const ss = async (src, text, ctx = {}) => { w.__src = src; w.__t = text; w.__ctx = ctx; const pr = ev('runSteps(parseSteps(window.__t, window.__src), window.__src, window.__ctx)'); await wait(150); return pr; };
  const botAtk = (blocks = {}) => { ev('OPP_ATK = {key:turnKey(), cards:BOT.bf.filter(c => isCreature(c))}'); ev('window.__bl = new Map()'); for(const [a, b] of Object.entries(blocks)){ w.__a = a; w.__b = b; ev('window.__bl.set(window.__a, window.__b)'); } return ev('resolveCombat(OPP_ATK.cards, window.__bl, true)'); };

  const isAuto = n => { w.__c = T[n]; const st = ev('cardCheck(window.__c).status'); check(st === 'auto', `${n}: automatisch (${st})`); };
  const fire = async (e, yes = 0) => { w.__e = e; ev('abilEvent(window.__e)'); await wait(250); for(let i = 0; i < yes; i++){ await click('Ja'); await wait(150); } await drain(); };
  const clickCardIn = async t => clickCard(t);
  const botHand = () => ev('BOT.hand.length');

  // ---- Paket 1: Cloud's Limit Break, Gluntch ----
  ["Cloud's Limit Break", "Gluntch, the Bestower"].forEach(isAuto);

  // Cloud's Limit Break, Blade Beam: je Spieler höchstens eine getappte Kreatur
  await reset(); {
    const mine = N('Mein Bär', 'Creature — Bear', '', {pw:2, tg:2}); mine.tap = true; put(mine);
    const o1 = opp('Gegner A'), o2 = opp('Gegner B'), o3 = opp('Gegner C'); o1.tap = true; o2.tap = true; ev('botChanged(); commit()');
    const cl = C("Cloud's Limit Break");
    const pr = ss(cl, 'Destroy any number of target tapped creatures with different controllers.'); await wait(100);
    const shown = cardsShown().join('|');
    check(!/Gegner C/.test(shown) && /Gegner A/.test(shown), `Blade Beam: nur getappte Kreaturen wählbar (${shown})`);
    await clickCard('Gegner A'); await wait(80);
    await clickCard('Gegner B'); await wait(80);   // gleicher Spieler → abgelehnt
    await clickCard('Mein Bär'); await wait(150);
    await drain(); await pr;
    const bn = ev('BOT.bf.map(c => c.n)').join(',');
    check(!/Gegner A/.test(bn) && /Gegner B/.test(bn) && /Gegner C/.test(bn), `Blade Beam: von der KI nur eine Kreatur zerstört (${bn})`);
    check(!S().bf.includes(mine), 'Blade Beam: meine getappte Kreatur auch zerstört'); }

  // Gluntch: Marken auf meine Kreatur, KI zieht, kein dritter Spieler im Zweierspiel
  await reset(); {
    const g = C('Gluntch, the Bestower', {pw:1, tg:1}); put(g);
    const b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(b);
    const h0 = botHand(), lib0 = ev('BOT.library.length');
    const a = abil(g, /end step/); check(!!a, 'Gluntch: Endschritt-Auslöser erkannt');
    const pr = run(g, /end step/); await wait(100);
    check(await click('Du'), 'Gluntch: erster Spieler wählbar'); await wait(80);
    await clickCard('Bär'); await wait(80);
    const btns = [...d.querySelectorAll('#modalBox button')].map(b => b.textContent);
    check(!btns.some(t => /^Du$/.test(t.trim())), `Gluntch: zweiter Spieler nicht nochmals ich (${btns.join(',')})`);
    await click('KI'); await wait(150); await drain(); await pr;
    check(b.c === 2, `Gluntch: zwei +1/+1-Marken auf dem Bär (${b.c})`);
    check(ev('BOT.library.length') === lib0 - 1 || botHand() === h0 + 1, `Gluntch: KI zieht eine Karte (${ev('BOT.library.length')}/${lib0})`);
    check(!S().bf.some(c => /Treasure/.test(c.n)), 'Gluntch: im Zweierspiel keine Schätze'); }

  // Gluntch: KI bekommt die Marken (beste Kreatur), ich ziehe
  await reset(); {
    const g = C('Gluntch, the Bestower', {pw:1, tg:1}); put(g);
    const small = opp('Kleiner', {pw:1, tg:1}), big = opp('Grosser', {pw:5, tg:5});
    const hand0 = S().hand.length;
    const pr = run(g, /end step/); await wait(100);
    await click('KI'); await wait(100);
    await click('Du'); await wait(150); await drain(); await pr;
    check((big.c || 0) === 2 && !(small.c), `Gluntch: KI legt die Marken auf ihre grösste Kreatur (${big.c}/${small.c})`);
    check(S().hand.length === hand0 + 1, `Gluntch: ich ziehe (${S().hand.length - hand0})`); }

  // ---- Paket 2: Lightning, Army of One (Stagger) ----
  ["Lightning, Army of One"].forEach(isAuto);
  await reset(); {
    const li = C('Lightning, Army of One', {pw:3, tg:3}); put(li);
    await run(li, /double that damage/, {pid:BID, ev:{kind:'combatDamage', c:li, pid:BID, much:3}}); await drain();
    check(JSON.stringify(ev('S.stagger')) === JSON.stringify([BID]), `Stagger: KI gemerkt (${JSON.stringify(ev('S.stagger'))})`);
    ev(`hitOpponent(BOT_ID, {kind:"damage", amount:2, src:"Shock"})`); await wait(80);
    check(ev('BOT.life') === 16, `Stagger: 2 Schaden an die KI werden 4 (${ev('BOT.life')})`);
    const ob = opp('Grizzly', {pw:2, tg:3}); w.__ob = ob;
    ev(`hitOpponent(BOT_ID, {kind:"damage", amount:2, card:window.__ob.u, src:"Shock"})`); await wait(80);
    const still = ev("BOT.bf.includes(window.__ob)"); const dm = JSON.stringify(ob);
    check(!still, `Stagger: 2 Schaden töten die KI-Kreatur 2/3 (${still})`);
    const bear = N('Angreifer', 'Creature — Bear', '', {pw:3, tg:3}); put(bear); w.__b = bear;
    check(ev('computeCombat([window.__b], new Map()).dmg') === 6, `Stagger: mein ungeblockter 3/3 trifft die KI für 6 (${ev('computeCombat([window.__b], new Map()).dmg')})`);
    w.__o = opp('Orc', {pw:3, tg:3}); check(ev('computeCombat([window.__o], new Map()).dmg') === 3, 'Stagger: Schaden der KI an mich unverändert');
    ev('onMyTurnStart()'); await wait(50); await drain();
    check(!(ev('S.stagger') || []).length, 'Stagger endet zu Beginn meines Zuges');
    check(ev('computeCombat([window.__b], new Map()).dmg') === 3, 'Stagger: danach wieder normaler Schaden'); }

  // ---- Paket 3: «exile … until … leaves the battlefield» (O-Ring), Pinnacle Starcage ----
  ["Pinnacle Starcage"].forEach(isAuto);
  await reset(); {
    const ogre = opp('Ogre', {pw:3, tg:3});
    const bl = N('Banishing Light', 'Enchantment', 'When this enchantment enters, exile target nonland permanent an opponent controls until this enchantment leaves the battlefield.', {mc:'{2}{W}', cmc:3}); put(bl);
    const pr = run(bl, /exile target nonland/); await wait(100); await clickCard('Ogre'); await wait(100); await drain(); await pr;
    check(!ev('BOT.bf.some(c => c.n === "Ogre")') && ev('BOT.ex.some(c => c.n === "Ogre")'), 'O-Ring: KI-Kreatur verbannt');
    w.__bl = bl; ev('moveCard(window.__bl.u, "gy"); commit()'); await wait(150);
    check(ev('BOT.bf.some(c => c.n === "Ogre")') && !ev('BOT.ex.some(c => c.n === "Ogre")'), 'O-Ring: KI-Kreatur kommt zurück, wenn die Verzauberung geht'); }
  await reset(); {
    const sc = C('Pinnacle Starcage'); put(sc);
    const mySmall = N('Mein Elf', 'Creature — Elf', '', {pw:1, tg:1, cmc:1, mc:'{G}'}), myBig = N('Mein Riese', 'Creature — Giant', '', {pw:5, tg:5, cmc:5, mc:'{4}{G}'}); put(mySmall, myBig);
    const os = opp('KI Klein', {cmc:2, mc:'{1}{R}'}), ob = opp('KI Gross', {cmc:4, mc:'{3}{R}', pw:4, tg:4});
    await run(sc, /exile all artifacts and creatures/); await drain();
    check(!S().bf.includes(mySmall) && S().bf.includes(myBig) && S().bf.includes(sc), `Starcage: mein Manawert-1 verbannt, Manawert 5 und Starcage bleiben`);
    check(!ev('BOT.bf.some(c => c.n === "KI Klein")') && ev('BOT.bf.some(c => c.n === "KI Gross")'), 'Starcage: KI-Kreatur mit Manawert 2 verbannt, 4 bleibt');
    check((sc.holdEx || []).length === 2, `Starcage: zwei Karten gemerkt (${(sc.holdEx || []).length})`);
    await run(sc, /Robot/); await drain();
    check(S().gy.some(c => c.n === 'Mein Elf') && ev('BOT.gy.some(c => c.n === "KI Klein")'), 'Starcage: verbannte Karten in den Friedhof ihrer Besitzer');
    const robots = S().bf.filter(c => c.tok && /Robot/.test(c.type || c.n)).length;
    check(robots === 2, `Starcage: zwei Roboter-Token (${robots})`);
    check(!S().bf.includes(sc), 'Starcage: geopfert');
    check(!S().bf.some(c => c.n === 'Mein Elf') && !ev('BOT.bf.some(c => c.n === "KI Klein")'), 'Starcage: nach dem Opfern kommt nichts zurück'); }
  await reset(); {
    const sc = C('Pinnacle Starcage'); put(sc);
    const mySmall = N('Mein Elf', 'Creature — Elf', '', {pw:1, tg:1, cmc:1, mc:'{G}'}); put(mySmall);
    const os = opp('KI Klein', {cmc:2, mc:'{1}{R}'});
    await run(sc, /exile all artifacts and creatures/); await drain();
    w.__sc = sc; ev('moveCard(window.__sc.u, "gy"); commit()'); await wait(150);
    check(S().bf.some(c => c.n === 'Mein Elf') && ev('BOT.bf.some(c => c.n === "KI Klein")'), 'Starcage zerstört: beide Karten kommen zurück'); }

  // «Destroy all artifacts and creatures» (Ultima) – Filter mit mehreren Typen in der Mehrzahl
  await reset(); {
    const OD = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_decks.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
    const myA = N('Mein Stein', 'Artifact', ''), myC = N('Mein Bär', 'Creature — Bear', '', {pw:2, tg:2}), myE = N('Meine Aura', 'Enchantment', ''); put(myA, myC, myE);
    opp('KI Bär');
    w.__ul = ev('newCard')({...OD['Ultima'], img:null}); await ss(w.__ul, OD['Ultima'].o.split('. ')[0] + '.'); await drain();
    check(!S().bf.includes(myA) && !S().bf.includes(myC) && S().bf.includes(myE), 'Ultima: Artefakte und Kreaturen zerstört, Verzauberung bleibt');
    check(!ev('BOT.bf.some(c => c.n === "KI Bär")'), 'Ultima: KI-Kreatur zerstört'); }

  // ---- Paket 4: Skrelv, Bronzebeak Foragers ----
  ["Skrelv, Defector Mite", "Bronzebeak Foragers"].forEach(isAuto);
  await reset(); {
    const sk = C('Skrelv, Defector Mite', {pw:1, tg:1}); put(sk);
    const bear = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(bear);
    const pr = run(sk, /Choose a color/); await wait(100);
    check(await click('Rot'), 'Skrelv: Farbe wählbar'); await wait(80);
    await clickCard('Bär'); await wait(150); await drain(); await pr;
    check(kw(bear, 'toxic 1') || ev('toxicN')(bear) === 1, `Skrelv: Bär hat Toxic 1 (${ev('toxicN')(bear)})`);
    const red = N('Roter Blocker', 'Creature — Goblin', '', {pw:1, tg:1, mc:'{R}'}), green = N('Grüner Blocker', 'Creature — Elf', '', {pw:1, tg:1, mc:'{G}'});
    check(!ev('canBlock')(red, bear) && ev('canBlock')(green, bear), 'Skrelv: rote Kreaturen können nicht blocken, grüne schon');
    w.__bear = bear; w.__shock = N('Shock', 'Instant', 'Shock deals 2 damage to any target.', {mc:'{R}'}); w.__gd = N('Doom Blade', 'Instant', 'Destroy target nonblack creature.', {mc:'{1}{B}'});
    check(!ev('myTargetable(window.__bear, window.__shock)') && ev('myTargetable(window.__bear, window.__gd)'), 'Skrelv: Fluchsicherheit gegen Rot gilt für KI-Ziele');
    ev('clearPumps()');
    check(ev('toxicN')(bear) === 0, `Skrelv: Toxic weg am Zugende (${ev('toxicN')(bear)})`); }
  await reset(); {
    const bf = C('Bronzebeak Foragers', {pw:3, tg:3}); put(bf);
    const o1 = opp('KI Löwe', {cmc:2, mc:'{1}{W}'}); opp('KI Wald', {}); ev('BOT.bf[1].type = "Basic Land — Forest"; botChanged(); commit()');
    const pr = run(bf, /for each opponent, exile/); await wait(100);
    check(!cardsShown().some(t => /KI Wald/.test(t)), 'Bronzebeak: Länder nicht wählbar');
    await clickCard('KI Löwe'); await wait(150); await drain(); await pr;
    check(ev('BOT.ex.some(c => c.n === "KI Löwe")') && (bf.holdEx || []).length === 1, 'Bronzebeak: KI-Kreatur verbannt und gemerkt');
    w.__bf = bf; const lf = S().life;
    await run(bf, /Put target card with mana value X/, {X:2}); await drain();
    check(ev('BOT.gy.some(c => c.n === "KI Löwe")') && !ev('BOT.ex.some(c => c.n === "KI Löwe")'), 'Bronzebeak: X=2 legt den Löwen in den Friedhof der KI');
    check(S().life === lf + 2, `Bronzebeak: 2 Leben erhalten (${S().life - lf})`);
    ev('moveCard(window.__bf.u, "gy"); commit()'); await wait(150);
    check(!ev('BOT.bf.some(c => c.n === "KI Löwe")'), 'Bronzebeak: Karte im Friedhof kommt nicht zurück'); }
  await reset(); {
    const bf = C('Bronzebeak Foragers', {pw:3, tg:3}); put(bf); opp('KI Löwe', {cmc:2});
    const pr = run(bf, /for each opponent, exile/); await wait(100); await clickCard('KI Löwe'); await wait(150); await drain(); await pr;
    w.__bf = bf; ev('moveCard(window.__bf.u, "gy"); commit()'); await wait(150);
    check(ev('BOT.bf.some(c => c.n === "KI Löwe")'), 'Bronzebeak stirbt: Löwe kommt zurück'); }

  // ---- Paket 5: Minas Morgul (Shadow) ----
  ["Minas Morgul, Dark Fortress"].forEach(isAuto);
  await reset(); {
    const mm = C('Minas Morgul, Dark Fortress'); put(mm);
    const bear = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(bear);
    const pr = run(mm, /shadow counter/); await wait(100); await clickCard('Bär'); await wait(150); await drain(); await pr;
    check(kw(bear, 'shadow'), 'Minas Morgul: Bär hat eine Schatten-Marke');
    check(ev('typeMatch')(bear, 'Wraith') && ev('typeMatch')(bear, 'Bear'), 'Minas Morgul: Bär ist zusätzlich ein Wraith');
    const blk = N('Blocker', 'Creature — Wall', '', {pw:0, tg:4});
    check(!ev('canBlock')(blk, bear), 'Shadow: Kreatur ohne Schatten kann nicht blocken');
    check(!ev('canBlock')(bear, blk), 'Shadow: Kreatur mit Schatten kann keine ohne Schatten blocken');
    const ob = opp('KI Ork', {pw:2, tg:2});
    const pr2 = run(mm, /shadow counter/); await wait(100); await clickCard('KI Ork'); await wait(150); await drain(); await pr2;
    check(ev('BOT.bf.find(c => c.n === "KI Ork").kwc || []').includes('shadow'), 'Minas Morgul: Schatten-Marke auch auf KI-Kreatur');
    check(ev('canBlock')(ev('BOT.bf.find(c => c.n === "KI Ork")'), bear), 'Shadow: zwei Schatten-Kreaturen dürfen sich blocken'); }

  // ---- Paket 6: Braided Net ----
  ["Braided Net // Braided Quipu"].forEach(isAuto);
  await reset(); {
    const bn = C('Braided Net // Braided Quipu'); put(bn); bn.c = 3; bn.cn = 'net';
    const pw = opp('KI Walker', {}); ev('BOT.bf[0].type = "Legendary Planeswalker — Test"; BOT.bf[0].o = "+1: You gain 1 life."; BOT.bf[0].c = 3; botChanged(); commit()');
    const pr = run(bn, /Tap another target nonland permanent/); await wait(100); await clickCard('KI Walker'); await wait(150); await drain(); await pr;
    const kp = () => ev('BOT.bf.find(c => c.n === "KI Walker")');
    check(kp().tap && kp().netLock, 'Braided Net: KI-Planeswalker getappt und gesperrt');
    check(ev('abilLocked(BOT.bf.find(c => c.n === "KI Walker"))'), 'Braided Net: KI darf keine Fähigkeit aktivieren');
    const l0 = ev('BOT.life'); ev('botPlaneswalkers()'); await wait(50);
    check(ev('BOT.life') === l0 && kp().c === 3, `Braided Net: KI nutzt den Planeswalker nicht (${kp().c})`);
    kp().tap = false;
    check(!ev('abilLocked(BOT.bf.find(c => c.n === "KI Walker"))') && !kp().netLock, 'Braided Net: nach dem Enttappen wieder frei');
    const mine = N('Mein Stab', 'Artifact', '{1}: You gain 1 life.'); put(mine);
    const pr2 = run(bn, /Tap another target nonland permanent/); await wait(100); await clickCard('Mein Stab'); await wait(150); await drain(); await pr2;
    check(mine.tap && mine.netLock, 'Braided Net: eigene Karte getappt und gesperrt'); }

  // ---- Paket 7: The End, Deadly Cover-Up ----
  ["The End", "Deadly Cover-Up"].forEach(isAuto);
  await reset(); {
    opp('Goblin Guide', {pw:2, tg:2});
    ev('BOT.gy.push(newCard({n:"Goblin Guide", type:"Creature — Goblin", o:""})); BOT.hand.push(newCard({n:"Goblin Guide", type:"Creature — Goblin", o:""}), newCard({n:"Shock", type:"Instant", o:""})); BOT.library.push(newCard({n:"Goblin Guide", type:"Creature — Goblin", o:""})); botChanged(); commit()');
    const h0 = ev('BOT.hand.length'), l0 = ev('BOT.library.length');
    const te = C('The End'); const pr = ss(te, T['The End'].o.split('\n')[1]); await wait(150);
    await clickCard('Goblin Guide'); await wait(200); await drain(); await pr;
    const cnt = z => ev(`BOT.${z}.filter(c => c.n === "Goblin Guide").length`);
    check(cnt('bf') === 0 && cnt('gy') === 0 && cnt('hand') === 0 && cnt('library') === 0, `The End: alle Goblin Guide weg (bf ${cnt('bf')}, gy ${cnt('gy')}, hand ${cnt('hand')}, lib ${cnt('library')})`);
    check(cnt('ex') === 4, `The End: vier Goblin Guide im Exil (${cnt('ex')})`);
    check(ev('BOT.hand.length') === h0, `The End: KI zieht eine Karte für die Hand-Karte (${ev('BOT.hand.length')}/${h0})`); }
  await reset(); {
    ev('BOT.gy.push(newCard({n:"Lightning Bolt", type:"Instant", o:""})); BOT.hand.push(newCard({n:"Lightning Bolt", type:"Instant", o:""})); botChanged(); commit()');
    const myC = N('Mein Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(myC); opp('KI Bär');
    const dc = C('Deadly Cover-Up'); dc.evidence = true;
    const pr = ss(dc, T['Deadly Cover-Up'].o.split('\n')[1]); await wait(150);
    check(!cardsShown().some(t => /Mein Bär/.test(t)), 'Deadly Cover-Up: nur Friedhöfe der Gegner');
    await clickCard('Lightning Bolt'); await wait(200); await drain(); await pr;
    check(!S().bf.includes(myC) && !ev('BOT.bf.some(c => c.n === "KI Bär")'), 'Deadly Cover-Up: alle Kreaturen zerstört');
    check(ev('BOT.ex.filter(c => c.n === "Lightning Bolt").length') === 2 && !ev('BOT.hand.some(c => c.n === "Lightning Bolt")'), 'Deadly Cover-Up: beide Lightning Bolt im Exil'); }
  await reset(); {
    ev('BOT.gy.push(newCard({n:"Lightning Bolt", type:"Instant", o:""})); botChanged(); commit()'); opp('KI Bär');
    const dc = C('Deadly Cover-Up'); dc.evidence = false;
    const pr = ss(dc, T['Deadly Cover-Up'].o.split('\n')[1]); await wait(200); await drain(); await pr;
    check(ev('BOT.gy.some(c => c.n === "Lightning Bolt")'), 'Deadly Cover-Up ohne Beweise: Friedhof bleibt'); }

  // ---- Paket 8: Ghost Vacuum ----
  ["Ghost Vacuum"].forEach(isAuto);
  await reset(); {
    const gv = C('Ghost Vacuum'); put(gv);
    ev('BOT.gy.push(newCard({n:"KI Drache", type:"Creature — Dragon", o:"", pw:5, tg:5}), newCard({n:"KI Spruch", type:"Instant", o:""})); botChanged(); commit()');
    const myDead = N('Mein Toter', 'Creature — Zombie', '', {pw:3, tg:3}); S().gy.push(myDead); ev('commit()');
    let pr = run(gv, /Exile target card from a graveyard/); await wait(100); await clickCard('KI Drache'); await wait(150); await drain(); await pr;
    pr = run(gv, /Exile target card from a graveyard/); await wait(100); await clickCard('KI Spruch'); await wait(150); await drain(); await pr;
    pr = run(gv, /Exile target card from a graveyard/); await wait(100); await clickCard('Mein Toter'); await wait(150); await drain(); await pr;
    check((gv.vacEx || []).length === 2, `Ghost Vacuum: zwei Kreaturenkarten gemerkt (${(gv.vacEx || []).length})`);
    await run(gv, /Spirit/); await wait(200); await drain();
    const dr = S().bf.find(c => c.n === 'KI Drache'), mt = S().bf.find(c => c.n === 'Mein Toter');
    check(!!dr && !!mt, 'Ghost Vacuum: beide Kreaturen bei mir im Spiel');
    check(dr && ev('power')(dr) === 1 && ev('tough')(dr) === 1 && kw(dr, 'flying') && ev('typeMatch')(dr, 'Spirit') && ev('typeMatch')(dr, 'Dragon'), 'Ghost Vacuum: 1/1 Spirit-Drache mit Flugmarke');
    check(!ev('BOT.ex.some(c => c.n === "KI Drache")') && ev('BOT.ex.some(c => c.n === "KI Spruch")'), 'Ghost Vacuum: Spontanzauber bleibt im Exil'); }

  // ---- Paket 9: Rith (übermässiger Schaden) ----
  ["Rith, Liberated Primeval"].forEach(isAuto);
  await reset(); {
    ev('S.excessKey = null');
    const ri = C('Rith, Liberated Primeval', {pw:5, tg:5}); put(ri);
    const o2 = opp('KI Bär 2/2'); w.__o2 = o2;
    ev('hitOpponent(BOT_ID, {kind:"damage", amount:2, card:window.__o2.u, src:"Shock"})'); await wait(50);
    check(ev('S.excessKey') !== ev('turnKey()'), 'Rith: genau tödlicher Schaden ist nicht übermässig');
    const iff = () => { w.__ri = ri; return ev('interveningIf("if a creature or planeswalker an opponent controlled was dealt excess damage this turn, x", window.__ri).ok'); };
    check(iff() === false, 'Rith: Bedingung falsch ohne übermässigen Schaden');
    await fire({kind:'phase', phase:'end', mine:true}, 1);
    check(!S().bf.some(c => c.tok && /Dragon/.test(c.type || c.n)), 'Rith: ohne übermässigen Schaden kein Drache am Endschritt');
    const o1 = opp('KI Elf 1/1', {pw:1, tg:1}); w.__o1 = o1;
    ev('hitOpponent(BOT_ID, {kind:"damage", amount:3, card:window.__o1.u, src:"Shock"})'); await wait(50);
    check(ev('S.excessKey') === ev('turnKey()'), 'Rith: 3 Schaden an 1/1 ist übermässig');
    check(iff() === true, 'Rith: Bedingung erfüllt');
    await fire({kind:'phase', phase:'end', mine:true}, 1);
    check(S().bf.filter(c => c.tok && /Dragon/.test(c.type || c.n)).length === 1, `Rith: 4/4-Drache am Endschritt (${S().bf.map(c => c.n).join(',')})`); }
  await reset(); {
    ev('S.excessKey = null');
    const big = N('Mein Riese', 'Creature — Giant', '', {pw:5, tg:5}); put(big); const ob = opp('KI Blocker', {pw:1, tg:2});
    w.__a = big; w.__bm = new w.Map([[big.u, ob]]); ev('computeCombat([window.__a], window.__bm)');
    check(ev('S.excessKey') === ev('turnKey()'), 'Rith: 5 Kampfschaden an geblockten 1/2 ist übermässig'); }

  // ---- Paket 10: Angel of Serenity ----
  ["Angel of Serenity"].forEach(isAuto);
  await reset(); {
    const an = C('Angel of Serenity', {pw:5, tg:6}); put(an);
    opp('KI Troll', {pw:4, tg:4}); ev('BOT.gy.push(newCard({n:"KI Leiche", type:"Creature — Zombie", o:""})); botChanged(); commit()');
    const myDead = N('Mein Held', 'Creature — Human', '', {pw:2, tg:2}); S().gy.push(myDead); ev('commit()');
    const pr = run(an, /exile up to three/); await wait(150);
    check(!cardsShown().some(t => /Angel of Serenity/.test(t)), 'Angel: sich selbst nicht wählbar');
    await clickCard('KI Troll'); await wait(150); await clickCard('KI Leiche'); await wait(150); await clickCard('Mein Held'); await wait(200); await drain(); await pr;
    check(ev('BOT.ex.some(c => c.n === "KI Troll")') && ev('BOT.ex.some(c => c.n === "KI Leiche")') && S().ex.some(c => c.n === 'Mein Held'), 'Angel: drei Karten verbannt');
    check((an.angelEx || []).length === 3, `Angel: drei Karten gemerkt (${(an.angelEx || []).length})`);
    w.__an = an; ev('moveCard(window.__an.u, "gy"); commit()'); await wait(250); await drain();
    check(ev('BOT.hand.some(c => c.n === "KI Troll")') && ev('BOT.hand.some(c => c.n === "KI Leiche")'), 'Angel geht: KI-Karten auf die Hand der KI');
    check(S().hand.some(c => c.n === 'Mein Held'), 'Angel geht: meine Karte auf meine Hand'); }

  // ---- Paket 11: Outrageous Robbery, Lobelia ----
  ["Outrageous Robbery", "Lobelia, Defender of Bag End"].forEach(isAuto);
  await reset(); {
    ev('BOT.library.unshift(newCard({n:"KI Oben1", type:"Creature — Elf", o:"", mc:"{G}", cmc:1}), newCard({n:"KI Oben2", type:"Sorcery", o:"", mc:"{1}{R}", cmc:2}), newCard({n:"KI Oben3", type:"Instant", o:"", mc:"{U}", cmc:1})); botChanged(); commit()');
    const ro = C('Outrageous Robbery'); const pr = ss(ro, T['Outrageous Robbery'].o, {X:2}); await wait(150);
    await click('KI'); await wait(200); await drain(); await pr;
    const ex = S().ex.filter(c => /KI Oben/.test(c.n));
    check(ex.length === 2 && ex.every(c => c.fd && c.playOk && c.anyMana && c.castKey === 'perm'), `Robbery: zwei Karten verdeckt, dauerhaft spielbar, Mana beliebiger Art (${ex.map(c => c.n).join(',')})`);
    check(ev('BOT.library[0].n') === 'KI Oben3', 'Robbery: dritte Karte bleibt oben'); }
  await reset(); {
    ev('BOT.library.unshift(newCard({n:"KI Schatz", type:"Creature — Elf", o:"", mc:"{3}{G}", cmc:4})); botChanged(); commit()');
    const lo = C('Lobelia, Defender of Bag End', {pw:2, tg:2}); put(lo);
    await run(lo, /look at the top card of each opponent/); await drain();
    const c = S().ex.find(x => x.n === 'KI Schatz');
    check(!!c && c.fd && c.lobU === lo.u && !c.playOk, 'Lobelia: oberste Karte verdeckt verbannt, noch nicht spielbar');
    await ss(lo, 'Until end of turn, you may play a card exiled with Lobelia without paying its mana cost.'); await drain();
    check(c && c.playOk && c.freeCast && c.castKey === ev('turnKey()'), 'Lobelia: Modus 1 macht sie bis Zugende gratis spielbar'); }

  // ---- Paket 12: Summoning Materia ----
  ["Summoning Materia"].forEach(isAuto);
  await reset(); {
    const sm = C('Summoning Materia'); const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(sm, be); w.__sm = sm;
    const menu = () => (ev('abilMenuItems(window.__sm, "bf")') || []).some(i => /Oberste Karte wirken \(Kreatur\)/.test(i.l || ''));
    check(!menu(), 'Summoning Materia: ohne Ausrüsten kein Wirken von oben');
    sm.eq = be.u; ev('commit()');
    check(pt(be) === '4/4' && kw(be, 'vigilance'), `Summoning Materia: +2/+2 und Wachsamkeit (${pt(be)})`);
    w.__be = be; check(ev('manaChoices(window.__be)').some(o => o.add.join('') === 'G'), 'Summoning Materia: ausgerüstete Kreatur hat «{T}: Add {G}»');
    check(menu(), 'Summoning Materia: ausgerüstet – Menü «Oberste Karte wirken (Kreatur)»'); }

  // ---- Paket 13: Conformer Shuriken ----
  ["Conformer Shuriken"].forEach(isAuto);
  await reset(); {
    const cs = C('Conformer Shuriken'); const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(cs, be); cs.eq = be.u; ev('commit()');
    const big = opp('KI Riese', {pw:5, tg:5});
    w.__e = {kind:'attack', c:be}; ev('abilEvent(window.__e)'); await wait(300);
    if(open() && !cardsShown().length) await click('Ja'); await wait(200);
    const shown = cardsShown().join('|');
    if(open()) await clickCard('KI Riese'); await wait(200); await drain();
    check(ev('BOT.bf.find(c => c.n === "KI Riese").tap') === true, `Shuriken: KI-Riese getappt (${shown.slice(0, 80)})`);
    check(be.c === 3, `Shuriken: drei +1/+1-Marken auf dem Bär (${be.c})`); }

  // ---- Paket 14: Colossal Grave-Reaver ----
  ["Colossal Grave-Reaver"].forEach(isAuto);
  await reset(); {
    const gr = C('Colossal Grave-Reaver', {pw:7, tg:6}); put(gr);
    ev('S.library.unshift(newCard({n:"Gemahlener Troll", type:"Creature — Troll", o:"", pw:4, tg:4}), newCard({n:"Gemahlener Elf", type:"Creature — Elf", o:"", pw:1, tg:1}), newCard({n:"Gemahlener Spruch", type:"Sorcery", o:""})); commit()');
    await run(gr, /mill three cards/); await wait(200);
    check(cardsShown().some(t => /Gemahlener Troll/.test(t)) && !cardsShown().some(t => /Spruch/.test(t)), 'Grave-Reaver: Auswahl nur unter gemahlenen Kreaturen');
    await clickCard('Gemahlener Troll'); await wait(100); if(open()) await click('Weiter'); await wait(150); await drain();
    check(S().bf.some(c => c.n === 'Gemahlener Troll') && S().gy.some(c => c.n === 'Gemahlener Elf'), 'Grave-Reaver: Troll ins Spiel, Elf bleibt im Friedhof'); }

  // ---- Paket 15: Firion ----
  ["Firion, Wild Rose Warrior"].forEach(isAuto);
  await reset(); {
    const fi = C('Firion, Wild Rose Warrior', {pw:3, tg:3}); put(fi);
    const sw = N('Langschwert', 'Artifact — Equipment', 'Equipped creature gets +2/+0.\nEquip {3}', {mc:'{2}', cmc:2}); S().hand.push(sw); w.__sw = sw;
    ev('moveCard(window.__sw.u, "bf"); commit()'); await wait(400); await drain();
    const tk = S().bf.find(c => c.tok && c.n === 'Langschwert');
    check(!!tk && tk.equipLess === 2, `Firion: Token-Kopie mit Ausrüsten {2} billiger (${tk && tk.equipLess})`);
    w.__tk = tk; const items = ev('abilMenuItems(window.__tk, "bf")') || [];
    check(items.some(i => /Ausrüsten \{1\}/.test(i.l || '')), `Firion: Menü zeigt «Ausrüsten {1}» (${items.map(i => i.l).filter(l => /Ausr/.test(l)).join(',')})`);
    check((ev('S.delayed') || []).some(x => x.when === 'upkeep' && x.u === tk.u && x.action === 'sacrifice'), 'Firion: Token wird beim nächsten Versorgungssegment geopfert');
    ev('runDelayed("upkeep", false)'); await wait(50);
    check(!S().bf.includes(tk) && S().bf.includes(sw), 'Firion: Token im nächsten Versorgungssegment geopfert, Original bleibt'); }
  check(ev('lessGeneric("{3}{R}", 2)') === '{1}{R}' && ev('lessGeneric("{1}", 2)') === '{0}', 'lessGeneric: {3}{R} −2 = {1}{R}, {1} −2 = {0}');

  // ---- Paket 16: Thorin, Conduit of Worlds ----
  ["Thorin, Mountain-king", "Conduit of Worlds"].forEach(isAuto);
  await reset(); {
    const th = C('Thorin, Mountain-king', {pw:4, tg:4}); put(th);
    const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); const e1 = N('Schwert A', 'Artifact — Equipment', 'Equipped creature gets +1/+0.\nEquip {1}'), e2 = N('Schwert B', 'Artifact — Equipment', 'Equipped creature gets +2/+0.\nEquip {1}'); put(be, e1, e2);
    const tgt = opp('KI Opfer', {pw:3, tg:5});
    const pr = run(th, /attach any number of target Equipment/); await wait(100);
    await clickCard('Bär'); await wait(100); await clickCard('Schwert A'); await wait(50); await clickCard('Schwert B'); await wait(50); await click('Fertig'); await wait(150);
    check(e1.eq === be.u && e2.eq === be.u, 'Thorin: beide Ausrüstungen am Bär');
    check(pt(be) === '5/2', `Thorin: Bär jetzt 5/2 (${pt(be)})`);
    await clickCard('KI Opfer'); await wait(200); await drain(); await pr;
    check(!ev('BOT.bf.some(c => c.n === "KI Opfer")'), 'Thorin: Bär fügt 5 Schaden zu, KI-Kreatur 3/5 stirbt'); }
  await reset(); {
    const co = C('Conduit of Worlds'); put(co);
    const g = N('Grabkreatur', 'Creature — Zombie', '', {pw:2, tg:2, mc:'{1}', cmc:1}); S().gy.push(g); ev('S.pool = emptyPoolObj(); S.pool.C = 3; commit()');
    ev('S.spellTurnKey = turnKey(); S.spellsCast = 0');
    const pr = run(co, /Choose target nonland permanent card/); await wait(150);
    await clickCard('Grabkreatur'); await wait(100); if(open() && [...d.querySelectorAll('#modalBox button')].some(b => /Weiter/.test(b.textContent))) await click('Weiter'); await wait(100);
    await click('Ja'); await wait(300); for(let i = 0; i < 6 && open(); i++){ if(!(await click('Bezahlen')) && !(await click('OK')) && !(await click('Ja')) && !(await click('Zahlen'))) break; await wait(150); }
    await drain(); await pr;
    check(S().bf.some(c => c.n === 'Grabkreatur'), `Conduit: Kreatur aus dem Friedhof gewirkt (${S().gy.map(c => c.n).join(',')})`);
    check(ev('S.castLock && S.castLock.key === turnKey()'), 'Conduit: danach diesen Zug keine weiteren Zauber'); }
  await reset(); {
    const co = C('Conduit of Worlds'); put(co);
    const g = N('Grabkreatur', 'Creature — Zombie', '', {pw:2, tg:2, mc:'{1}', cmc:1}); S().gy.push(g); ev('commit(); S.spellTurnKey = turnKey(); S.spellsCast = 1');
    const pr = run(co, /Choose target nonland permanent card/); await wait(150); await clickCard('Grabkreatur'); await wait(100); if(open()) await click('Weiter'); await wait(150); await drain(); await pr;
    check(S().gy.includes(g), 'Conduit: nach einem Zauber in diesem Zug nicht wirkbar'); }

  // ---- Paket 17: Perch Protection ----
  ["Perch Protection"].forEach(isAuto);
  for(const gift of [false, true]){ await reset(); ev('S.lifeLock = null; S.protect = null');
    const old = N('Alter Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(old);
    const pp = C('Perch Protection'); pp.gift = gift;
    await ss(pp, T['Perch Protection'].o.split('\n')[1]); await drain();
    const birds = S().bf.filter(c => c.tok && /Bird/.test(c.type || c.n));
    check(birds.length === 4, `Perch Protection (${gift ? 'mit' : 'ohne'} Geschenk): vier Vögel (${birds.length})`);
    check(!!old.phased === gift && !!ev('S.lifeLock') === gift && !!ev('S.protect') === gift, `Perch Protection (${gift ? 'mit' : 'ohne'} Geschenk): Ausphasen/Leben fix/Schutz ${gift ? 'ja' : 'nein'} (${!!old.phased}/${!!ev('S.lifeLock')}/${!!ev('S.protect')})`); }
  ev('S.lifeLock = null; S.protect = null');

  // ---- Paket 18: Kellan, Planar Trailblazer ----
  ["Kellan, Planar Trailblazer"].forEach(isAuto);
  await reset(); {
    const ke = C('Kellan, Planar Trailblazer', {pw:2, tg:1}); put(ke);
    await run(ke, /Rogue and gains double strike/); await drain();
    check(ev('typeMatch')(ke, 'Scout') && !kw(ke, 'double strike'), 'Kellan: als Scout bewirkt Stufe 2 nichts');
    await run(ke, /becomes a Human Faerie Detective/); await drain();
    check(ev('typeMatch')(ke, 'Detective') && !ev('typeMatch')(ke, 'Scout'), `Kellan: jetzt Detective (${ke.type})`);
    check(!!abil(ke, /deals combat damage to a player, exile the top card/), 'Kellan: hat den Kampfschaden-Auslöser');
    w.__ke = ke; check(ev('cardCheck(window.__ke).status') === 'auto', `Kellan als Detective: automatisch (${ev('cardCheck(window.__ke).status')})`);
    await run(ke, /Rogue and gains double strike/); await drain();
    check(pt(ke) === '3/2' && kw(ke, 'double strike') && ev('typeMatch')(ke, 'Rogue'), `Kellan: 3/2 Rogue mit Doppelschlag (${pt(ke)})`);
    ev('moveCard(window.__ke.u, "hand"); commit()'); await wait(50);
    check(ev('typeMatch')(ke, 'Scout') && ke.o === T['Kellan, Planar Trailblazer'].o && !kw(ke, 'double strike'), `Kellan: auf der Hand wieder Scout ohne Zusätze (${ke.type} | ${ke.kw} | ${S().hand.includes(ke)})`); }

  // ---- Paket 19: Ozai ----
  ["Ozai, the Phoenix King"].forEach(isAuto);
  await reset(); {
    const oz = C('Ozai, the Phoenix King', {pw:7, tg:7}); put(oz);
    check(kw(oz, 'trample') && kw(oz, 'haste'), 'Ozai: Trampelschaden und Eile aus der Schlüsselwort-Zeile');
    ev('S.pool = emptyPoolObj(); S.pool.G = 2; S.pool.U = 1; emptyPool("Phasenwechsel")');
    check(ev('S.pool.R') === 3 && !ev('S.pool.G') && !ev('S.pool.U'), `Ozai: 3 unverbrauchtes Mana wird rot statt zu verfallen (${JSON.stringify(ev('S.pool'))})`);
    check(!kw(oz, 'flying'), 'Ozai: mit 3 Mana noch keine Flugfähigkeit');
    ev('S.pool.R = 6');
    check(kw(oz, 'flying') && kw(oz, 'indestructible'), 'Ozai: mit 6 Mana Fliegen und Unzerstörbarkeit');
    ev('S.pool = emptyPoolObj()');
    w.__e = {kind:'attack', c:oz}; ev('abilEvent(window.__e)'); await wait(100); await drain();
    check(ev('S.pool.R') === 4, `Ozai: Firebending 4 beim Angriff (${ev('S.pool.R')})`);
    ev('S.pool = emptyPoolObj()'); }

  // ---- Paket 20: Sunfrill Imitator ----
  ["Sunfrill Imitator"].forEach(isAuto);
  await reset(); {
    const si = C('Sunfrill Imitator', {pw:3, tg:3}); put(si);
    const rex = N('Grosser Rex', 'Creature — Dinosaur', 'Trample', {pw:7, tg:6, kw:['Trample']}); put(rex);
    w.__e = {kind:'attack', c:si}; ev('abilEvent(window.__e)'); await wait(250);
    if(open() && !cardsShown().length) await click('Ja'); await wait(150);
    await clickCard('Grosser Rex'); await wait(200); await drain();
    check(si.n === 'Sunfrill Imitator' && pt(si) === '7/6' && kw(si, 'trample'), `Sunfrill: Kopie des Rex mit eigenem Namen (${si.n} ${pt(si)})`);
    check(!!abil(si, /become a copy of another target Dinosaur/), 'Sunfrill: behält die Angriffs-Fähigkeit');
    w.__si = si; ev('moveCard(window.__si.u, "hand"); commit()'); await wait(50);
    check(si.n === 'Sunfrill Imitator' && Number(si.pw) === 3, `Sunfrill: auf der Hand wieder normal (${si.pw})`); }

  // ---- Paket 21: Muldrotha ----
  ["Muldrotha, the Gravetide"].forEach(isAuto);
  await reset(); {
    const mu = C('Muldrotha, the Gravetide', {pw:6, tg:6}); put(mu); ev('S.muld = null; S.landsPlayed = 0; S.castLock = null');
    const cr = N('Grab-Elf', 'Creature — Elf', '', {pw:1, tg:1, mc:'{0}', cmc:0}), cr2 = N('Grab-Bär', 'Creature — Bear', '', {pw:2, tg:2, mc:'{0}', cmc:0}), ac = N('Grab-Stein', 'Artifact Creature — Golem', '', {pw:1, tg:1, mc:'{0}', cmc:0});
    S().gy.push(cr, cr2, ac); ev('commit()');
    const menu = c => { w.__c = c; return (ev('abilMenuItems(window.__c, "gy")') || []).map(i => i.l); };
    check(menu(cr).includes('Wirken (Muldrotha)'), `Muldrotha: Kreatur im Friedhof hat «Wirken (Muldrotha)» (${menu(cr).join(',')} | ${ev('TURN.active === me.id')})`);
    w.__c = cr; ev('abilMenuItems(window.__c, "gy").find(i => i.l === "Wirken (Muldrotha)").f()'); await wait(400);
    for(let i = 0; i < 4 && open(); i++){ if(!(await click('Bezahlen')) && !(await click('OK')) && !(await click('Ja'))) break; await wait(150); }
    await drain();
    w.__cr = cr; check(S().bf.includes(cr), `Muldrotha: Elf aus dem Friedhof gewirkt (${JSON.stringify(ev('findCard(window.__cr.u) && findCard(window.__cr.u).z'))} ${open() && d.querySelector('#modalBox').textContent.slice(0,150)})`);
    check(!menu(cr2).includes('Wirken (Muldrotha)'), 'Muldrotha: zweite Kreatur in diesem Zug nicht mehr');
    check(menu(ac).includes('Wirken (Muldrotha)'), 'Muldrotha: Artefaktkreatur noch als Artefakt möglich');
    ev('TURN.active = BOT_ID');
    check(!menu(ac).includes('Wirken (Muldrotha)'), 'Muldrotha: nicht im Zug eines anderen Spielers');
    ev('TURN.active = me.id'); }

  // ---- Paket 22: Moraug ----
  ["Moraug, Fury of Akoum"].forEach(isAuto);
  await reset(); {
    ev('S.xCombat = null; TURN.phase = 2');
    const mo = C('Moraug, Fury of Akoum', {pw:6, tg:6}); const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(mo, be);
    const land = N('Berg', 'Basic Land — Mountain', ''); S().hand.push(land); w.__l = land;
    ev('moveCard(window.__l.u, "bf"); commit()'); await wait(400); await drain();
    check(ev('S.xCombat && S.xCombat.n') === 1 && ev('S.xCombat.untap') === 1, `Moraug: Landfall im Hauptsegment gibt eine zusätzliche Kampfphase mit Enttappen (${JSON.stringify(ev('S.xCombat'))})`);
    w.__e = {kind:'attack', c:be}; ev('abilEvent(window.__e)'); await wait(80); await drain();
    check(pt(be) === '3/2', `Moraug: nach einem Angriff +1/+0 (${pt(be)})`);
    be.tap = true; ev('TURN.phase = 3'); const r = ev('extraCombatRedirect(4)');
    check(r === null && !be.tap && ev('S.xCombat.n') === 0, `Moraug: zusätzliche Kampfphase beginnt, Bär enttappt (${r}, ${be.tap})`);
    ev('abilEvent(window.__e)'); await wait(80); await drain();
    check(pt(be) === '4/2', `Moraug: nach zwei Angriffen +2/+0 (${pt(be)})`);
    ev('TURN.phase = 5; S.xCombat = null'); const l2 = N('Berg 2', 'Basic Land — Mountain', ''); S().hand.push(l2); w.__l = l2;
    ev('moveCard(window.__l.u, "bf"); commit()'); await wait(400); await drain();
    check(!ev('S.xCombat'), 'Moraug: Landfall ausserhalb des Hauptsegments ohne zusätzliche Kampfphase');
    ev('TURN.phase = 2; S.xCombat = null'); }

  // ---- Paket 23: Emet-Selch ----
  ["Emet-Selch of the Third Seat"].forEach(isAuto);
  await reset(); {
    ev('S.emetKey = null');
    const es = C('Emet-Selch of the Third Seat', {pw:3, tg:4}); put(es);
    const dv = N('Grab-Divination', 'Sorcery', 'Draw two cards.', {mc:'{2}{U}', cmc:3}); S().gy.push(dv); ev('S.pool = emptyPoolObj(); S.pool.U = 1; commit()');
    const h0 = S().hand.length;
    w.__e = {kind:'oppLoseLife', much:2, pid:BID, opp:true}; ev('abilEvent(window.__e)'); await wait(300);
    if(open() && !cardsShown().length) await click('Ja'); await wait(150);
    await clickCard('Grab-Divination'); await wait(300);
    for(let i = 0; i < 4 && open(); i++){ if(!(await click('Bezahlen')) && !(await click('OK')) && !(await click('Ja'))) break; await wait(150); }
    await drain();
    check(S().hand.length === h0 + 2, `Emet-Selch: Divination aus dem Friedhof für {U} gewirkt, zwei Karten gezogen (${S().hand.length - h0})`);
    check(S().ex.includes(dv) && !S().gy.includes(dv), 'Emet-Selch: danach im Exil');
    const dv2 = N('Grab-Divination 2', 'Sorcery', 'Draw two cards.', {mc:'{2}{U}', cmc:3}); S().gy.push(dv2); ev('commit()');
    ev('abilEvent(window.__e)'); await wait(300); if(open() && !cardsShown().length) await click('Ja'); await wait(150); await drain();
    check(S().gy.includes(dv2), 'Emet-Selch: nur einmal pro Zug');
    w.__dv2 = dv2; w.__dv2._fromZone = 'gy'; check(ev('costMods(window.__dv2).less') === 2 || JSON.stringify(ev('costMods(window.__dv2)')).includes('Emet'), `Emet-Selch: Zauber aus dem Friedhof kosten {2} weniger (${JSON.stringify(ev('costMods(window.__dv2)'))})`); }

  // ---- Paket 24: Frodo, Sauron's Bane ----
  const runTrig = async (c, re, ctx = {}) => { const a = ev('parseAbilities')(c).find(x => x.kind === 'trig' && re.test((x.line || '') + ' ' + (x.text || ''))); if(!a) throw new Error('Auslöser fehlt: ' + c.n); const pr = ev('runAbility')(c, a, ctx); await wait(150); return pr; };
  ["Frodo, Sauron's Bane"].forEach(isAuto);
  await reset(); {
    ev('S.ringN = 0');
    const fr = C("Frodo, Sauron's Bane", {pw:1, tg:2}); put(fr);
    await run(fr, /becomes a Halfling Rogue/); await drain();
    check(ev('typeMatch')(fr, 'Citizen') && !ev('typeMatch')(fr, 'Rogue'), 'Frodo: als Citizen bewirkt die Rogue-Stufe nichts');
    await run(fr, /becomes a Halfling Scout/); await drain();
    check(ev('typeMatch')(fr, 'Scout') && pt(fr) === '2/3' && kw(fr, 'lifelink'), `Frodo: Halfling Scout 2/3 mit Lebensverknüpfung (${fr.type} ${pt(fr)})`);
    await run(fr, /becomes a Halfling Rogue/); await drain();
    check(ev('typeMatch')(fr, 'Rogue') && !!abil(fr, /loses the game if the Ring/), 'Frodo: Rogue mit Kampfschaden-Auslöser');
    w.__fr = fr; check(ev('cardCheck(window.__fr).status') === 'auto', `Frodo als Rogue: automatisch (${ev('cardCheck(window.__fr).status')})`);
    await runTrig(fr, /loses the game if the Ring/, {pid:BID, ev:{kind:'combatDamage', c:fr, pid:BID, much:2}}); await drain();
    check(ev('S.ringN') === 1 && ev('BOT.life') > 0, `Frodo: ohne vier Versuchungen versucht dich der Ring (${ev('S.ringN')})`);
    ev('S.ringN = 4');
    await runTrig(fr, /loses the game if the Ring/, {pid:BID, ev:{kind:'combatDamage', c:fr, pid:BID, much:2}}); await drain();
    check(ev('BOT.life') <= 0, `Frodo: nach vier Versuchungen verliert die KI (${ev('BOT.life')})`); ev('S.ringN = 0'); }

  // ---- Paket 25: Stronghold Gambit ----
  ["Stronghold Gambit"].forEach(isAuto);
  for(const myPick of ['Hand-Elf', 'Hand-Blitz']){ await reset(); {
    const elf = N('Hand-Elf', 'Creature — Elf', '', {pw:1, tg:1, cmc:1, mc:'{G}'}), bolt = N('Hand-Blitz', 'Instant', 'Deal 3 damage.', {cmc:1, mc:'{R}'}); S().hand.push(elf, bolt);
    ev('BOT.hand = [newCard({n:"KI-Riese", type:"Creature — Giant", o:"", pw:5, tg:5, cmc:5, mc:"{4}{R}"}), newCard({n:"KI-Spruch", type:"Sorcery", o:"", cmc:2, mc:"{1}{R}"})]; botChanged(); commit()');
    const sg = C('Stronghold Gambit'); const pr = ss(sg, T['Stronghold Gambit'].o); await wait(150);
    await clickCard(myPick); await wait(250); await drain(); await pr;
    if(myPick === 'Hand-Elf'){
      check(S().bf.includes(elf) && ev('BOT.hand.some(c => c.n === "KI-Riese")'), 'Stronghold Gambit: mein Elf (Manawert 1) kommt ins Spiel, der KI-Riese nicht');
    } else {
      check(!S().bf.includes(bolt) && S().hand.includes(bolt) && ev('BOT.bf.some(c => c.n === "KI-Riese")'), 'Stronghold Gambit: ohne meine Kreatur kommt der KI-Riese ins Spiel');
    } } }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
