// Nacht 05.12.2026: offene Karten aus früheren Prüfdateien – Text aus night20261206_cards.json (Scryfall)
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'night20261206_cards.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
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

  // ---- Paket 1 ----
  ["Bloodchief Ascension", "Archaeomancer's Map", "Simic Ascendancy", "Astral Cornucopia", "Sting, the Glinting Dagger", "Molten Psyche", "Vorinclex, Monstrous Raider", "Danny Pink"].forEach(isAuto);

  // Bloodchief Ascension: Marke nur, wenn ein Gegner 2+ Leben verloren hat; ab 3 Marken verliert der Gegner 2 und ich erhalte 2
  await reset(); { const ba = C('Bloodchief Ascension'); put(ba);
    const ab = abil(ba, /end step/); w.__ba = ba; w.__ab = ab; await ev('runTrigger(window.__ba, window.__ab, {kind:"phase"})'); await wait(100); await drain();
    check(!(ba.c > 0), `Bloodchief Ascension: ohne Lebensverlust keine Marke (${ba.c || 0})`);
    ev('BOT.life -= 3; botChanged(); commit()'); await wait(100);
    const pr = ev('runTrigger(window.__ba, window.__ab, {kind:"phase"})'); await wait(200); await click('Ja'); await pr; await drain();
    check(ba.c === 1, `Bloodchief Ascension: nach 3 Lebensverlust eine Marke (${ba.c})`);
    const b0 = ev('BOT.life'), l0 = S().life;
    ev('BOT.gy.push(newCard({n:"Opfer", type:"Instant", o:""})); botChanged(); commit()'); await wait(300); await drain();
    check(ev('BOT.life') === b0, `Bloodchief Ascension: mit 1 Marke nichts (${ev('BOT.life') - b0})`);
    ba.c = 3; ev('commit()');
    ev('BOT.gy.push(newCard({n:"Opfer 2", type:"Instant", o:""})); botChanged(); commit()'); await wait(300); await click('Ja'); await wait(200); await drain();
    check(ev('BOT.life') === b0 - 2 && S().life === l0 + 2, `Bloodchief Ascension: Karte in KI-Friedhof → KI −2, ich +2 (${ev('BOT.life') - b0}, ${S().life - l0})`); }

  // Archaeomancer's Map: Land der KI, KI hat mehr Länder → Land aus der Hand
  await reset(); { const am = C("Archaeomancer's Map"); put(am); w.__am = am; w.__ab = abil(am, /land an opponent controls enters/);
    w.__l = N('Forest', 'Basic Land — Forest', ''); ev('S.hand.push(window.__l); commit()');
    ev('BOT.bf.push(newCard({n:"Island", type:"Basic Land — Island", o:""})); botChanged()');
    w.__iff = ev('interveningIf(window.__ab.text, window.__am, {pid:BOT_ID})'); check(w.__iff.ok === true, `Archaeomancer's Map: KI 1 Land, ich 0 → Bedingung erfüllt (${w.__iff.ok})`);
    put(N('Plains', 'Basic Land — Plains', '')); put(N('Plains', 'Basic Land — Plains', ''));
    check(ev('interveningIf(window.__ab.text, window.__am, {pid:BOT_ID}).ok') === false, "Archaeomancer's Map: ich habe mehr Länder → nicht erfüllt"); }

  // Simic Ascendancy: +1/+1-Marken auf meine Kreatur → so viele Wachstumsmarken; 20 Marken → Sieg-Bedingung
  await reset(); { const sa = C('Simic Ascendancy'); const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(sa, be);
    be.c = ev('plusCtrN')(be, 3); ev('commit()'); w.__be = be; ev('abilEvent({kind:"countersOn", c:window.__be})'); await wait(300); await drain();
    check(be.c === 3 && sa.c === 3, `Simic Ascendancy: 3 Marken auf den Bären → 3 Wachstumsmarken (${be.c}, ${sa.c})`);
    w.__sa = sa; w.__ab = abil(sa, /twenty or more growth/);
    check(ev('interveningIf(window.__ab.text, window.__sa).ok') === false, 'Simic Ascendancy: 3 Marken – noch kein Sieg');
    sa.c = 20; check(ev('interveningIf(window.__ab.text, window.__sa).ok') === true, 'Simic Ascendancy: 20 Marken – Bedingung erfüllt'); }

  // Astral Cornucopia: eine Farbe wählen, je Ladungsmarke ein Mana
  await reset(); { const ac = C('Astral Cornucopia'); ac.c = 3; put(ac); w.__ac = ac; const ch = ev('manaChoicesD(window.__ac)');
    check(ch.length === 5 && ch.every(x => x.add.length === 3) && ch.some(x => x.add.every(k => k === 'G')), `Astral Cornucopia: 5 Farben je 3 Mana (${ch.map(x => x.add.join('')).join(' ')})`);
    ac.c = 0; check(ev('manaChoicesD(window.__ac)').length === 0, 'Astral Cornucopia: ohne Marken kein Mana'); }

  // Sting: zu Beginn des Kampfes enttappen; Erstschlag gegen Goblin
  await reset(); { const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); be.tap = true; const st = C('Sting, the Glinting Dagger'); st.eq = be.u; put(be, st);
    await run(st, /untap equipped creature/); await drain(); check(!be.tap, 'Sting: ausgerüstete Kreatur enttappt');
    const gob = opp('Goblin', {pw:3, tg:2, type:'Creature — Goblin'}); w.__a = be; w.__b = gob;
    const r = ev('computeCombat([window.__a], new Map([[window.__a.u, window.__b]]))');
    check(r.deadB.includes(gob) && !r.deadA.includes(be), `Sting: Erstschlag gegen Goblin – Bär (3/3) überlebt, Goblin stirbt (${pt(be)})`);
    const orc2 = opp('Bär2', {pw:3, tg:2}); w.__b = orc2; const r2 = ev('computeCombat([window.__a], new Map([[window.__a.u, window.__b]]))');
    check(r2.deadA.includes(be), 'Sting: gegen Nicht-Goblin kein Erstschlag (beide sterben)'); }

  // Molten Psyche: Hand mischen und gleich viele ziehen; Metalcraft: Schaden je gezogene Karte
  await reset(); { ev('S.hand = Array(3).fill(0).map(() => newCard({n:"Altkarte", type:"Instant", o:""})); BOT.hand = Array(4).fill(0).map(() => newCard({n:"KI-Karte", type:"Instant", o:""})); botChanged(); commit()'); await wait(100);
    put(N('Art 1', 'Artifact', ''), N('Art 2', 'Artifact', ''), N('Art 3', 'Artifact', '')); const b0 = ev('BOT.life');
    await spell('Molten Psyche'); await wait(300); await drain();
    check(S().hand.length === 3 && ev('BOT.hand.length') === 4, `Molten Psyche: beide ziehen gleich viele (${S().hand.length}, ${ev('BOT.hand.length')})`);
    check(ev('BOT.life') <= b0 - 4, `Molten Psyche: Metalcraft – KI erhält mindestens 4 Schaden (${ev('BOT.life') - b0})`); }

  // Vorinclex: doppelte Marken bei mir, Planeswalker-Loyalität doppelt; KI nur halb
  await reset(); { const vx = C('Vorinclex, Monstrous Raider', {pw:6, tg:6}); const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(vx, be);
    check(ev('plusCtrN')(be, 2) === 4, 'Vorinclex: 2 +1/+1-Marken → 4');
    const pw = N('Testwalker', 'Legendary Planeswalker — Test', '+1: Draw a card.', {loy:3}); put(pw); w.__pw = pw; await ev('pwEnter(window.__pw)'); check(pw.c === 6, `Vorinclex: Startloyalität 3 → 6 (${pw.c})`);
    check(ev('oppCtrHalf')(3) === 1, 'Vorinclex: KI legt 3 → 1 Marke'); }

  // Danny Pink: erstmals Marken auf meine Kreatur in diesem Zug → ziehen, nur einmal
  await reset(); { const dp = C('Danny Pink', {pw:3, tg:3}); const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(dp, be); const h0 = S().hand.length;
    be.c = ev('plusCtrN')(be, 1); w.__be = be; ev('abilEvent({kind:"countersOn", c:window.__be})'); await wait(200); be.c += ev('plusCtrN')(be, 1); ev('abilEvent({kind:"countersOn", c:window.__be})'); await wait(200); await drain();
    check(S().hand.length === h0 + 1, `Danny Pink: nur einmal pro Zug gezogen (${S().hand.length - h0})`); }

  // ---- Paket 2 ----
  ["Mesmeric Orb", "Ghostly Pilferer", "Helm of the Ghastlord", "Angelic Arbiter", "The Wondrous Wasp", "Observed Stasis"].forEach(isAuto);

  // Mesmeric Orb: zwei getappte Länder enttappen im Enttappschritt → ich mahle 2
  await reset(); { const orb = C('Mesmeric Orb'); const l1 = N('Forest', 'Basic Land — Forest', ''), l2 = N('Forest', 'Basic Land — Forest', ''); l1.tap = true; l2.tap = true; put(orb, l1, l2);
    const g0 = S().gy.length, lib0 = S().library.length; ev('TURN = {active:me.id, n:22, starter:me.id, phase:0}; onMyTurnStart()'); await wait(400); await drain(); await wait(200); await drain();
    check(!l1.tap && !l2.tap && S().gy.length - g0 === 2, `Mesmeric Orb: 2 Länder enttappt → 2 Karten gemahlen (${S().gy.length - g0}, Bibliothek ${lib0 - S().library.length})`); }
  // Ghostly Pilferer: Auslöser «becomes untapped»
  await reset(); { const gp = C('Ghostly Pilferer', {pw:2, tg:1}); put(gp); w.__gp = gp; w.__ab = abil(gp, /becomes untapped/);
    check(ev('trigMatches(window.__ab, window.__gp, {kind:"untapped", c:window.__gp})') === true && ev('trigMatches(window.__ab, window.__gp, {kind:"untapped", c:{}})') === false, 'Ghostly Pilferer: löst nur beim eigenen Enttappen aus'); }

  // Helm of the Ghastlord: blau → +1/+1 und Ziehen bei Schaden; schwarz → +1/+1 und Abwerfen; farblos → nichts
  await reset(); { const bl = N('Blauer', 'Creature — Wizard', '', {pw:2, tg:2, mc:'{1}{U}'}); const hm = C('Helm of the Ghastlord'); hm.eq = bl.u; put(bl, hm);
    check(pt(bl) === '3/3', `Helm: blaue Kreatur 3/3 (${pt(bl)})`); const h0 = S().hand.length;
    w.__bl = bl; ev('abilEvent({kind:"combatDamage", c:window.__bl, pid:BOT_ID, much:3, first:true}, [window.__bl])'); await wait(300); await drain();
    check(S().hand.length === h0 + 1, `Helm: blaue Kreatur trifft den Gegner → ich ziehe (${S().hand.length - h0})`);
    const gr = N('Grüner', 'Creature — Bear', '', {pw:2, tg:2, mc:'{1}{G}'}); const hm2 = C('Helm of the Ghastlord'); hm2.eq = gr.u; put(gr, hm2);
    check(pt(gr) === '2/2', `Helm: grüne Kreatur kein Bonus (${pt(gr)})`); const h1 = S().hand.length;
    w.__gr = gr; ev('abilEvent({kind:"combatDamage", c:window.__gr, pid:BOT_ID, much:2, first:true}, [window.__gr])'); await wait(300); await drain();
    check(S().hand.length === h1, `Helm: grüne Kreatur – kein Ziehen (${S().hand.length - h1})`);
    const bk = N('Schwarzer', 'Creature — Zombie', '', {pw:2, tg:2, mc:'{1}{B}'}); const hm3 = C('Helm of the Ghastlord'); hm3.eq = bk.u; put(bk, hm3);
    ev('BOT.hand = [newCard({n:"KI-Karte", type:"Instant", o:""}), newCard({n:"KI-Karte 2", type:"Instant", o:""})]; botChanged(); commit()');
    w.__bk = bk; ev('abilEvent({kind:"combatDamage", c:window.__bk, pid:BOT_ID, much:3, first:true}, [window.__bk])'); await wait(400); await drain();
    check(pt(bk) === '3/3' && ev('BOT.hand.length') === 1, `Helm: schwarze Kreatur 3/3, KI wirft ab (${pt(bk)}, Hand ${ev('BOT.hand.length')})`); }

  // Angelic Arbiter: KI hat gezaubert → kein Angriff; KI hat angegriffen → kein Zauber
  await reset(); { const aa = C('Angelic Arbiter', {pw:5, tg:6}); put(aa);
    check(!ev('botAttackLocked()'), 'Angelic Arbiter: KI ohne Zauber darf angreifen');
    ev('OPP_COUNT[`oppCast|${BOT_ID}|${turnKey()}`] = 1'); check(!!ev('botAttackLocked()'), 'Angelic Arbiter: KI hat gezaubert → darf nicht angreifen');
    w.__sp = N('Schock', 'Instant', 'Shock deals 2 damage to any target.'); check(!ev('botCastLocked(window.__sp)'), 'Angelic Arbiter: KI ohne Angriff darf zaubern');
    ev('BOT.atkKey = turnKey()'); check(!!ev('botCastLocked(window.__sp)'), 'Angelic Arbiter: KI hat angegriffen → darf nicht zaubern');
    ev('delete BOT.atkKey; delete OPP_COUNT[`oppCast|${BOT_ID}|${turnKey()}`]'); }

  // The Wondrous Wasp: Ziel tappen, verliert Fähigkeiten, bis die Wespe das Spiel verlässt
  await reset(); { const o = opp('Flieger', {pw:3, tg:3, kw:['Flying']}); const wa = C('The Wondrous Wasp', {pw:1, tg:3}); put(wa);
    const pr = run(wa, /tap up to one target creature/); await wait(250); await clickCard('Flieger'); await wait(200); await pr; await drain(); await wait(100);
    const o2 = ev('BOT.bf').find(x => x.u === o.u);
    check(o2 && o2.tap && !ev('kwHas')(o2, 'flying'), `Wondrous Wasp: Ziel getappt und ohne Fliegen (${o2 && o2.tap}, ${o2 && ev('kwHas')(o2, 'flying')})`);
    w.__wa = wa; ev('moveCard(window.__wa.u, "gy"); commit()'); await wait(300);
    const o3 = ev('BOT.bf').find(x => x.u === o.u); check(o3 && ev('kwHas')(o3, 'flying'), 'Wondrous Wasp weg: Ziel fliegt wieder'); }

  // Observed Stasis: KI-Angreifer aus dem Kampf, ziehen je getappte KI-Kreatur, kann nicht mehr angreifen/blocken
  await reset(); { const a1 = opp('Angreifer', {pw:4, tg:4, tap:true}), a2 = opp('Angreifer 2', {pw:2, tg:2, tap:true}); opp('Wache', {pw:1, tg:1}); a1.tap = true; a2.tap = true;
    ev('OPP_ATK = {key:turnKey(), cards:BOT.bf.filter(c => c.tap)}');
    const os = C('Observed Stasis'); os.eq = a1.u; put(os); const h0 = S().hand.length;
    await run(os, /remove enchanted creature from combat/); await drain(); await wait(100);
    check(!ev('OPP_ATK.cards').some(x => x.u === a1.u) && ev('OPP_ATK.cards').length === 1, `Observed Stasis: aus dem Kampf genommen (${ev('OPP_ATK.cards').length} Angreifer)`);
    check(S().hand.length === h0 + 2, `Observed Stasis: 2 getappte KI-Kreaturen → 2 Karten (${S().hand.length - h0})`);
    const b1 = ev('BOT.bf').find(x => x.u === a1.u); w.__b1 = b1; check(ev('auraNoAttack(window.__b1)') && ev('auraNoBlock(window.__b1)'), 'Observed Stasis: kann nicht angreifen oder blocken'); }

  ["Strong, the Brutish Thespian", "Morophon, the Boundless", "Mutational Advantage"].forEach(isAuto);
  // Strahlung: 3 Marken, 2 Nichtland-Karten oben → 3 gemahlen, −2 Leben, 1 Marke bleibt; mit Strong +2 Leben
  await reset(); { ev('S.library = [newCard({n:"Bolt", type:"Instant", o:""}), newCard({n:"Swamp", type:"Basic Land — Swamp", o:""}), newCard({n:"Bear", type:"Creature — Bear", o:""}), ...S.library]; S.marks = {E:0, XP:0, RAD:3}; S.radKey = null; commit()');
    const l0 = S().life; ev('myRadiation()'); check(S().life === l0 - 2 && ev('S.marks.RAD') === 1, `Strahlung: −2 Leben, 1 Marke bleibt (${S().life - l0}, ${ev('S.marks.RAD')})`);
    put(C('Strong, the Brutish Thespian', {pw:7, tg:7})); ev('S.library = [newCard({n:"Bolt", type:"Instant", o:""}), ...S.library]; commit()'); const l1 = S().life; ev('myRadiation()');
    check(S().life === l1 + 1 && ev('S.marks.RAD') === 0, `Strong: Leben statt Verlust (${S().life - l1}, ${ev('S.marks.RAD')})`);
    ev('BOT.rad = 2; BOT.library = [newCard({n:"Bolt", type:"Instant", o:""}), newCard({n:"Island", type:"Basic Land — Island", o:""}), ...BOT.library]'); const b0 = ev('BOT.life'); ev('botRadiation()');
    check(ev('BOT.life') === b0 - 1 && ev('BOT.rad') === 1, `Strahlung der KI: −1 Leben, 1 Marke bleibt (${ev('BOT.life') - b0}, ${ev('BOT.rad')})`); }
  // Morophon: Elf-Zauber kostet WUBRG weniger (nur farbig)
  await reset(); { const mo = C('Morophon, the Boundless', {pw:6, tg:6}); mo.chosen = 'Elf'; put(mo);
    w.__sp = N('Elfenkrieger', 'Creature — Elf Warrior', '', {mc:'{2}{G}{G}', cmc:4}); const r = ev('costMods(window.__sp)');
    check((r.lessCol || []).length === 5 && r.less === 0, `Morophon: 5 farbige Mana weniger für Elfen (${(r.lessCol || []).join('')})`);
    ev('S.pool = {...emptyPoolObj(), C:2, G:1}'); const plan = ev('playerPayPlan(window.__sp, 0)'); check(!plan.missing || !plan.missing.length, `Morophon: {2}{G}{G} mit {C}{C}{G} bezahlbar (${JSON.stringify(plan.missing || [])})`);
    w.__sp2 = N('Bär', 'Creature — Bear', '', {mc:'{1}{G}', cmc:2}); check(!(ev('costMods(window.__sp2)').lessCol || []).length, 'Morophon: Bär nicht verbilligt'); }
  // Mutational Advantage: nur Karten mit Marken werden geschützt
  await reset(); { const a = N('Mit Marke', 'Creature — Bear', '', {pw:2, tg:2}); a.c = 1; const b = N('Ohne Marke', 'Creature — Bear', '', {pw:2, tg:2}); put(a, b);
    const prm = spell('Mutational Advantage'); await wait(300); await drain(); await prm; await drain();
    check(kw(a, 'hexproof') && kw(a, 'indestructible') && !kw(b, 'indestructible'), 'Mutational Advantage: nur die Kreatur mit Marke ist geschützt');
    w.__a = a; w.__b = b; check(ev('myCreaturesShielded(window.__a)') && !ev('myCreaturesShielded(window.__b)'), 'Mutational Advantage: Schaden nur bei der Kreatur mit Marke verhindert'); }

  // ---- Paket 3 ----
  ["Bannerhide Krushok", "Mosswort Bridge", "Carnage, Crimson Chaos", "Ajani, Sleeper Agent", "Thornbite Staff"].forEach(isAuto);
  const menu = (c, zone) => ev('abilMenuItems')(c, zone).map(x => x.l);
  const menuRun = async (c, zone, re) => { const it = ev('abilMenuItems')(c, zone).find(x => re.test(x.l)); if(!it) return false; it.f(); await wait(300); return true; };
  // Bannerhide Krushok: Reinforce aus der Hand, Scavenge aus dem Friedhof
  await reset(); { const bk = C('Bannerhide Krushok', {pw:4, tg:4}); const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(be); ev('S.hand.push(window.__bk = arguments[0])'.replace('arguments[0]', 'newCard({n:"x"})')); ev('S.hand.pop()');
    w.__bk = bk; ev('S.hand.push(window.__bk); S.pool = {...emptyPoolObj(), G:2, C:5}; commit()');
    check(menu(bk, 'hand').some(l => /^Reinforce 2/.test(l)), 'Bannerhide Krushok: Reinforce im Handmenü');
    await menuRun(bk, 'hand', /^Reinforce/); await wait(200); await click('Bezahlen'); await wait(200); await clickCard('Bär'); await wait(300); await drain();
    check(be.c === 2 && S().gy.includes(bk), `Reinforce: 2 Marken auf den Bären, Krushok im Friedhof (${be.c}, ${S().gy.includes(bk)})`);
    ev('S.pool = {...emptyPoolObj(), G:2, C:5}; commit()'); check(menu(bk, 'gy').some(l => /^Scavenge/.test(l)), 'Bannerhide Krushok: Scavenge im Friedhofsmenü');
    await menuRun(bk, 'gy', /^Scavenge/); await wait(200); await click('Bezahlen'); await wait(200); await clickCard('Bär'); await wait(300); await drain();
    check(be.c === 6 && S().ex.includes(bk), `Scavenge: 4 weitere Marken, Krushok im Exil (${be.c}, ${S().ex.includes(bk)})`); }
  // Mosswort Bridge: Hideaway, gratis spielen nur mit Stärke 10
  await reset(); { ev('S.library = [newCard({n:"Riese", type:"Creature — Giant", o:"", mc:"{5}{G}", cmc:6, pw:6, tg:6}), ...Array(5).fill(0).map(() => newCard({n:"Forest", type:"Basic Land — Forest", o:""}))]; commit()');
    const mb = C('Mosswort Bridge'); ev('S.hand.push(window.__mb = arguments)'.replace('arguments', 'null')); ev('S.hand.pop()'); w.__mb = mb; ev('S.hand.push(window.__mb); commit()');
    ev('moveCard(window.__mb.u, "bf"); commit()'); await wait(300); await clickCard('Riese'); await wait(300); await drain();
    const hid = S().ex.find(x => x.exWith === mb.u);
    check(hid && hid.n === 'Riese' && hid.fd && S().library.length === 5, `Mosswort Bridge: Riese verdeckt im Exil (${hid && hid.n}, Bibliothek ${S().library.length})`);
    const pr = run(mb, /play the exiled card/); await wait(300); await drain(); await pr;
    check(S().ex.includes(hid), 'Mosswort Bridge: Stärke unter 10 – Karte bleibt im Exil');
    put(N('Titan', 'Creature — Giant', '', {pw:10, tg:10})); const pr2 = run(mb, /play the exiled card/); await wait(300); await click('Ja'); await wait(400); await drain(); await pr2; await wait(200); await drain();
    check(S().bf.some(x => x.n === 'Riese'), 'Mosswort Bridge: mit Stärke 10 gratis gespielt'); }
  // Carnage: Mayhem nach dem Abwerfen; zurückgeholte Kreatur muss angreifen und wird nach Kampfschaden geopfert
  await reset(); { const ca = C('Carnage, Crimson Chaos', {pw:4, tg:3}); w.__ca = ca; ev('S.gy.push(window.__ca); commit()');
    check(!menu(ca, 'gy').some(l => /Mayhem/.test(l)), 'Carnage: ohne Abwerfen kein Mayhem');
    ev('abilEvent({kind:"youDiscard", c:window.__ca})'); await wait(100); await drain(); check(menu(ca, 'gy').some(l => /Mayhem.*\{B\}\{R\}/.test(l)), 'Carnage: nach dem Abwerfen Mayhem im Friedhofsmenü');
    const sm = N('Kleiner', 'Creature — Goblin', '', {pw:2, tg:2, cmc:2, mc:'{1}{R}'}); w.__sm = sm; ev('S.gy.push(window.__sm); S.gy.splice(S.gy.indexOf(window.__ca), 1); commit()');
    const prc = run(ca, /return target creature card with mana value 3/); await wait(300); await clickCard('Kleiner'); await wait(400); await drain(); await prc; await drain();
    check(S().bf.includes(sm) && ev('mustAttack')(sm), `Carnage: Kleiner zurück und muss angreifen (${S().bf.includes(sm)}, ${ev('mustAttack')(sm)})`);
    w.__sm = sm; ev('abilEvent({kind:"combatDamage", c:window.__sm, pid:BOT_ID, much:2, first:true})'); await wait(400); await drain();
    check(!S().bf.includes(sm) && S().gy.includes(sm), 'Carnage: nach Kampfschaden geopfert');
    check(!/attacks each combat/.test(sm.o || ''), 'Carnage: Zusatztext im Friedhof wieder weg'); }
  // Ajani, Sleeper Agent: +1 Kreatur auf die Hand; −3 Marken verteilen und Wachsamkeit
  await reset(); { const aj = C('Ajani, Sleeper Agent', {loy:4}); aj.c = 4; aj.cn = 'loyalty'; put(aj); ev('S.library = [newCard({n:"Bär", type:"Creature — Bear", o:""}), newCard({n:"Insel", type:"Basic Land — Island", o:""}), ...S.library]; commit()');
    const h0 = S().hand.length; await run(aj, /^\+1/); await drain(); check(S().hand.length === h0 + 1 && S().hand.some(x => x.n === 'Bär'), 'Ajani +1: Kreatur auf die Hand');
    const pr = run(aj, /^\+1/); await wait(250); await click('Ja'); await pr; await drain(); check(S().library[S().library.length - 1].n === 'Insel', 'Ajani +1: Land unter die Bibliothek');
    const a = N('Alpha', 'Creature — Bear', '', {pw:2, tg:2}), b = N('Omega', 'Creature — Bear', '', {pw:2, tg:2}); put(a, b);
    const pr3 = run(aj, /Distribute three/); await wait(250); await clickCard('Alpha'); await wait(250); await clickCard('Alpha'); await wait(250); await clickCard('Omega'); await wait(300); await pr3; await drain();
    check(a.c === 2 && b.c === 1 && kw(a, 'vigilance') && kw(b, 'vigilance'), `Ajani −3: 2 + 1 Marken, Wachsamkeit (${a.c}, ${b.c})`); }
  // Thornbite Staff: verliehener Schaden und Enttappen, wenn eine Kreatur stirbt
  await reset(); { const sh = N('Schamane', 'Creature — Human Shaman', '', {pw:1, tg:1}); const ts = C('Thornbite Staff'); ts.eq = sh.u; put(sh, ts); sh.tap = true;
    w.__sh = sh; const g = ev('grantedActs(window.__sh)'); check(g.some(x => /deals 1 damage to any target/.test(x.text)), 'Thornbite Staff: Schamane hat die Schadensfähigkeit');
    const dd = N('Opfer', 'Creature — Bear', '', {pw:1, tg:1}); put(dd); w.__dd = dd; ev('moveCard(window.__dd.u, "gy"); abilEvent({kind:"die", c:window.__dd}); commit()'); await wait(300); await drain();
    check(!sh.tap, 'Thornbite Staff: Kreatur stirbt → Schamane enttappt'); }

  // Animate Dead: Kreatur aus dem KI-Friedhof unter meine Kontrolle, -1/-0; Aura weg → Kreatur geopfert
  isAuto('Animate Dead'); isAuto('Firemane Commando');
  await reset(); { ev('BOT.gy.push(newCard({n:"Grosser Drache", type:"Creature — Dragon", o:"Flying", pw:6, tg:6, mc:"{5}{R}", cmc:6})); botChanged(); commit()');
    const ad = C('Animate Dead'); w.__ad = ad; ev('S.hand.push(window.__ad); commit()'); ev('moveCard(window.__ad.u, "bf"); commit()'); await wait(300); await clickCard('Grosser Drache'); await wait(400); await drain();
    const dr = S().bf.find(x => x.n === 'Grosser Drache');
    check(dr && ad.eq === dr.u && pt(dr) === '5/6' && !ev('BOT.gy').some(x => x.n === 'Grosser Drache'), `Animate Dead: Drache aus dem KI-Friedhof bei mir, 5/6 (${dr && pt(dr)})`);
    ev('moveCard(window.__ad.u, "gy"); commit()'); await wait(300); await drain();
    check(!S().bf.some(x => x.n === 'Grosser Drache'), 'Animate Dead weg: Drache geopfert'); }

  // Innkeeper's Talent: Level 2 Ward {1} für Karten mit Marken (KI zahlt), Level 3 doppelte Marken
  isAuto("Innkeeper's Talent");
  await reset(); { const it = C("Innkeeper's Talent"); put(it); w.__it = it; ev('window.__it.level = 1; classApply(window.__it)'); const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); be.c = 1; put(be); w.__be = be;
    check(ev('myWard(window.__be)') === 0 && ev('plusCtrN(window.__be, 1)') === 1, 'Innkeeper Level 1: kein Ward, keine Verdopplung');
    ev('window.__it.level = 3; classApply(window.__it); commit()');
    check(ev('myWard(window.__be)') === 1 && ev('plusCtrN(window.__be, 1)') === 2, `Innkeeper Level 3: Ward 1 und doppelte Marken (${ev('myWard(window.__be)')}, ${ev('plusCtrN(window.__be, 1)')})`);
    be.c = 0; check(ev('myWard(window.__be)') === 0, 'Innkeeper: ohne Marken kein Ward'); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
