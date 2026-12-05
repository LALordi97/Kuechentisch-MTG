// Nacht 05.12.2026: offene Karten aus früheren Prüfdateien – Text aus night20261205_cards.json (Scryfall)
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'night20261205_cards.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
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

  const AUTO = ["Moment's Peace", "Spore Frog", "Galadhrim Ambush", "Prismatic Strands", "Sunspine Lynx", "Archfiend of Despair", "Spirit Link", "Armadillo Cloak", "Riot Control", "Infesting Radroach", "Angel of Destiny", "Tamiyo, Field Researcher", "Deepglow Skate", "Angel of Jubilation", "Apex Altisaur", "Body of Knowledge", "Wrathful Raptors", "Archfiend of Depravity", "Master of Cruelties", "Baloth Prime", "Norn's Decree", "Temple Altisaur", "Metropolis Reformer", "Goldspan Dragon", "Archangel of Tithes", "Smuggler's Copter", "Snake Umbra", "Gollum, Obsessed Stalker", "Noble Hierarch", "Treasonous Ogre", "Legion Warboss", "Crypt Ghast", "Mystic Remora", "Deep Forest Hermit", "Timeless Witness", "Sacred Cat", "Ephemerate", "Metallic Rebuke", "Burnout Bashtronaut", "Howlsquad Heavy", "Perilous Snare", "Everflowing Chalice", "Shattering Spree", "Young Wolf", "River Kelpie", "Myr Enforcer", "Violent Outburst", "Ragavan, Nimble Pilferer", "Jaxis, the Troublemaker", "Reiterate", "Pawpatch Recruit", "Living End", "Fiery Temper", "Overlord of the Balemurk", "Impulsive Pilferer"];
  for(const n of AUTO){ w.__c = T[n]; const st = ev('cardCheck(window.__c).status'); check(st === 'auto', `${n}: automatisch (${st})`); }
  const BID = ev('BOT_ID');
  const ss = async (src, text, ctx = {}) => { w.__src = src; w.__t = text; w.__ctx = ctx; const pr = ev('runSteps(parseSteps(window.__t, window.__src), window.__src, window.__ctx)'); await wait(150); return pr; };
  const botAtk = (blocks = {}) => { ev('OPP_ATK = {key:turnKey(), cards:BOT.bf.filter(c => isCreature(c))}'); ev('window.__bl = new Map()'); for(const [a, b] of Object.entries(blocks)){ w.__a = a; w.__b = b; ev('window.__bl.set(window.__a, window.__b)'); } return ev('resolveCombat(OPP_ATK.cards, window.__bl, true)'); };

  // Moment's Peace: KI greift an, kein Kampfschaden an mich, Blocker und Angreifer überleben
  await reset(); { const a1 = opp('KI-Riese', {pw:5, tg:5, atk:true}), a2 = opp('KI-Bär', {pw:3, tg:3, atk:true}); const bl = N('Wand', 'Creature — Wall', '', {pw:2, tg:2}); put(bl);
    await spell("Moment's Peace"); const l0 = S().life; botAtk({[a2.u]:bl}); await wait(50);
    check(S().life === l0 && S().bf.includes(bl) && ev('BOT.bf').includes(a2), `Moment's Peace: kein Schaden, niemand stirbt (Leben ${S().life - l0}, Wand ${S().bf.includes(bl)})`);
    ev('TURN.n = 21; commit()'); const l1 = S().life; botAtk(); check(S().life === l1 - 8, `Moment's Peace: im nächsten Zug wieder Schaden (${S().life - l1})`); }
  // Spore Frog: Opfern → Kampfschaden verhindert
  await reset(); { const sf = C('Spore Frog', {pw:1, tg:1}); put(sf); opp('KI-Riese', {pw:4, tg:4, atk:true}); await run(sf, /Prevent all combat damage/); await drain();
    const l0 = S().life; botAtk(); check(S().life === l0, `Spore Frog: kein Kampfschaden (${S().life - l0})`); }
  // Galadhrim Ambush: X Elf-Token (X = Angreifer), nur Nicht-Elfen verhindert
  await reset(); { opp('KI-Bär', {pw:3, tg:3, atk:true}); opp('KI-Elf', {pw:2, tg:2, atk:true, type:'Creature — Elf Warrior'}); ev('S.attacking = []; OPP_ATK = {key:turnKey(), cards:BOT.bf.slice()}');
    await spell('Galadhrim Ambush'); await drain(); const toks = S().bf.filter(c => /Elf Warrior/.test(c.type || ''));
    const l0 = S().life; botAtk(); check(S().life === l0 - 2, `Galadhrim Ambush: nur der Elf trifft (${S().life - l0}; ${toks.length} Elfen-Token)`); }
  // Prismatic Strands: Farbe Rot → rote Angreifer und roter KI-Brand verhindert, grüne nicht
  await reset(); { opp('Roter', {pw:3, tg:3, atk:true, mc:'{1}{R}'}); opp('Grüner', {pw:2, tg:2, atk:true, mc:'{1}{G}'});
    const pr = spell('Prismatic Strands'); await wait(200); const b = [...d.querySelectorAll('#modalBox button')].find(x => x.textContent.includes('Rot')); if(b) b.click(); await wait(100); await pr; await drain();
    const l0 = S().life; botAtk(); check(S().life === l0 - 2, `Prismatic Strands: nur der grüne Angreifer trifft (${S().life - l0})`);
    ev('BOT.gy.push(newCard({n:"Lightning Bolt", type:"Instant", o:"Lightning Bolt deals 3 damage to any target.", mc:"{R}"}))'); const v = ev('oppDmgToMe(3, "Lightning Bolt")'); check(v === 0, `Prismatic Strands: roter KI-Brand verhindert (${v})`); }
  // Fog im eigenen Angriff (KI-Blocker sterben nicht, KI bekommt keinen Schaden)
  await reset(); { const me1 = N('Mein Riese', 'Creature — Giant', '', {pw:5, tg:5}); put(me1); await spell("Moment's Peace"); w.__m = me1; const r = ev('computeCombat([window.__m], new Map())'); check(r.dmg === 0, `Moment's Peace: auch mein Angriff macht keinen Schaden (${r.dmg})`); }

  // Sunspine Lynx: Schaden je Nichtstandardland, niemand erhält Leben, Schaden nicht verhinderbar
  await reset(); { const ly = C('Sunspine Lynx', {pw:5, tg:4}); put(N('Dual 1', 'Land', ''), N('Dual 2', 'Land', ''), N('Forest', 'Basic Land — Forest', '')); ev('BOT.bf.push(newCard({n:"Wasteland", type:"Land", o:""})); botChanged(); commit()');
    const l0 = S().life, b0 = ev('BOT.life'); put(ly); await run(ly, /each player equal to the number of nonbasic/); await drain(); await wait(100);
    check(S().life === l0 - 2 && ev('BOT.life') === b0 - 1, `Sunspine Lynx: ich −2, KI −1 (${S().life - l0}, ${ev('BOT.life') - b0})`);
    const l1 = S().life; ev('S.life += 4; commit()'); await wait(100); check(S().life === l1, `Sunspine Lynx: ich erhalte kein Leben (${S().life - l1})`);
    const b1 = ev('BOT.life'); ev('BOT.life += 3; botChanged(); commit()'); await wait(100); check(ev('BOT.life') === b1, `Sunspine Lynx: KI erhält kein Leben (${ev('BOT.life') - b1})`);
    await spell("Moment's Peace"); opp('KI-Bär', {pw:3, tg:3}); const l2 = S().life; botAtk(); await wait(50); check(S().life === l2 - 3, `Sunspine Lynx: Moment's Peace verhindert nichts (${S().life - l2})`);
    S().bf.splice(S().bf.indexOf(ly), 1); ev('commit()'); await wait(50); const l3 = S().life; ev('S.life += 2; commit()'); await wait(100); check(S().life === l3 + 2, 'Sunspine Lynx weg: Leben wieder möglich'); }
  // Archfiend of Despair: nur Gegner erhalten kein Leben
  await reset(); { const af = C('Archfiend of Despair', {pw:6, tg:6}); put(af); ev('commit()'); await wait(50);
    const b0 = ev('BOT.life'); ev('BOT.life += 3; botChanged(); commit()'); await wait(100); check(ev('BOT.life') === b0, `Archfiend of Despair: KI erhält kein Leben (${ev('BOT.life') - b0})`);
    const l0 = S().life; ev('S.life += 2; commit()'); await wait(100); check(S().life === l0 + 2, `Archfiend of Despair: ich schon (${S().life - l0})`); }

  // Spirit Link: meine verzauberte Kreatur greift an → ich erhalte so viel Leben; auf einer KI-Kreatur, die mich angreift, ebenso
  await reset(); { const be = N('Bär', 'Creature — Bear', '', {pw:3, tg:3}); const sl = C('Spirit Link'); sl.eq = be.u; put(be, sl); const l0 = S().life, b0 = ev('BOT.life');
    w.__a = be; ev('resolveCombat([window.__a], new Map(), false)'); await wait(50); check(S().life === l0 + 3 && ev('BOT.life') === b0 - 3, `Spirit Link: KI −3, ich +3 (${S().life - l0}, ${ev('BOT.life') - b0})`);
    const o = opp('KI-Riese', {pw:4, tg:4}); const sl2 = C('Spirit Link'); sl2.eq = o.u; put(sl2); const bl = N('Wand', 'Creature — Wall', '', {pw:0, tg:5}); put(bl);
    const l1 = S().life; ev('OPP_ATK = {key:turnKey(), cards:BOT.bf.slice()}'); w.__bl = bl; w.__o = o; ev('resolveCombat([window.__o], new Map([[window.__o.u, window.__bl]]), true)'); await wait(50);
    check(S().life === l1 + 4, `Spirit Link auf KI-Kreatur: geblockt, 4 Schaden an die Wand → ich +4 (${S().life - l1})`); }
  // Armadillo Cloak: +2/+2, Trampelschaden zählt ganz
  await reset(); { const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); const ac = C('Armadillo Cloak'); ac.eq = be.u; put(be, ac); const o = opp('KI-Wicht', {pw:1, tg:1}); const l0 = S().life;
    check(ev('power')(be) === 4 && ev('kwHas')(be, 'trample'), `Armadillo Cloak: 4/4 mit Trampelschaden (${pt(be)})`);
    w.__a = be; w.__o = o; ev('resolveCombat([window.__a], new Map([[window.__a.u, window.__o]]), false)'); await wait(50); check(S().life === l0 + 4, `Armadillo Cloak: 4 Schaden (1 an Blocker, 3 trampeln) → +4 Leben (${S().life - l0})`); }

  // Riot Control: +1 Leben je Kreatur der Gegner, Schaden an mich verhindert
  await reset(); { opp('A'); opp('B'); opp('C'); const l0 = S().life; await spell('Riot Control'); await drain();
    check(S().life === l0 + 3 && ev('fogMe()'), `Riot Control: +3 Leben, Schaden an mich verhindert (${S().life - l0}, ${ev('fogMe()')})`); }
  // Infesting Radroach: Kampfschaden → so viele Strahlungsmarken; aus dem Friedhof zurück, wenn ein Gegner eine Nichtland-Karte mahlt
  await reset(); { const rr = C('Infesting Radroach', {pw:2, tg:2}); put(rr); const r0 = ev('BOT.rad || 0'); await run(rr, /that many rad counters/, {pid:BID, much:2}); await drain();
    check(ev('BOT.rad || 0') === r0 + 2, `Infesting Radroach: KI erhält 2 Strahlungsmarken (${ev('BOT.rad || 0') - r0})`);
    S().bf.splice(S().bf.indexOf(rr), 1); S().gy.push(rr); ev('commit()'); ev('radroachReturn([newCard({n:"Island", type:"Basic Land — Island"})])'); await wait(100); check(!open(), 'Infesting Radroach: Land gemahlen → nichts');
    ev('radroachReturn([newCard({n:"Opt", type:"Instant"})])'); await wait(150); await click('Ja'); await wait(100); check(S().hand.includes(rr), 'Infesting Radroach: Nichtland gemahlen → zurück auf die Hand'); }
  // Angel of Destiny: Kampfschaden an Spieler → beide erhalten Leben; Endschritt mit 15 Leben mehr → angegriffener Spieler verliert
  await reset(); { const ad = C('Angel of Destiny', {pw:2, tg:6}); put(ad); const l0 = S().life, b0 = ev('BOT.life'); await run(ad, /each gain that much life/, {pid:BID, much:4}); await drain();
    check(S().life === l0 + 4 && ev('BOT.life') === b0 + 4, `Angel of Destiny: beide +4 (${S().life - l0}, ${ev('BOT.life') - b0})`);
    w.__ad = ad; check(ev('interveningIf')('if you have at least 15 life more than your starting life total, each player this creature attacked this turn loses the game.', ad).ok === false, 'Angel of Destiny: 24 Leben → nicht genug');
    ev('S.life = 35'); check(ev('interveningIf')('if you have at least 15 life more than your starting life total, each player this creature attacked this turn loses the game.', ad).ok === true, 'Angel of Destiny: 35 Leben → genug');
    await ss(ad, 'each player this creature attacked this turn loses the game.'); check(ev('BOT.life') > 0, 'Angel of Destiny: nicht angegriffen → niemand verliert');
    ad.atkKey = ev('turnKey()'); ev('S.atkTo = {}'); S().atkTo[ad.u] = BID; await ss(ad, 'each player this creature attacked this turn loses the game.'); await wait(100); check(ev('BOT.life') <= 0, `Angel of Destiny: angegriffene KI verliert (Leben ${ev('BOT.life')})`); }
  // Tamiyo: +1 gewählte Kreaturen ziehen bei Kampfschaden, −2 tappen und einfrieren
  await reset(); { const ta = C('Tamiyo, Field Researcher', {loy:4}); const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(ta, be); const o = opp('KI-Bär', {pw:2, tg:2});
    const pr = run(ta, /Choose up to two target creatures/); await wait(200); await clickCard('Bär'); await wait(150); await click('Kein') || await click('Abbrechen'); await wait(100); await drain(); await pr;
    const h0 = S().hand.length; w.__a = be; ev('resolveCombat([window.__a], new Map(), false)'); await wait(50); check(S().hand.length === h0 + 1, `Tamiyo +1: Bär macht Kampfschaden → eine Karte (${S().hand.length - h0})`);
    ev('onMyTurnStart()'); check(!ev('S.tamiyoU'), 'Tamiyo +1: endet zu Beginn meines Zuges');
    const pr2 = run(ta, /Tap up to two target nonland permanents/); await wait(200); await clickCard('KI-Bär'); await wait(150); await clickCard('Bär'); await wait(150); await drain(); await pr2; await wait(100);
    check(be.tap && be.frz && o.tap, `Tamiyo −2: Bär und KI-Bär getappt, Bär eingefroren (${be.tap}, ${be.frz}, ${o.tap})`); }
  // Deepglow Skate: Marken auf gewählten Karten verdoppeln
  await reset(); { const ds = C('Deepglow Skate', {pw:3, tg:3}); const a = N('Hydra', 'Creature — Hydra', '', {pw:0, tg:0, c:3}), b = N('Uhr', 'Artifact', '', {c:2, cn:'charge'}); a.c = 3; b.c = 2; b.cn = 'charge'; put(ds, a, b);
    const pr = run(ds, /double the number of each kind of counter/); await wait(200); await clickCard('Hydra'); await clickCard('Uhr'); await wait(50); await click('Fertig') || await click('OK') || await click('Übernehmen'); await wait(150); await drain(); await pr;
    check(a.c === 6 && b.c === 4, `Deepglow Skate: Hydra 6, Uhr 4 (${a.c}, ${b.c})`); }
  // Angel of Jubilation: andere nichtschwarze Kreaturen +1/+1; Leben zahlen / Kreaturen opfern als Kosten verboten
  await reset(); { const aj = C('Angel of Jubilation', {pw:3, tg:3}); const wb = N('Weiss', 'Creature — Human', '', {pw:2, tg:2, mc:'{1}{W}'}), bb = N('Schwarz', 'Creature — Zombie', '', {pw:2, tg:2, mc:'{1}{B}'}); put(aj, wb, bb);
    check(pt(wb) === '3/3' && pt(bb) === '2/2' && pt(aj) === '3/3', `Angel of Jubilation: weiss 3/3, schwarz 2/2, Engel selbst 3/3 (${pt(wb)}, ${pt(bb)}, ${pt(aj)})`);
    const fo = N('Altar', 'Artifact', 'Sacrifice a creature: Add {C}{C}.'); put(fo); w.__fo = fo; const ok1 = await ev('payAbilityCost(window.__fo, "Sacrifice a creature")'); await drain();
    const fo2 = N('Pfeil', 'Artifact', '{1}, Pay 2 life: Draw a card.'); put(fo2); w.__fo2 = fo2; const ok2 = await ev('payAbilityCost(window.__fo2, "Pay 2 life")'); await drain();
    check(ok1 === false && ok2 === false, `Angel of Jubilation: Kreatur opfern und Leben zahlen verboten (${ok1}, ${ok2})`); }

  // Enrage: Auslöser «is dealt damage» passen
  { const ap = C('Apex Altisaur', {pw:10, tg:10}), bk = C('Body of Knowledge'), wr = C('Wrathful Raptors', {pw:5, tg:5}); const dino = N('Dino', 'Creature — Dinosaur', '', {pw:2, tg:2}), bear = N('Bär', 'Creature — Bear', '', {pw:2, tg:2});
    const tm = (src, c) => { w.__s = src; w.__c = c; return ev('parseAbilities(window.__s).filter(a => a.kind === "trig").some(a => trigMatches(a, window.__s, {kind:"dealtDmg", c:window.__c, much:2}))'); };
    S().bf.push(ap, bk, wr, dino, bear);
    check(tm(ap, ap) && !tm(ap, bear) && tm(bk, bk) && tm(wr, dino) && tm(wr, ap) && !tm(wr, bear), 'Enrage: Auslöser passen nur auf die richtigen Kreaturen');
    S().bf.splice(0); }
  // Body of Knowledge: 2 Schaden → 2 Karten
  await reset(); { const bk = C('Body of Knowledge'); put(bk); ev('S.hand = Array(5).fill(0).map(() => newCard({n:"Opt", type:"Instant", o:""})); commit()'); const h0 = S().hand.length;
    w.__bk = bk; ev('applyHitToCard(window.__bk, {kind:"damage", amount:2, src:"Test"}, false)'); await wait(300); await click('Ja'); await wait(300); await drain();
    check(S().hand.length === h0 + 2 && S().bf.includes(bk), `Body of Knowledge: 2 Schaden → 2 Karten (${S().hand.length - h0})`); }
  // Apex Altisaur: im Kampf geblockt → kämpft danach gegen eine weitere Kreatur
  await reset(); { const ap = C('Apex Altisaur', {pw:10, tg:10}); put(ap); const b1 = opp('KI-Blocker', {pw:3, tg:3}), b2 = opp('KI-Zweiter', {pw:2, tg:2});
    w.__a = ap; w.__b = b1; ev('resolveCombat([window.__a], new Map([[window.__a.u, window.__b]]), false)'); await wait(300); await click('Ja'); await wait(250); await clickCard('KI-Zweiter'); await wait(300); await click('Kein'); await wait(100); await drain();
    check(!ev('BOT.bf').includes(b1) && !ev('BOT.bf').includes(b2) && S().bf.includes(ap), `Apex Altisaur: Blocker und zweite Kreatur tot (${ev('BOT.bf').map(c => c.n)})`); }
  // Wrathful Raptors: mein Dinosaurier erhält 3 Schaden → 3 Schaden an ein Ziel
  await reset(); { const wr = C('Wrathful Raptors', {pw:5, tg:5}); const dino = N('Dino', 'Creature — Dinosaur', '', {pw:2, tg:5}); put(wr, dino); const o = opp('KI-Riese', {pw:3, tg:3});
    w.__d = dino; ev('applyHitToCard(window.__d, {kind:"damage", amount:3, src:"Test"}, false)'); await wait(300); await click('Ja'); await wait(250); await clickCard('KI-Riese'); await wait(300); await drain();
    check(!ev('BOT.bf').includes(o), `Wrathful Raptors: KI-Riese erhält 3 Schaden und stirbt (${ev('BOT.bf').map(c => c.n)})`); }

  // Archfiend of Depravity: im Endschritt der KI behält sie zwei Kreaturen (die stärksten), der Rest wird geopfert
  await reset(); { const af = C('Archfiend of Depravity', {pw:5, tg:4}); put(af); opp('K1', {pw:1, tg:1}); opp('K5', {pw:5, tg:5}); opp('K2', {pw:2, tg:2}); opp('K4', {pw:4, tg:4});
    await run(af, /chooses up to two creatures/, {pid:BID}); await drain(); await wait(100);
    const left = ev('BOT.bf.filter(c => isCreature(c)).map(c => c.n).sort().join(",")'); check(left === 'K4,K5', `Archfiend of Depravity: KI behält K4 und K5 (${left})`); }

  // Master of Cruelties: ungeblockt → Leben des Verteidigers 1, kein Kampfschaden; geblockt normal
  await reset(); { const mc = C('Master of Cruelties', {pw:1, tg:4}); const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(mc, be); w.__a = mc; w.__b = be;
    ev('resolveCombat([window.__a, window.__b], new Map(), false)'); await wait(50); check(ev('BOT.life') === -1, `Master of Cruelties: KI auf 1, dann 2 vom Bären (${ev('BOT.life')})`);
    const o = opp('KI-Master', {pw:1, tg:4}); o.o = T['Master of Cruelties'].o; ev('OPP_ATK = null'); w.__o = o; ev('resolveCombat([window.__o], new Map(), true)'); await wait(50); check(S().life === 1, `Master of Cruelties der KI: mein Leben 1 (${S().life})`);
    ev('S.life = 20; BOT.life = 20'); const bl = opp('KI-Wand', {pw:0, tg:5}); ev('resolveCombat([window.__a], new Map([[window.__a.u, BOT.bf.find(c => c.n === "KI-Wand")]]), false)'); await wait(50); check(ev('BOT.life') === 20, 'Master of Cruelties: geblockt → Leben bleibt'); }

  // Baloth Prime: Land geopfert → getapptes 4/4-Biest und Baloth enttappt
  await reset(); { const bp = C('Baloth Prime', {pw:10, tg:10}); bp.tap = true; put(bp); await run(bp, /create a tapped 4\/4 green Beast/); await drain();
    const tok = S().bf.find(c => /Beast/.test(c.type || '') && c !== bp); check(!!tok && tok.tap && !bp.tap, `Baloth Prime: Biest getappt, Baloth enttappt (${!!tok}, ${tok && tok.tap}, ${bp.tap})`); }
  // Norn's Decree: Kampfschaden an mich → Giftmarke für den Gegner; Angriff auf vergifteten Spieler → Angreifer zieht
  await reset(); { const nd = C("Norn's Decree"); put(nd); ev('BOT.poison = 0'); await run(nd, /that opponent gets a poison counter/, {pid:BID}); await drain(); check(ev('BOT.poison') === 1, `Norn's Decree: KI erhält eine Giftmarke (${ev('BOT.poison')})`);
    const ab = abil(nd, /the attacking player draws a card/); w.__nd = nd; w.__ab = ab; check(ev('trigMatches(window.__ab, window.__nd, {kind:"attackedYou", pid:BOT_ID})') && ev('trigMatches(window.__ab, window.__nd, {kind:"attack", first:true})'), "Norn's Decree: «a player attacks» passt auf beide Seiten");
    S().poison = 0; check(ev('interveningIf(window.__ab.text, window.__nd, {ev:{kind:"attackedYou", pid:BOT_ID}}).ok') === false, "Norn's Decree: ich nicht vergiftet → keine Karte");
    S().poison = 1; check(ev('interveningIf(window.__ab.text, window.__nd, {ev:{kind:"attackedYou", pid:BOT_ID}}).ok') === true, "Norn's Decree: ich vergiftet → Bedingung erfüllt");
    const h0 = ev('BOT.hand.length'); await ss(nd, 'the attacking player draws a card.', {ev:{kind:"attackedYou", pid:BID}}); check(ev('BOT.hand.length') === h0 + 1, `Norn's Decree: KI zieht (${ev('BOT.hand.length') - h0})`);
    ev('S.atkTo = {}'); S().atkTo['x'] = BID; check(ev('interveningIf(window.__ab.text, window.__nd, {ev:{kind:"attack", first:true}}).ok') === true, "Norn's Decree: KI vergiftet und angegriffen → Bedingung erfüllt"); }
  // Temple Altisaur: andere Dinosaurier erhalten höchstens 1 Schaden
  await reset(); { const ta = C('Temple Altisaur', {pw:3, tg:4}); const di = N('Dino', 'Creature — Dinosaur', '', {pw:2, tg:2}); put(ta, di); const o = opp('KI-Riese', {pw:5, tg:5});
    w.__o = o; w.__d = di; ev('resolveCombat([window.__o], new Map([[window.__o.u, window.__d]]), true)'); await wait(50); check(S().bf.includes(di), 'Temple Altisaur: Dino blockt 5/5 und überlebt');
    ev('applyHitToCard(window.__d, {kind:"damage", amount:4, src:"Test"}, false)'); check(S().bf.includes(di), 'Temple Altisaur: 4 Schaden an Dino → überlebt');
    w.__t = ta; ev('applyHitToCard(window.__t, {kind:"damage", amount:4, src:"Test"}, false)'); check(!S().bf.includes(ta), 'Temple Altisaur: schützt sich selbst nicht'); }
  // Metropolis Reformer: Schaden → so viel Leben
  await reset(); { const mr = C('Metropolis Reformer', {pw:1, tg:4}); put(mr); const l0 = S().life; w.__m = mr; ev('applyHitToCard(window.__m, {kind:"damage", amount:2, src:"Test"}, false)'); await wait(300); await click('Ja'); await wait(200); await drain();
    check(S().life === l0 + 2, `Metropolis Reformer: 2 Schaden → +2 Leben (${S().life - l0})`); }

  // Goldspan Dragon: Angriff und eigener Zauber als Ziel lösen aus; Schätze geben zwei Mana einer Farbe
  await reset(); { const gd = C('Goldspan Dragon', {pw:4, tg:4}); const tr = N('Treasure', 'Token Artifact — Treasure', '{T}, Sacrifice this token: Add one mana of any color.', {tok:true}); put(gd, tr);
    const ab = abil(gd, /create a Treasure token/); w.__g = gd; w.__ab = ab; check(ev('trigMatches(window.__ab, window.__g, {kind:"attack", c:window.__g})') && ev('trigMatches(window.__ab, window.__g, {kind:"spellTargetsMine", c:window.__g})') && !ev('trigMatches(window.__ab, window.__g, {kind:"attack", c:{u:"x"}})'), 'Goldspan Dragon: Auslöser bei Angriff und als Ziel eines eigenen Zaubers');
    w.__t = tr; const opts = ev('JSON.stringify(manaChoices(window.__t))'); check(ev('manaChoices(window.__t).some(o => (o.add || []).length === 2 && o.add[0] === o.add[1])'), `Goldspan Dragon: Schatz hat eine Option mit zwei Mana (${opts.slice(0, 300)})`); }

  // Archangel of Tithes: ungetappt → KI zahlt {1} je Angreifer; greift sie an → KI zahlt {1} je Blocker
  await reset(); { const at = C('Archangel of Tithes', {pw:3, tg:5}); put(at); ev('BOT.bf.push(newCard({n:"Island", type:"Basic Land — Island", o:"({T}: Add {U}.)"})); botChanged()');
    const a1 = opp('KI-A', {pw:2, tg:2}), a2 = opp('KI-B', {pw:3, tg:3}); w.__l = [a1, a2]; const r = ev('botPrisonTax(window.__l).map(c => c.n)'); check(r.length === 1 && r[0] === 'KI-B', `Archangel of Tithes: KI zahlt nur für einen Angreifer (${r})`);
    at.tap = true; ev('BOT.bf.forEach(c => c.tap = false)'); const r2 = ev('botPrisonTax(window.__l).length'); check(r2 === 2, `Archangel of Tithes: getappt → keine Steuer (${r2})`);
    at.tap = false; ev('BOT.bf.forEach(c => c.tap = false)'); const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(be); w.__at = at; w.__be = be;
    const bl = ev('(() => { const m = new Map([[window.__at.u, BOT.bf.find(c => c.n === "KI-A")], [window.__be.u, BOT.bf.find(c => c.n === "KI-B")]]); return botBlockTax(m, [window.__at, window.__be]).size; })()');
    check(bl === 1, `Archangel of Tithes: KI zahlt nur für einen Blocker (${bl})`); }
  // Crew: Smuggler's Copter mit einem Bären bemannen → bis Ende des Zuges eine Kreatur
  await reset(); { const sc = C("Smuggler's Copter", {pw:3, tg:3}); const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(sc, be);
    check(!ev('isCreature')(sc) && ev('crewN')(sc) === 1, 'Crew: Fahrzeug ist zuerst keine Kreatur, Crew 1');
    w.__sc = sc; const pr = ev('crewVehicle(window.__sc, 1)'); await wait(150); await clickCard('Bär'); await wait(50); await click('Fertig') || await click('OK') || await click('Übernehmen'); await wait(150); await pr;
    check(ev('isCreature')(sc) && be.tap && ev('power')(sc) === 3, `Crew: Copter ist eine 3/3-Kreatur, Bär getappt (${ev('isCreature')(sc)}, ${be.tap})`);
    ev('TURN.n = 21'); check(!ev('isCreature')(sc), 'Crew: im nächsten Zug wieder keine Kreatur'); }

  // Snake Umbra: +1/+1, Kampfschaden an den Gegner → Karte (freiwillig); Umbra armor rettet die Kreatur bei Zerstören, tödlichem Schaden und im Kampf
  await reset(); { const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); const su = C('Snake Umbra'); su.eq = be.u; put(be, su);
    check(pt(be) === '3/3', `Snake Umbra: Bär 3/3 (${pt(be)})`);
    const h0 = S().hand.length; ev('abilEvent')({kind:'combatDamage', c:be, pid:BID, much:3, first:true}); await wait(300); await click('Ja'); await wait(200); await click('Ja'); await wait(200); await drain();
    check(S().hand.length === h0 + 1, `Snake Umbra: Kampfschaden → eine Karte (${S().hand.length - h0})`);
    w.__be = be; ev('applyHitToCard(window.__be, {kind:"destroy", src:"Test"}, false)'); check(S().bf.includes(be) && !S().bf.includes(su) && S().gy.includes(su), 'Umbra armor: Zerstören → Aura weg, Bär bleibt');
    const su2 = C('Snake Umbra'); su2.eq = be.u; put(su2); ev('applyHitToCard(window.__be, {kind:"damage", amount:5, src:"Test"}, false)'); check(S().bf.includes(be) && !S().bf.includes(su2), 'Umbra armor: tödlicher Schaden → Aura weg, Bär bleibt');
    const su3 = C('Snake Umbra'); su3.eq = be.u; put(su3); const o = opp('KI-Riese', {pw:6, tg:6}); w.__o = o; ev('resolveCombat([window.__o], new Map([[window.__o.u, window.__be]]), true)'); await wait(50);
    check(S().bf.includes(be) && !S().bf.includes(su3), 'Umbra armor: im Kampf geblockt und gerettet');
    ev('applyHitToCard(window.__be, {kind:"destroy", src:"Test"}, false)'); check(!S().bf.includes(be), 'ohne Aura: Bär wird zerstört'); }

  // Skulk: nicht blockbar durch Kreaturen mit grösserer Stärke
  await reset(); { const g = C('Gollum, Obsessed Stalker', {pw:2, tg:2}); put(g); const big = opp('KI-Gross', {pw:3, tg:3}), eq = opp('KI-Gleich', {pw:2, tg:2});
    check(!ev('canBlock')(big, g) && ev('canBlock')(eq, g), 'Skulk: 3er-Blocker nein, 2er-Blocker ja'); }
  // Exalted: allein angreifen → +1/+1 je Exalted; mit zwei Angreifern nichts; auch bei der KI
  await reset(); { const nh = C('Noble Hierarch', {pw:0, tg:1}); const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}), b2 = N('Bär2', 'Creature — Bear', '', {pw:2, tg:2}); put(nh, be, b2);
    w.__l = [be]; ev('atkKeywords(window.__l, true, BOT_ID)'); check(pt(be) === '3/3', `Exalted: Bär allein 3/3 (${pt(be)})`);
    ev('clearPumps()'); w.__l = [be, b2]; ev('atkKeywords(window.__l, true, BOT_ID)'); check(pt(be) === '2/2' && pt(b2) === '2/2', 'Exalted: zwei Angreifer → nichts');
    w.__nh = C('Noble Hierarch', {pw:0, tg:1}); ev('BOT.bf.push(window.__nh)'); const o = opp('KI-Bär', {pw:2, tg:2}); w.__l = [o]; ev('withBot(BOT_ID, () => atkKeywords(window.__l, false, me.id))');
    check(ev('power')(o) === 3 && ev('BOT.eot.length') >= 1, `Exalted bei der KI: 3 Stärke, endet am Zugende (${ev('power')(o)})`); ev('botClearEot()'); check(ev('power')(o) === 2, 'Exalted bei der KI: am Zugende wieder 2'); }
  // Dethrone: Angriff auf den Spieler mit den meisten Leben → +1/+1-Marke
  await reset(); { const og = C('Treasonous Ogre', {pw:2, tg:3}); put(og); ev('BOT.life = 25'); w.__l = [og]; ev('S.atkTo = {}'); S().atkTo[og.u] = BID; ev('atkKeywords(window.__l, true, BOT_ID)'); check((og.c || 0) === 1, 'Dethrone: KI hat am meisten Leben → Marke');
    ev('BOT.life = 10'); ev('atkKeywords(window.__l, true, BOT_ID)'); check((og.c || 0) === 1, 'Dethrone: KI hat weniger Leben → keine weitere Marke'); }
  // Mentor: +1/+1-Marke auf einen schwächeren Angreifer
  await reset(); { const lw = C('Legion Warboss', {pw:2, tg:2}); const gob = N('Goblin', 'Token Creature — Goblin', '', {pw:1, tg:1}); put(lw, gob); w.__l = [lw, gob]; ev('atkKeywords(window.__l, true, BOT_ID)');
    check((gob.c || 0) === 1 && !(lw.c || 0), 'Mentor: Goblin erhält die Marke'); }
  // Extort: nach einem Zauber {W/B} zahlen → KI verliert 1, ich erhalte 1
  await reset(); { const cg = C('Crypt Ghast', {pw:2, tg:2}); put(cg); ev('S.pool.B = 1'); const l0 = S().life, b0 = ev('BOT.life');
    ev('abilEvent')({kind:'cast', c:ev('newCard')({n:'Zauber', type:'Sorcery', o:'', img:null})}); await wait(300); await click('Ja'); await wait(300); await click('Bezahlen') || await click('OK'); await wait(200); await drain();
    check(S().life === l0 + 1 && ev('BOT.life') === b0 - 1, `Extort: KI −1, ich +1 (${S().life - l0}, ${ev('BOT.life') - b0})`); }

  // Vanishing: drei Zeitmarken, je Versorgung eine weg, bei der letzten geopfert
  await reset(); { const dh = C('Deep Forest Hermit', {pw:1, tg:1}); put(dh); ev('manaEnter')(dh); check(dh.time === 3, `Vanishing: 3 Zeitmarken (${dh.time})`);
    await ev('upkeepKeywords()'); await ev('upkeepKeywords()'); check(S().bf.includes(dh) && dh.time === 1, `Vanishing: nach zwei Versorgungen noch 1 (${dh.time})`);
    await ev('upkeepKeywords()'); check(!S().bf.includes(dh) && S().gy.includes(dh), 'Vanishing: letzte Marke → geopfert'); }
  // Cumulative upkeep: zahlen hält Mystic Remora, nicht zahlen opfert
  await reset(); { const mr = C('Mystic Remora'); put(mr); ev('S.pool.C = 1'); const pr = ev('upkeepKeywords()'); await wait(150); await click('Ja'); await wait(200); await click('Bezahlen') || await click('OK'); await wait(150); await pr;
    check(S().bf.includes(mr) && mr.age === 1, `Cumulative upkeep: {1} bezahlt, Altersmarke 1 (${mr.age})`);
    const pr2 = ev('upkeepKeywords()'); await wait(150); await click('Nein'); await wait(150); await pr2; check(!S().bf.includes(mr) && S().gy.includes(mr), 'Cumulative upkeep: nicht bezahlt → geopfert'); }
  // Rebound: Ephemerate aus der Hand → ins Exil; in der nächsten Versorgung gratis nochmals, danach in den Friedhof
  await reset(); { const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(be); const ep = C('Ephemerate'); S().hand.push(ep); ev('S.pool.W = 1; commit()');
    const pr = ev('castSpell')(ep.u); await wait(250); await click('Bezahlen') || await click('OK'); await wait(200); await clickCard('Bär'); await wait(250); await drain(); await pr; await wait(100);
    check(S().ex.includes(ep) && ev('(S.rebound || []).length') === 1 && S().bf.some(c => c.n === 'Bär'), `Rebound: Ephemerate im Exil, Bär zurück (${S().ex.includes(ep)}, ${ev('(S.rebound || []).length')})`);
    const pr2 = ev('upkeepKeywords()'); await wait(200); await click('Ja'); await wait(250); await clickCard('Bär'); await wait(250); await drain(); await pr2; await wait(100);
    check(S().gy.includes(ep) && !S().ex.includes(ep) && ev('(S.rebound || []).length') === 0, `Rebound: zweites Mal gratis, danach im Friedhof (${S().gy.includes(ep)})`); }
  // Embalm: Sacred Cat aus dem Friedhof → weisser Zombie-Katzen-Token mit Lifelink
  await reset(); { const sc = C('Sacred Cat', {pw:1, tg:1}); S().gy.push(sc); ev('S.pool.W = 1; commit()'); w.__sc = sc; const pr = ev('embalmCast(window.__sc, "Embalm", "{W}")'); await wait(200); await click('Bezahlen') || await click('OK'); await wait(150); await pr;
    const t = S().bf.find(c => c.tok && c.n === 'Sacred Cat'); check(!!t && /Zombie Cat/.test(t.type) && pt(t) === '1/1' && S().ex.includes(sc), `Embalm: Token ${t && t.type} ${t && pt(t)}`); }
  // Eternalize: Timeless Witness → schwarzer 4/4-Zombie, Eintritts-Auslöser holt eine Karte zurück
  await reset(); { const tw = C('Timeless Witness', {pw:2, tg:1}); const op = N('Opt', 'Instant', ''); S().gy.push(op, tw); ev('S.pool.G = 7; commit()'); w.__tw = tw; const pr = ev('embalmCast(window.__tw, "Eternalize", "{5}{G}{G}")'); await wait(200); await click('Bezahlen') || await click('OK'); await wait(300); await clickCard('Opt'); await wait(200); await drain(); await pr; await wait(100);
    const t = S().bf.find(c => c.tok && c.n === 'Timeless Witness'); check(!!t && pt(t) === '4/4' && /Zombie Human Shaman/.test(t.type) && S().hand.includes(op), `Eternalize: 4/4-Token ${t && t.type}, Opt auf der Hand (${S().hand.includes(op)})`); }

  // Improvise: Artefakte zahlen generisches Mana
  await reset(); { const a1 = N('Stein 1', 'Artifact', ''), a2 = N('Stein 2', 'Artifact', ''); put(a1, a2); const mr = C('Metallic Rebuke'); w.__mr = mr; const pr = ev('convokeDelve(window.__mr)'); await wait(150); await click('Improvise'); await wait(150);
    await clickCard('Stein 1'); await clickCard('Stein 2'); await wait(50); await click('Fertig') || await click('OK') || await click('Übernehmen'); await wait(150); const ok = await pr;
    check(ok && mr.payMc === '{U}' && a1.tap && a2.tap, `Improvise: zwei Artefakte getappt, Rest {U} (${mr.payMc})`); }

  // Start your engines!: Geschwindigkeit 1, steigt einmal pro eigenem Zug bei Lebensverlust eines Gegners; Max speed erst bei 4
  await reset(); { ev('S.speed = 0; S.speedKey = null'); const bb = C('Burnout Bashtronaut', {pw:2, tg:1}); const hh = C('Howlsquad Heavy', {pw:3, tg:3}); const ps = C('Perilous Snare'); put(bb, hh, ps); ev('manaEnter')(bb);
    check(ev('S.speed') === 1 && !ev('kwHas')(bb, 'double strike'), `Speed 1, keine Doppelschlag (${ev('S.speed')})`);
    w.__h = hh; check(!ev('(manaChoices(window.__h) || []).length'), 'Howlsquad Heavy: Mana-Fähigkeit vor Max speed gesperrt');
    const pab = abil(ps, /Put a \+1\/\+1 counter on target creature or Vehicle/); w.__ps = ps; w.__pab = pab; check(!!pab && ev('maxSpeedLine(window.__ps, window.__pab.line || window.__pab.text)'), 'Perilous Snare: Fähigkeit als Max speed erkannt');
    ev('lifeChanged(BOT_ID, -2)'); ev('lifeChanged(BOT_ID, -1)'); check(ev('S.speed') === 2, `einmal pro Zug: Speed 2 (${ev('S.speed')})`);
    ev('TURN.n = 22'); ev('lifeChanged(BOT_ID, -1)'); ev('TURN.n = 24'); ev('lifeChanged(BOT_ID, -1)'); ev('TURN.n = 26'); ev('lifeChanged(BOT_ID, -1)');
    check(ev('S.speed') === 4 && ev('kwHas')(bb, 'double strike'), `Max speed: 4, Bashtronaut mit Doppelschlag (${ev('S.speed')})`);
    check(ev('(manaChoices(window.__h) || []).length') > 0, 'Howlsquad Heavy: Mana-Fähigkeit bei Max speed frei');
    ev('TURN.active = BOT_ID; S.speed = 2; S.speedKey = null'); ev('lifeChanged(BOT_ID, -1)'); check(ev('S.speed') === 2, 'im Zug der KI steigt die Geschwindigkeit nicht'); ev('TURN.active = me.id'); }

  // Multikicker: Everflowing Chalice zweimal gekickt → zwei Ladungsmarken, {C}{C}
  await reset(); { const ch = C('Everflowing Chalice'); w.__ch = ch; const pr = ev('castCosts(window.__ch)'); await wait(150); d.querySelector('#askN').value = '2'; await click('Weiter'); const ok = await pr;
    check(ok && ch.kickN === 2 && /\{2\}\{2\}/.test(ch.payMc || ''), `Multikicker: 2×, Kosten ${ch.payMc}`);
    put(ch); ev('manaEnter')(ch); check(ch.c === 2 && ch.cn === 'charge', `Multikicker: 2 Ladungsmarken (${ch.c}, ${ch.cn})`);
    const mo = ev('JSON.stringify(manaChoices(window.__ch))'); check(/"add":\["C","C"\]/.test(mo), `Everflowing Chalice: {C}{C} (${mo.slice(0, 120)})`); }
  // Replicate: Shattering Spree einmal repliziert → zwei Artefakte zerstört
  await reset(); { w.__a1 = N('KI-Stein', 'Artifact', ''); w.__a2 = N('KI-Ring', 'Artifact', ''); ev('BOT.bf.push(window.__a1, window.__a2); botChanged(); commit()'); const ss2 = C('Shattering Spree'); S().hand.push(ss2); ev('S.pool.R = 2; commit()');
    const pr = ev('castSpell')(ss2.u); await wait(200); if(d.querySelector('#askN')){ d.querySelector('#askN').value = '1'; await click('Weiter'); } await wait(200); await click('Bezahlen') || await click('OK'); await wait(250);
    await clickCard('KI-Stein'); await wait(250); await clickCard('KI-Ring'); await wait(250); await drain(); await pr; await wait(100);
    check(!ev('BOT.bf').some(c => /KI-Stein|KI-Ring/.test(c.n)), `Replicate: beide Artefakte zerstört (${ev('BOT.bf').map(c => c.n)})`); }

  // Schlüsselwörter ohne Karte aus den Top-Decks (Testkarten nur mit dem Schlüsselwort): Intimidate, Horsemanship, Battle cry, Afflict, Annihilator, Living weapon
  await reset(); { const it = N('Schreck', 'Creature — Horror', 'Intimidate', {pw:2, tg:2, mc:'{1}{B}'}); const hm = N('Reiter', 'Creature — Human', 'Horsemanship', {pw:2, tg:2, mc:'{1}{G}'}); put(it, hm);
    const bl1 = opp('KI-Schwarz', {pw:1, tg:1, mc:'{B}'}), bl2 = opp('KI-Grün', {pw:1, tg:1, mc:'{G}'}), bl3 = opp('KI-Golem', {pw:1, tg:1, type:'Artifact Creature — Golem'});
    check(ev('canBlock')(bl1, it) && !ev('canBlock')(bl2, it) && ev('canBlock')(bl3, it), 'Intimidate: nur gleiche Farbe oder Artefakt-Kreatur blockt');
    check(!ev('canBlock')(bl2, hm), 'Horsemanship: ohne Horsemanship kein Block'); }
  await reset(); { const bc = N('Rufer', 'Creature — Goblin', 'Battle cry', {pw:1, tg:1}), be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(bc, be); w.__l = [bc, be]; ev('atkKeywords(window.__l, true, BOT_ID)');
    check(pt(be) === '3/2' && pt(bc) === '1/1', `Battle cry: Bär 3/2, Rufer selbst 1/1 (${pt(be)}, ${pt(bc)})`); }
  await reset(); { const af = N('Quäler', 'Creature — Horror', 'Afflict 2', {pw:3, tg:3}); put(af); const o = opp('KI-Wand', {pw:0, tg:5}); const b0 = ev('BOT.life'); w.__a = af; w.__o = o;
    ev('resolveCombat([window.__a], new Map([[window.__a.u, window.__o]]), false)'); await wait(50); check(ev('BOT.life') === b0 - 2, `Afflict: geblockt → KI verliert 2 (${ev('BOT.life') - b0})`); }
  await reset(); { const an = N('Eldrazi', 'Creature — Eldrazi', 'Annihilator 1', {pw:5, tg:5}); put(an); opp('KI-Wicht', {pw:1, tg:1}); w.__l = [an]; ev('atkKeywords(window.__l, true, BOT_ID)'); await wait(200);
    check(!ev('BOT.bf').some(c => c.n === 'KI-Wicht'), 'Annihilator 1: KI opfert eine bleibende Karte');
    const mine2 = N('Mein Land', 'Basic Land — Forest', ''); put(mine2); w.__o2 = ev('newCard')({n:'KI-Eldrazi', type:'Creature — Eldrazi', o:'Annihilator 1', pw:5, tg:5, img:null}); ev('BOT.bf.push(window.__o2)');
    ev('withBot(BOT_ID, () => atkKeywords([window.__o2], false, me.id))'); await wait(200); await clickCard('Mein Land'); await wait(50); await click('Fertig') || await click('OK') || await click('Übernehmen'); await wait(150); await drain();
    check(!S().bf.includes(mine2) && S().gy.includes(mine2), 'Annihilator der KI: ich opfere mein Land'); }
  await reset(); { const lw = N('Speer', 'Artifact — Equipment', 'Living weapon\nEquipped creature gets +2/+2.\nEquip {2}'); put(lw); ev('manaEnter')(lw); const g = S().bf.find(c => c.n === 'Phyrexian Germ');
    check(!!g && lw.eq === g.u && pt(g) === '2/2', `Living weapon: Keim 2/2 mit Speer (${g && pt(g)})`); }

  // Undying: stirbt ohne +1/+1-Marke → zurück mit Marke; stirbt mit Marke → bleibt tot
  await reset(); { const yw = C('Young Wolf', {pw:1, tg:1}); put(yw); ev('moveCard')(yw.u, 'gy'); await wait(100); check(S().bf.includes(yw) && yw.c === 1 && pt(yw) === '2/2', `Undying: Young Wolf zurück als 2/2 (${pt(yw)})`);
    ev('moveCard')(yw.u, 'gy'); await wait(100); check(S().gy.includes(yw), 'Undying: mit Marke gestorben → bleibt im Friedhof'); }
  // Persist: zurück mit -1/-1-Marke
  await reset(); { const rk = C('River Kelpie', {pw:3, tg:3}); put(rk); ev('moveCard')(rk.u, 'gy'); await wait(150); await drain(); check(S().bf.includes(rk) && pt(rk) === '2/2', `Persist: River Kelpie zurück als 2/2 (${pt(rk)})`);
    ev('moveCard')(rk.u, 'gy'); await wait(150); await drain(); check(S().gy.includes(rk), 'Persist: mit -1/-1-Marke gestorben → bleibt im Friedhof'); }
  // Affinity for artifacts: 7 generisch minus Artefakte
  await reset(); { put(N('A1', 'Artifact', ''), N('A2', 'Artifact', ''), N('A3', 'Artifact Creature — Golem', '', {pw:1, tg:1})); const me2 = C('Myr Enforcer', {pw:4, tg:4}); w.__me = me2; const cm = ev('costMods(window.__me)');
    check(cm && /Affinity −3/.test(JSON.stringify(cm)), `Affinity: −3 (${JSON.stringify(cm).slice(0, 120)})`); }
  // Cascade: Violent Outburst (Manawert 3) → Land, Land, 4er, 2er-Karte → die 2er-Karte gratis wirken, Rest unter die Bibliothek
  await reset(); { ev('S.library = [newCard({n:"Wald", type:"Basic Land — Forest", o:""}), newCard({n:"Teuer", type:"Creature — Giant", o:"", pw:4, tg:4, mc:"{3}{G}", cmc:4}), newCard({n:"Bär", type:"Creature — Bear", o:"", pw:2, tg:2, mc:"{1}{G}", cmc:2}), newCard({n:"Rest", type:"Instant", o:"", cmc:1})]');
    const vo = C('Violent Outburst'); S().hand.push(vo); ev('S.pool.R = 1; S.pool.G = 1; S.pool.C = 1; commit()'); const pr = ev('castSpell')(vo.u); await wait(250); await click('Bezahlen') || await click('OK'); await wait(250); await click('Ja'); await wait(300); await drain(); await pr; await wait(100);
    const bear = S().bf.find(c => c.n === 'Bär'); const lib = ev('S.library.map(c => c.n).join()');
    check(!!bear && S().gy.includes(vo) && lib.startsWith('Rest') && /Wald/.test(lib) && /Teuer/.test(lib), `Cascade: Bär gratis im Spiel, Wald und Teuer unten (${!!bear}, ${lib})`);
    check(pt(bear) === '3/2', `Violent Outburst danach: Bär +1/+0 (${pt(bear)})`); }

  // Dash: Ragavan für {1}{R} → Eile, am Endschritt zurück auf die Hand
  await reset(); { const rg = C('Ragavan, Nimble Pilferer', {pw:2, tg:1}); S().hand.push(rg); ev('S.pool.R = 1; S.pool.C = 1; commit()'); const pr = ev('play')(rg.u); await wait(200); await click('Mit Dash'); await wait(200); await click('Bezahlen') || await click('OK'); await wait(200); await drain(); await pr; await wait(100);
    check(S().bf.includes(rg) && ev('kwHas')(rg, 'haste') && ev('(S.delayed || []).some(d => d.action === "bounce" && d.u === "' + rg.u + '")'), 'Dash: Ragavan mit Eile im Spiel, Rückkehr vorgemerkt');
    ev('runDelayed("end", true)'); check(S().hand.includes(rg), 'Dash: am Endschritt zurück auf der Hand'); }
  // Blitz: Jaxis für {1}{R} → Eile, stirbt → Karte; am Endschritt geopfert
  await reset(); { const jx = C('Jaxis, the Troublemaker', {pw:3, tg:3}); S().hand.push(jx); ev('S.pool.R = 1; S.pool.C = 1; commit()'); const pr = ev('play')(jx.u); await wait(200); await click('Mit Blitz'); await wait(200); await click('Bezahlen') || await click('OK'); await wait(200); await drain(); await pr; await wait(100);
    check(S().bf.includes(jx) && ev('kwHas')(jx, 'haste'), 'Blitz: Jaxis mit Eile'); const h0 = S().hand.length; ev('runDelayed("end", true)'); await wait(100); check(S().gy.includes(jx) && S().hand.length === h0 + 1, `Blitz: am Endschritt geopfert, eine Karte (${S().hand.length - h0})`); }
  // Buyback: Reiterate mit Buyback → nach dem Verrechnen wieder auf der Hand
  await reset(); { const ri = C('Reiterate'); S().hand.push(ri); ev('S.pool.R = 2; S.pool.C = 4; commit()'); const pr = ev('castSpell')(ri.u); await wait(200); await click('Mit Buyback'); await wait(200); await click('Bezahlen') || await click('OK'); await wait(300); await drain(); await pr; await wait(100);
    check(S().hand.includes(ri), 'Buyback: Reiterate wieder auf der Hand'); }
  // Offspring: Pawpatch Recruit mit {2} → 1/1-Token-Kopie
  await reset(); { const pw = C('Pawpatch Recruit', {pw:2, tg:1}); S().hand.push(pw); ev('S.pool.G = 1; S.pool.C = 2; commit()'); const pr = ev('play')(pw.u); await wait(200); await click('Mit Offspring'); await wait(200); await click('Bezahlen') || await click('OK'); await wait(300); await drain(); await pr; await wait(200);
    const tok = S().bf.find(c => c.tok && c.n === 'Pawpatch Recruit'); check(S().bf.includes(pw) && !!tok && pt(tok) === '1/1', `Offspring: 1/1-Kopie (${tok && pt(tok)})`); }
  // Suspend: Living End mit 3 Zeitmarken ins Exil; nach drei Versorgungen gratis gewirkt
  await reset(); { const le = C('Living End'); S().hand.push(le); ev('S.pool.B = 2; S.pool.C = 2; commit()'); w.__le = le; const pr = ev('suspendCard(window.__le, 3, "{2}{B}{B}")'); await wait(200); await click('Bezahlen') || await click('OK'); await wait(150); await pr;
    check(S().ex.includes(le) && le.time === 3, `Suspend: im Exil mit 3 Zeitmarken (${le.time})`);
    const dead = N('Toter', 'Creature — Zombie', '', {pw:2, tg:2}); S().gy.push(dead); const live = N('Lebender', 'Creature — Bear', '', {pw:2, tg:2}); put(live);
    await ev('suspendUpkeep()'); await ev('suspendUpkeep()'); check(S().ex.includes(le) && le.time === 1, 'Suspend: nach zwei Versorgungen noch 1'); const pr2 = ev('suspendUpkeep()'); await wait(400); await drain(); await pr2; await wait(100);
    check(S().gy.includes(le) && S().bf.includes(dead) && S().gy.includes(live), `Suspend: Living End gewirkt – Toter im Spiel, Lebender im Friedhof (${S().bf.map(c => c.n)})`); }

  // Madness: Fiery Temper abgeworfen → für {R} wirken, 3 Schaden
  await reset(); { const ft = C('Fiery Temper'); S().hand.push(ft); const o = opp('KI-Bär', {pw:2, tg:3}); ev('S.pool.R = 1; commit()'); ev('moveCard')(ft.u, 'gy'); await wait(250); await click('Ja'); await wait(250); await click('Bezahlen') || await click('OK'); await wait(250); await clickCard('KI-Bär'); await wait(250); await drain(); await wait(100);
    check(!ev('BOT.bf').includes(o) && S().gy.includes(ft), `Madness: Fiery Temper für {R}, KI-Bär tot (${ev('BOT.bf').map(c => c.n)})`); }
  // Echo, Fading, Riot, Training, Spectacle, Prototype, Emerge (Testkarten nur mit dem Schlüsselwort)
  await reset(); { const ec = N('Echo-Riese', 'Creature — Giant', 'Echo {2}{R}', {pw:4, tg:4}); put(ec); ev('manaEnter')(ec); await ev('upkeepKeywords()'); check(S().bf.includes(ec), 'Echo: im selben Zug nichts');
    ev('TURN.n = 22'); const pr = ev('upkeepKeywords()'); await wait(150); await click('Nein'); await wait(100); await pr; check(!S().bf.includes(ec), 'Echo: nicht bezahlt → geopfert'); }
  await reset(); { const fd = N('Schwund', 'Creature — Spirit', 'Fading 1', {pw:2, tg:2}); put(fd); ev('manaEnter')(fd); await ev('upkeepKeywords()'); check(S().bf.includes(fd) && fd.fade === 0, 'Fading: eine Marke weg'); await ev('upkeepKeywords()'); check(!S().bf.includes(fd), 'Fading: keine Marke mehr → geopfert'); }
  await reset(); { const ri = N('Krawall', 'Creature — Goblin', 'Riot', {pw:2, tg:2}); put(ri); ev('manaEnter')(ri); await wait(150); await click('Eile'); await wait(100); check(ev('kwHas')(ri, 'haste'), 'Riot: Eile gewählt'); }
  await reset(); { const tr = N('Lehrling', 'Creature — Human', 'Training', {pw:1, tg:1}), be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(tr, be); w.__l = [tr, be]; ev('atkKeywords(window.__l, true, BOT_ID)'); check(tr.c === 1, 'Training: mit stärkerem Angreifer → Marke'); }
  await reset(); { const sp = N('Spektakel', 'Sorcery', 'Spectacle {R}\nSpektakel deals 2 damage to any target.', {mc:'{4}{R}', cmc:5}); w.__sp = sp; ev('BOT.life = 20; S.lifeLost = null'); let pr = ev('castCosts(window.__sp)'); await wait(100); check(!open(), 'Spectacle: ohne Lebensverlust keine Wahl'); await pr;
    ev('lifeChanged(BOT_ID, -1)'); ev('S.lifeLost = {k:`${TURN.n}|${TURN.active}`, by:{[BOT_ID]:1}}'); delete sp.payMc; pr = ev('castCosts(window.__sp)'); await wait(100); await click('Mit Spectacle'); await pr; check(sp.payMc === '{R}', `Spectacle: Kosten {R} (${sp.payMc})`); }
  await reset(); { const pt0 = N('Koloss', 'Artifact Creature — Golem', 'Prototype {1}{R} — 2/2', {pw:6, tg:6, mc:'{6}', cmc:6}); w.__pt = pt0; const pr = ev('castCosts(window.__pt)'); await wait(100); await click('Prototyp'); await pr; put(pt0); ev('manaEnter')(pt0);
    check(pt0.payMc === '{1}{R}' && pt(pt0) === '2/2', `Prototype: {1}{R} als 2/2 (${pt(pt0)})`); ev('moveCard')(pt0.u, 'gy'); check(pt0.pw === 6, 'Prototype: im Friedhof wieder 6/6'); }
  await reset(); { const vi = N('Opfer', 'Creature — Bear', '', {pw:2, tg:2, cmc:3}); put(vi); const em = N('Auftauch', 'Creature — Eldrazi', 'Emerge {5}{U}', {pw:5, tg:5, mc:'{6}{U}', cmc:7}); w.__em = em; const pr = ev('castCosts(window.__em)'); await wait(100); await click('Mit Emerge'); await wait(150); await clickCard('Opfer'); await wait(50); await click('Fertig') || await click('OK') || await click('Übernehmen'); await wait(100); await pr;
    check(em.payMc === '{2}{U}' && S().gy.includes(vi), `Emerge: Opfer (MV 3) → {2}{U} (${em.payMc})`); }

  // Impending: Overlord für {1}{B} – fünf Zeitmarken, keine Kreatur; je Endschritt eine weg
  await reset(); { const ov = C('Overlord of the Balemurk', {pw:5, tg:5}); w.__ov = ov; const pr = ev('castCosts(window.__ov)'); await wait(100); await click('Impending'); await pr; check(ov.payMc === '{1}{B}', `Impending: Kosten {1}{B} (${ov.payMc})`);
    put(ov); ev('manaEnter')(ov); await drain(); check(!ev('isCreature')(ov) && ov.impending === 5, `Impending: 5 Zeitmarken, keine Kreatur (${ov.impending})`);
    for(let i = 0; i < 5; i++){ ev('TURN.n = ' + (30 + i)); ev('remindTriggers("end", true)'); await wait(50); await drain(); } check(ev('isCreature')(ov) && !ov.impending, 'Impending: nach fünf Endschritten eine Kreatur'); }
  // Encore: Impulsive Pilferer aus dem Friedhof → Token-Kopie mit Eile, muss angreifen, am Endschritt geopfert
  await reset(); { const ip = C('Impulsive Pilferer', {pw:1, tg:1}); S().gy.push(ip); ev('S.pool.R = 1; S.pool.C = 3; commit()'); w.__ip = ip; const pr = ev('encoreCast(window.__ip, "{3}{R}")'); await wait(200); await click('Bezahlen') || await click('OK'); await wait(200); await pr; await drain();
    const t = S().bf.find(c => c.tok && c.n === 'Impulsive Pilferer'); check(!!t && ev('kwHas')(t, 'haste') && ev('mustAttack')(t) && S().ex.includes(ip), 'Encore: Token mit Eile, muss angreifen, Karte im Exil');
    ev('runDelayed("end", true)'); await wait(100); await drain(); check(!S().bf.includes(t), 'Encore: Token am Endschritt geopfert'); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
