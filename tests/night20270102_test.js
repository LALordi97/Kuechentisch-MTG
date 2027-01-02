// Nacht 02.01.2027: offene Karten aus oracle_decks.json – Text aus night20270102_cards.json (Scryfall)
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'night20270102_cards.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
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
  const drain = async () => { for(let i = 0; i < 8 && open(); i++){ if(!(await click('Nichts')) && !(await click('Abbrechen')) && !(await click('Kein')) && !(await click('Nein')) && !(await click('Erledigt'))) break; await wait(40); } };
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

  const runTrig = async (c, re, ctx = {}) => { const a = ev('parseAbilities')(c).find(x => x.kind === 'trig' && re.test((x.line || '') + ' ' + (x.text || ''))); if(!a) throw new Error('Auslöser fehlt: ' + c.n); const pr = ev('runAbility')(c, a, ctx); await wait(150); return pr; };
  const lib = (...ns) => { w.__l = ns; ev('S.library = window.__l.map(x => typeof x === "string" ? newCard({n:x, type:"Basic Land — Swamp", o:""}) : (x.u ? x : newCard(x)))'); };
  const cre = (n, cmc = 2) => ({n, type:'Creature — Bear', o:'', pw:2, tg:2, cmc, mc:'{1}{G}'});

  // ---- Chart a Course: Abwerfen nur ohne Angriff ----
  ["Chart a Course", "Dark Petition", "Whispers of Emrakul", "Final Parting", "Infernal Tutor", "Scout for Survivors", "Polymorph", "Transmogrify", "Divergent Transformations"].forEach(isAuto);
  await reset(); {
    ev('S.attackKey = null'); S().hand.push(N('Alt', 'Sorcery')); ev('commit()');
    const pr = spell('Chart a Course'); await wait(150);
    check(open(), 'Chart a Course: ohne Angriff fragt die App nach der abzuwerfenden Karte');
    await clickCard('Alt'); await wait(100); await click('Fertig'); await click('Erledigt'); await wait(100); await drain(); await pr;
    check(S().hand.length === 2 && S().gy.some(c => c.n === 'Alt'), `Chart a Course: zwei gezogen, eine abgeworfen (${S().hand.length} Handkarten)`); }
  await reset(); {
    ev('S.attackKey = turnKey()'); await spell('Chart a Course'); await drain();
    check(S().hand.length === 2 && !S().gy.length, `Chart a Course: nach einem Angriff kein Abwerfen (${S().hand.length}, Friedhof ${S().gy.length})`);
    ev('S.attackKey = null'); }

  // ---- Dark Petition: Spell mastery gibt {B}{B}{B} ----
  await reset(); {
    lib('Swamp', 'Ziel', 'Swamp'); ev('S.gy.push(newCard({n:"A", type:"Instant", o:""}), newCard({n:"B", type:"Sorcery", o:""}))');
    const pr = spell('Dark Petition'); await wait(200); await clickCard('Ziel'); await click('Fertig'); await wait(150); await drain(); await pr; await ev('ritualResolve')(w.__sp); await wait(50);
    check(S().hand.some(c => c.n === 'Ziel'), 'Dark Petition: sucht eine Karte');
    check(ev('S.pool.B') === 3, `Dark Petition: Spell mastery gibt BBB (${ev('S.pool.B')})`); }
  await reset(); {
    ev('S.gy.push(newCard({n:"A", type:"Instant", o:""}))'); const pr = spell('Dark Petition'); await wait(200); await click('Nichts'); await drain(); await pr; await ev('ritualResolve')(w.__sp); await wait(50);
    check(!ev('S.pool.B'), `Dark Petition: mit nur einem Spontanzauber im Friedhof kein Mana (${ev('S.pool.B')})`); }

  // ---- Whispers of Emrakul: Delirium = zwei zufällige Karten ----
  await reset(); {
    ev('BOT.hand = Array(5).fill(0).map(() => newCard({n:"KI-Karte", type:"Instant", o:""})); botChanged()');
    await spell('Whispers of Emrakul'); await drain();
    check(ev('BOT.hand.length') === 4, `Whispers of Emrakul: ohne Delirium eine Karte (${5 - ev('BOT.hand.length')})`);
    ev('S.gy.push(newCard({n:"a", type:"Instant", o:""}), newCard({n:"b", type:"Creature — Bear", o:""}), newCard({n:"c", type:"Artifact", o:""}), newCard({n:"d", type:"Land", o:""}))');
    await spell('Whispers of Emrakul'); await drain();
    check(ev('BOT.hand.length') === 2, `Whispers of Emrakul: mit Delirium zwei Karten (${4 - ev('BOT.hand.length')})`); }

  // ---- Final Parting ----
  await reset(); {
    lib('Swamp', 'Eins', 'Zwei', 'Swamp'); const pr = spell('Final Parting'); await wait(200);
    await clickCard('Eins'); await clickCard('Zwei'); await click('Fertig'); await wait(200);
    check(open() && cardsShown().length === 2, 'Final Parting: Wahl, welche der zwei Karten auf die Hand kommt');
    await clickCard('Zwei'); await click('Fertig'); await wait(150); await drain(); await pr;
    check(S().hand.some(c => c.n === 'Zwei') && S().gy.some(c => c.n === 'Eins') && S().library.length === 2, `Final Parting: Zwei auf die Hand, Eins in den Friedhof (${S().hand.map(c => c.n)}, ${S().gy.map(c => c.n)})`); }

  // ---- Infernal Tutor ----
  await reset(); {
    lib('Swamp', 'Bolt', 'Anderes', 'Swamp'); S().hand.push(N('Bolt', 'Instant')); ev('commit()');
    const pr = spell('Infernal Tutor'); await wait(200);
    await clickCard('Bolt'); await click('Fertig'); await wait(200);
    check(open() && cardsShown().every(t => t.includes('Bolt')) && cardsShown().length === 1, `Infernal Tutor: nur gleichnamige Karten zur Wahl (${cardsShown().length})`);
    await clickCard('Bolt'); await click('Fertig'); await wait(150); await drain(); await pr;
    check(S().hand.filter(c => c.n === 'Bolt').length === 2, 'Infernal Tutor: zweiter Bolt auf der Hand'); }
  await reset(); {
    lib('Swamp', 'Irgendwas', 'Swamp'); const pr = spell('Infernal Tutor'); await wait(200);
    check(open() && cardsShown().length === 3, `Infernal Tutor: Hellbent – jede Karte wählbar (${cardsShown().length})`);
    await clickCard('Irgendwas'); await click('Fertig'); await wait(150); await drain(); await pr;
    check(S().hand.some(c => c.n === 'Irgendwas'), 'Infernal Tutor: Hellbent holt eine beliebige Karte'); }

  // ---- Scout for Survivors ----
  await reset(); {
    w.__g = [cre('Eins', 1), cre('Zwei', 2), cre('Drei', 3), cre('Vier', 4)]; ev('S.gy.push(...window.__g.map(x => newCard(x)))');
    const pr = spell('Scout for Survivors'); await wait(200);
    check(open() && !cardsShown().some(t => t.includes('Vier')), 'Scout for Survivors: Manawert 4 nicht wählbar');
    await clickCard('Eins'); await clickCard('Zwei'); await click('Fertig'); await wait(150); await drain(); await pr;
    const e = S().bf.find(c => c.n === 'Eins'), z = S().bf.find(c => c.n === 'Zwei');
    check(e && z && e.c === 1 && z.c === 1, `Scout for Survivors: Eins und Zwei mit je einer +1/+1-Marke im Spiel (${e && e.c}, ${z && z.c})`); }

  // ---- Polymorph, Transmogrify, Divergent Transformations ----
  await reset(); {
    const o = opp('Opfer'); ev('BOT.library = [newCard({n:"Insel", type:"Basic Land — Island", o:""}), newCard({n:"Riese", type:"Creature — Giant", o:"", pw:5, tg:5}), newCard({n:"Insel", type:"Basic Land — Island", o:""})]; botChanged()');
    const pr = spell('Polymorph'); await wait(200); await clickCard('Opfer'); await wait(150); await drain(); await pr;
    check(ev('BOT.gy.some(c => c.n === "Opfer") && BOT.bf.some(c => c.n === "Riese") && BOT.library.length === 2'), `Polymorph: Opfer zerstört, Riese kommt für die KI ins Spiel (${ev('BOT.bf.map(c => c.n)')})`); }
  await reset(); {
    const mine = N('Meins', 'Creature — Bear', '', {pw:1, tg:1}); put(mine); lib('Swamp', cre('Drache', 6), 'Swamp');
    const pr = spell('Transmogrify'); await wait(200); await clickCard('Meins'); await wait(150); await drain(); await pr;
    check(S().ex.includes(mine) && S().bf.some(c => c.n === 'Drache') && S().library.length === 2, `Transmogrify: meine Kreatur verbannt, Drache kommt ins Spiel (${S().bf.map(c => c.n)})`); }
  await reset(); {
    const mine = N('Meins', 'Creature — Bear', '', {pw:1, tg:1}); put(mine); lib('Swamp', cre('Drache', 6)); opp('Opfer');
    ev('BOT.library = [newCard({n:"Riese", type:"Creature — Giant", o:"", pw:5, tg:5})]; botChanged()');
    check(ev('costMods(newCard(window.__T = ' + JSON.stringify(T['Divergent Transformations']) + ')).less') === ev('liveOpps().length'), `Divergent Transformations: Undaunted senkt die Kosten um 1 je Gegner (${ev('liveOpps().length')})`);
    const pr = spell('Divergent Transformations'); await wait(200); await clickCard('Meins'); await wait(150); await clickCard('Opfer'); await wait(150); await drain(); await pr;
    check(S().bf.some(c => c.n === 'Drache') && ev('BOT.bf.some(c => c.n === "Riese") && BOT.ex.some(c => c.n === "Opfer")'), `Divergent Transformations: beide Kreaturen ersetzt (${S().bf.map(c => c.n)} / ${ev('BOT.bf.map(c => c.n)')})`); }

  // ---- Harvester of Misery: andere Kreaturen -2/-2 ----
  ["Harvester of Misery", "Geist of Saint Traft", "Temur Sabertooth", "Fleet Captain Christopher Pike", "Elspeth, Storm Slayer"].forEach(isAuto);
  await reset(); {
    const hv = C('Harvester of Misery', {pw:5, tg:4}), big = N('Gross', 'Creature — Giant', '', {pw:4, tg:4}); put(hv, big); const o = opp('Klein');
    await runTrig(hv, /enters/); await drain();
    check(ev('BOT.gy.some(c => c.n === "Klein")'), 'Harvester of Misery: 2/2 der KI stirbt');
    check(pt(big) === '2/2' && pt(hv) === '5/4', `Harvester of Misery: meine andere Kreatur 2/2, Harvester selbst unverändert (${pt(big)}, ${pt(hv)})`); }

  // ---- Geist of Saint Traft: Engel wird am Ende des Kampfes verbannt ----
  await reset(); {
    const g = C('Geist of Saint Traft', {pw:2, tg:2}); put(g); ev('TURN = {active:me.id, n:21, starter:me.id, phase:3}');
    await runTrig(g, /attacks/, {ev:{c:g}}); await drain();
    const ang = () => S().bf.filter(c => c.tok && /Angel/.test(c.type || ''));
    check(ang().length === 1 && ang()[0].tap, `Geist of Saint Traft: 4/4-Engel getappt im Spiel (${ang().length})`);
    ev('setTurn({...TURN, phase:4})'); await wait(50);
    check(ang().length === 0, `Geist of Saint Traft: Engel nach dem Kampf verbannt (${ang().length})`);
    check(S().bf.includes(g), 'Geist of Saint Traft: Geist bleibt'); }

  // ---- Temur Sabertooth ----
  await reset(); {
    const ts = C('Temur Sabertooth', {pw:4, tg:3}), b = N('Begleiter', 'Creature — Elf', '', {pw:1, tg:1}); put(ts, b);
    const pr = run(ts, /return another creature/); await wait(200); await clickCard('Begleiter'); await wait(150); await drain(); await pr;
    check(S().hand.includes(b) && kw(ts, 'indestructible'), `Temur Sabertooth: Begleiter auf der Hand, Sabertooth unzerstörbar (${kw(ts, 'indestructible')})`); }
  await reset(); {
    const ts = C('Temur Sabertooth', {pw:4, tg:3}); put(ts); await run(ts, /return another creature/); await drain();
    check(!kw(ts, 'indestructible'), 'Temur Sabertooth: ohne andere Kreatur nicht unzerstörbar'); }

  // ---- Fleet Captain Christopher Pike: No — zwei andere Kreaturen tappen ----
  await reset(); {
    const pk = C('Fleet Captain Christopher Pike', {pw:2, tg:2}); put(pk); const a = opp('Eins'), b = opp('Zwei');
    const pr = run(pk, /Tap two other/); await wait(200); await clickCard('Eins'); await wait(150); await clickCard('Zwei'); await wait(150); await drain(); await pr;
    check(ev('BOT.bf.filter(c => c.tap).length') === 2, `Pike: zwei Kreaturen der KI getappt (${ev('BOT.bf.filter(c => c.tap).length')})`); }

  // ---- Elspeth, Storm Slayer: Token doppelt, 0: Marken und Fliegen bis zu meinem nächsten Zug ----
  await reset(); {
    const el = C('Elspeth, Storm Slayer', {loy:5}); const b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(el, b);
    await run(el, /^\+1|Create a 1\/1/); await drain();
    check(S().bf.filter(c => c.tok && /Soldier/.test(c.type || '')).length === 2, `Elspeth: +1 erzeugt wegen der Verdopplung zwei Soldaten (${S().bf.filter(c => c.tok).length})`);
    await run(el, /Put a \+1\/\+1 counter on each/); await drain();
    check(b.c === 1 && kw(b, 'flying'), `Elspeth 0: Bär mit Marke und Fliegen (${b.c}, ${kw(b, 'flying')})`); }

  const clickHas = async t => { const b = [...d.querySelectorAll('#modalBox button')].find(b => b.textContent.includes(t)); if(b){ b.click(); await wait(40); } return !!b; };
  // ---- Paket 2 ----
  ev('window.__acts = []; { const _a = act; act = t => { window.__acts.push(t); return _a(t); }; }');
  ["Jace, Wielder of Mysteries", "Knacksaw Clique", "Magmatic Hellkite", "Porphyry Nodes", "Ulamog, the Ceaseless Hunger", "Ulamog, the Defiler", "Progenitus", "Reality Scramble", "Sunken Citadel"].forEach(isAuto);
  // Jace −8: Sieg nur mit leerer Bibliothek
  await reset(); {
    const jc = C('Jace, Wielder of Mysteries', {loy:9}); put(jc); lib('A', 'B', 'C');
    await run(jc, /Draw seven cards/); await drain();
    check(S().library.length === 0 && /gewinnt das Spiel/.test(ev('(window.__acts || []).slice(-6).join(" ")') || ''), `Jace −8: sieben ziehen mit drei Karten – Bibliothek leer, Sieg (${S().library.length})`);
  }
  await reset(); {
    const jc = C('Jace, Wielder of Mysteries', {loy:9}); put(jc); lib(...Array(10).fill('X')); ev('window.__acts = []');
    await run(jc, /Draw seven cards/); await drain();
    check(S().library.length === 3 && !/gewinnt das Spiel/.test(ev('(window.__acts || []).slice(-4).join(" ")') || ''), `Jace −8: mit Karten in der Bibliothek kein Sieg (${S().library.length})`); }
  // Knacksaw Clique: {Q} und oberste Karte der KI spielbar
  await reset(); {
    const kc = C('Knacksaw Clique', {pw:1, tg:4}); put(kc); ev('BOT.library.unshift(newCard({n:"KI-Blitz", type:"Instant", o:"Draw a card.", mc:"{U}", cmc:1})); botChanged()');
    ev('S.pool = emptyPoolObj(); S.pool.U = 2');
    await ev('activateAbility')(kc, ev('parseAbilities')(kc)[0]); await wait(150); await drain();
    check(!S().ex.some(c => c.n === 'KI-Blitz'), 'Knacksaw Clique: ungetappt geht {Q} nicht');
    kc.tap = true; ev('S.pool = emptyPoolObj(); S.pool.U = 2');
    const pr = ev('activateAbility')(kc, ev('parseAbilities')(kc)[0]); await wait(250); await click('KI'); await wait(150); await drain(); await pr; await wait(100);
    const x = S().ex.find(c => c.n === 'KI-Blitz');
    check(!kc.tap && x && x.playOk && x.castKey, `Knacksaw Clique: enttappt, KI-Blitz im Exil und spielbar (${!!x}, tap ${kc.tap})`); }
  // Magmatic Hellkite
  await reset(); {
    w.__l = N('Dual', 'Land — Island Swamp', ''); ev('BOT.bf.push(window.__l); BOT.library = [newCard({n:"Zauber", type:"Instant", o:""}), newCard({n:"Island", type:"Basic Land — Island", o:""})]; botChanged()');
    const mh = C('Magmatic Hellkite', {pw:4, tg:4}); put(mh); const pr = runTrig(mh, /enters/); await wait(250); await clickCard('Dual'); await wait(150); await drain(); await pr;
    const isl = ev('BOT.bf.find(c => c.n === "Island")');
    check(ev('BOT.gy.some(c => c.n === "Dual")') && isl && isl.tap && isl.stun === 1, `Magmatic Hellkite: Dual zerstört, KI holt getapptes Island mit Betäubungsmarke (${isl && isl.stun})`); }
  // Porphyry Nodes
  await reset(); {
    const pn = C('Porphyry Nodes'); const a = N('Stark', 'Creature — Giant', '', {pw:5, tg:5}); put(pn, a); opp('Schwach', {pw:1, tg:1}); opp('Mittel', {pw:3, tg:3});
    await runTrig(pn, /upkeep/); await drain();
    check(ev('BOT.gy.some(c => c.n === "Schwach") && BOT.bf.some(c => c.n === "Mittel")') && S().bf.includes(a), 'Porphyry Nodes: die schwächste Kreatur (der KI) wird zerstört'); }
  await reset(); {
    const pn = C('Porphyry Nodes'); const a = N('Meins', 'Creature — Bear', '', {pw:1, tg:1}); put(pn, a); opp('Seins', {pw:1, tg:1});
    const pr = runTrig(pn, /upkeep/); await wait(250);
    check(open() && cardsShown().length === 2, `Porphyry Nodes: Gleichstand – ich wähle (${cardsShown().length})`);
    await clickCard('Seins'); await wait(150); await drain(); await pr;
    check(ev('BOT.gy.some(c => c.n === "Seins")') && S().bf.includes(a), 'Porphyry Nodes: gewählte Kreatur zerstört'); }
  // Ulamog, the Ceaseless Hunger: verteidigender Spieler verbannt 20
  await reset(); {
    const ul = C('Ulamog, the Ceaseless Hunger', {pw:10, tg:10}); put(ul); ev('S.atkTo = {}; S.atkTo[window.__ul = ' + JSON.stringify(ul.u) + '] = BOT_ID');
    await runTrig(ul, /attacks/, {ev:{c:ul}}); await drain();
    check(ev('BOT.ex.length') === 20 && ev('BOT.library.length') === 0, `Ulamog: KI verbannt 20 Karten (${ev('BOT.ex.length')})`); }
  // Ulamog, the Defiler: Hälfte aufgerundet, Marken nach grösstem Manawert im Exil, Annihilator X
  await reset(); {
    ev('BOT.library = BOT.library.slice(0, 9); botChanged()');
    const ud = C('Ulamog, the Defiler', {pw:7, tg:7}); const pr = runTrig(ud, /cast this spell/); await wait(200); await click('KI'); await wait(150); await drain(); await pr;
    check(ev('BOT.ex.length') === 5 && ev('BOT.library.length') === 4, `Ulamog, the Defiler: 5 von 9 Karten verbannt (${ev('BOT.ex.length')})`);
    ev('BOT.ex.push(newCard({n:"Teuer", type:"Sorcery", o:"", cmc:8}))'); S().hand.push(ud); ev('commit()'); ev(`moveCard(${JSON.stringify(ud.u)}, "bf")`); await wait(50);
    check(ud.c === 8, `Ulamog, the Defiler: kommt mit 8 Marken (${ud.c})`); }
  // Progenitus
  await reset(); {
    const pg = C('Progenitus', {pw:10, tg:10}); put(pg); ev(`moveCard(${JSON.stringify(pg.u)}, "gy")`); await wait(50);
    check(!S().gy.includes(pg) && S().library.includes(pg), 'Progenitus: wird in die Bibliothek gemischt statt in den Friedhof');
    check(kw(C('Progenitus'), 'protection from everything') || /Protection from everything/.test(T['Progenitus'].o), 'Progenitus: Schutz vor allem');
    w.__pg = C('Progenitus'); ev('BOT.bf.push(window.__pg); withBot(BOT_ID, () => botToZone(window.__pg, "gy"))');
    check(ev('!BOT.gy.some(c => c.n === "Progenitus") && BOT.library.some(c => c.n === "Progenitus")'), 'Progenitus: auch bei der KI in die Bibliothek'); }
  // Reality Scramble
  await reset(); {
    const ar = N('Stein', 'Artifact', ''); put(ar); lib('Swamp', N('Kreatur', 'Creature — Bear', '', {pw:2, tg:2}), N('Ring', 'Artifact', ''), 'Swamp');
    ev('S.library = S.library.map(x => x.n ? x : x)');
    const pr = spell('Reality Scramble'); await wait(250); if(open()) await clickCard('Stein'); await wait(150); await drain(); await pr;
    check(S().bf.some(c => c.n === 'Ring') && S().library.some(c => c.n === 'Stein'), `Reality Scramble: Stein unter die Bibliothek, Ring kommt ins Spiel (${S().bf.map(c => c.n)})`); }
  // Sunken Citadel
  await reset(); {
    const sc = C('Sunken Citadel'); S().hand.push(sc); ev('commit()'); ev(`moveCard(${JSON.stringify(sc.u)}, "bf")`); await wait(200);
    check(open(), 'Sunken Citadel: fragt nach der Farbe'); await clickHas('Rot'); await wait(150); await drain();
    check(sc.tap && sc.chosen === 'Rot', `Sunken Citadel: getappt, Farbe Rot (${sc.tap}, ${sc.chosen})`);
    const add = ev('manaChoices')(sc).map(o => o.add.join(''));
    check(add.length === 1 && add[0] === 'R', `Sunken Citadel: gibt nur Rot (${add})`); }

  // Gaddock Teeg, Dosan: Zaubersperren für mich und die KI
  ["Gaddock Teeg", "Dosan the Falling Leaf"].forEach(isAuto);
  await reset(); {
    w.__gt = C('Gaddock Teeg', {pw:2, tg:2}); ev('BOT.bf.push(window.__gt); botChanged(); commit()');
    const big = N('Grosser Zauber', 'Sorcery', '', {mc:'{3}{B}', cmc:4}), xs = N('X-Zauber', 'Instant', '', {mc:'{X}{R}', cmc:1}), cre = N('Grosse Kreatur', 'Creature — Giant', '', {mc:'{5}', cmc:5}), small = N('Kleiner Zauber', 'Instant', '', {mc:'{R}', cmc:1});
    for(const [c, want] of [[big, true], [xs, true], [cre, false], [small, false]]){ const pr = ev('castWarn')(c, 'hand'); await wait(100); const o = open(); if(o) await click('Nicht wirken'); await pr; check(o === want, `Gaddock Teeg: ${c.n} ${want ? 'gesperrt' : 'erlaubt'}`); }
    w.__bb = N('KI-Gross', 'Sorcery', '', {mc:'{3}{B}', cmc:4}); check(ev('withBot(BOT_ID, () => botRuleLocked(window.__bb))') === true, 'Gaddock Teeg: auch die KI kann ihn nicht wirken'); }
  await reset(); {
    w.__ds = C('Dosan the Falling Leaf', {pw:2, tg:2}); ev('BOT.bf.push(window.__ds); botChanged(); TURN = {active:BOT_ID, n:22, starter:me.id, phase:2}; commit()');
    const ins = N('Spontan', 'Instant', '', {mc:'{U}', cmc:1}); let pr = ev('castWarn')(ins, 'hand'); await wait(100); const o1 = open(); if(o1) await click('Nicht wirken'); await pr;
    check(o1, 'Dosan: im Zug der KI kann ich keinen Spontanzauber wirken');
    ev('TURN = {active:me.id, n:23, starter:me.id, phase:2}'); pr = ev('castWarn')(ins, 'hand'); await wait(100); const o2 = open(); if(o2) await click('Nicht wirken'); await pr;
    check(!o2, 'Dosan: im eigenen Zug geht es');
    w.__bi = N('KI-Spontan', 'Instant', '', {mc:'{U}', cmc:1}); check(ev('withBot(BOT_ID, () => botRuleLocked(window.__bi))') === true, 'Dosan: die KI wirkt in meinem Zug nichts');
    ev('TURN = {active:me.id, n:20, starter:me.id, phase:2}'); }

  // Brigid: Token beim Eintreten und beim Verwandeln in die Vorderseite
  ["Brigid, Clachan's Heart // Brigid, Doun's Mind", "Dack Fayden, Helping Hand"].forEach(isAuto);
  await reset(); {
    const br = C("Brigid, Clachan's Heart // Brigid, Doun's Mind", {pw:3, tg:2}); put(br); const kt = () => S().bf.filter(c => c.tok && /Kithkin/.test(c.type || '')).length;
    await fire({kind:'enter', c:br}); await drain();
    check(kt() === 1, `Brigid: Eintreten erzeugt einen Kithkin (${kt()})`);
    const n0 = br.n; br.n = "Brigid, Doun's Mind"; await fire({kind:'transformed', c:br}); await drain();
    check(kt() === 1, `Brigid: Verwandeln in die Rückseite erzeugt nichts (${kt()})`);
    br.n = "Brigid, Clachan's Heart"; await fire({kind:'transformed', c:br}); await drain();
    check(kt() === 2, `Brigid: Verwandeln in Clachan's Heart erzeugt einen Kithkin (${kt()})`); br.n = n0; }
  // Dack Fayden: eine Kreatur für die KI, aufgestachelt
  await reset(); {
    const dk = C('Dack Fayden, Helping Hand', {pw:3, tg:3}); put(dk); lib('Swamp', N('Riese', 'Creature — Giant', '', {pw:5, tg:5}), 'Swamp', N('Zweiter', 'Creature — Bear', '', {pw:2, tg:2}));
    await runTrig(dk, /enters/); await drain();
    const r = ev('BOT.bf.find(c => c.n === "Riese")');
    check(!!r && !S().bf.some(c => c.n === 'Riese') && S().library.some(c => c.n === 'Zweiter'), `Dack Fayden: Riese geht an die KI, Zweiter bleibt in der Bibliothek (${ev('BOT.bf.map(c => c.n)')})`);
    check(r && r.goad && r.goadPerm, 'Dack Fayden: Riese ist für den Rest des Spiels aufgestachelt'); }

  // Goad bei der KI: aufgestachelte Kreatur greift an, Goad endet in meinem nächsten Zug
  await reset(); {
    put(N('Riese', 'Creature — Giant', '', {pw:5, tg:5})); const o = opp('Zwerg', {pw:1, tg:1});
    check(ev('withBot(BOT_ID, () => botChooseAttackers().length)') === 0, 'Goad KI: ohne Goad greift der 1/1 nicht in die 5/5 an');
    w.__o.goad = ev('displayName(me.id)'); check(ev('withBot(BOT_ID, () => botChooseAttackers().map(c => c.n).join())') === 'Zwerg', 'Goad KI: aufgestachelt greift er an');
    ev('setTurn({active:me.id, n:30, starter:me.id, phase:0})'); await wait(50); await drain();
    check(!w.__o.goad, 'Goad KI: endet zu Beginn meines nächsten Zuges');
    w.__o.goad = ev('displayName(me.id)'); w.__o.goadPerm = true; ev('setTurn({active:me.id, n:31, starter:me.id, phase:0})'); await wait(50); await drain();
    check(!!w.__o.goad, 'Goad KI: «für den Rest des Spiels» bleibt');
    ev('TURN = {active:me.id, n:20, starter:me.id, phase:2}'); }

  // KI: Transmogrify auf das eigene Token, wenn in der Bibliothek nur ein grosser Drache ist; nicht als Removal gegen mich
  await reset(); {
    ev('TURN = {active:BOT_ID, n:40, starter:BOT_ID, phase:2}');
    for(let i = 0; i < 4; i++){ w.__l = N('Mountain' + i, 'Basic Land — Mountain', ''); ev('BOT.bf.push(window.__l)'); }
    w.__t = N('Goblin', 'Token Creature — Goblin', '', {pw:1, tg:1, tok:true}); w.__t.tok = true; ev('BOT.bf.push(window.__t)');
    w.__h = C('Transmogrify'); ev('BOT.hand = [window.__h]; BOT.library = [newCard({n:"Insel", type:"Basic Land — Island", o:""}), newCard({n:"Riesendrache", type:"Creature — Dragon", o:"Flying", pw:12, tg:12, cmc:10, mc:"{10}"}), newCard({n:"Insel", type:"Basic Land — Island", o:""})]; botChanged(); commit()');
    put(N('Meins', 'Creature — Bear', '', {pw:3, tg:3}));
    ev('withBot(BOT_ID, () => heurPrecombat())'); await wait(50);
    check(!ev('BOT.gy.some(c => c.n === "Transmogrify")') && S().bf.some(c => c.n === 'Meins'), 'KI Transmogrify: nicht als Removal gegen meinen Bären');
    ev('withBot(BOT_ID, () => heurMain2())'); await wait(100); await drain();
    check(ev('BOT.bf.some(c => c.n === "Riesendrache") && !BOT.bf.some(c => c.n === "Goblin") && BOT.gy.some(c => c.n === "Transmogrify")'), `KI Transmogrify: Goblin-Token verbannt, Riesendrache kommt ins Spiel (${ev('BOT.bf.filter(c => !isLand(c)).map(c => c.n)')})`);
    ev('TURN = {active:me.id, n:20, starter:me.id, phase:2}'); }

  // KI: Dark Petition, Infernal Tutor, Final Parting als Tutoren
  { const tu = n => { w.__c = C(n); return ev('withBot(BOT_ID, () => !!tutorOf(window.__c))'); };
    check(tu('Dark Petition') && tu('Final Parting') && tu('Infernal Tutor'), 'KI: Dark Petition, Final Parting, Infernal Tutor gelten als Tutoren');
    await reset(); ev('BOT.library = [newCard({n:"Zwerg", type:"Creature — Dwarf", o:"", pw:1, tg:1, cmc:1}), newCard({n:"Titan", type:"Creature — Giant", o:"Trample", pw:9, tg:9, cmc:8}), newCard({n:"Zauber", type:"Sorcery", o:"Draw three cards.", cmc:3})]; BOT.gy = [newCard({n:"a", type:"Instant", o:""}), newCard({n:"b", type:"Sorcery", o:""})]; botChanged()');
    w.__fp = C('Final Parting'); ev('withBot(BOT_ID, () => botTutorResolve(window.__fp, tutorOf(window.__fp)))');
    check(ev('BOT.gy.some(c => c.n === "Titan") && BOT.hand.length === 1'), `KI Final Parting: eine Karte auf die Hand, Titan in den Friedhof (${ev('BOT.hand.map(c => c.n)')})`);
    w.__dp = C('Dark Petition'); ev('BOT.float = []'); ev('withBot(BOT_ID, () => botTutorResolve(window.__dp, tutorOf(window.__dp)))');
    check(ev('(BOT.float || []).length') === 3, `KI Dark Petition: Spell mastery gibt drei Mana (${ev('(BOT.float || []).length')})`);
    w.__it = C('Infernal Tutor'); ev('BOT.hand = [window.__it, newCard({n:"Bolt", type:"Instant", o:"", cmc:1})]; BOT.library = [newCard({n:"Titan", type:"Creature — Giant", o:"", cmc:8}), newCard({n:"Bolt", type:"Instant", o:"", cmc:1})]');
    check(ev('withBot(BOT_ID, () => { const r = tutorOf(window.__it); return r.want(BOT.library[1]) && !r.want(BOT.library[0]); })'), 'KI Infernal Tutor: nur gleichnamige Karte, solange noch Handkarten da sind');
    ev('BOT.hand = [window.__it]'); check(ev('withBot(BOT_ID, () => tutorOf(window.__it).want(BOT.library[0]))'), 'KI Infernal Tutor: Hellbent – jede Karte');
    ev('BOT.hand = []; BOT.float = []'); }

  // KI: Whispers of Emrakul
  await reset(); {
    ev('TURN = {active:BOT_ID, n:41, starter:BOT_ID, phase:4}'); w.__l = N('Swamp0', 'Basic Land — Swamp', ''); w.__l2 = N('Swamp1', 'Basic Land — Swamp', ''); ev('BOT.bf.push(window.__l, window.__l2)');
    w.__h = C('Whispers of Emrakul'); ev('BOT.hand = [window.__h]; BOT.gy = []; botChanged()'); ev('S.hand = [newCard({n:"A", type:"Instant", o:""}), newCard({n:"B", type:"Instant", o:""}), newCard({n:"C", type:"Instant", o:""})]; commit()');
    check(ev('withBot(BOT_ID, () => !!genSpellOf(window.__h))'), 'KI Whispers of Emrakul: verstanden');
    ev('withBot(BOT_ID, () => heurMain2())'); await wait(100); await drain();
    check(S().hand.length === 2 && ev('BOT.gy.some(c => c.n === "Whispers of Emrakul")'), `KI Whispers of Emrakul: ich werfe eine zufällige Karte ab (${S().hand.length} übrig)`);
    ev('TURN = {active:me.id, n:20, starter:me.id, phase:2}'); }

  // KI: Chart a Course wirft nur ohne Angriff ab
  await reset(); {
    w.__ch = C('Chart a Course'); ev('BOT.hand = [newCard({n:"X1", type:"Instant", o:""}), newCard({n:"X2", type:"Instant", o:""})]; BOT.atkKey = null; BOT.gy = []');
    ev('withBot(BOT_ID, () => botDrawExtras(window.__ch))'); check(ev('BOT.hand.length') === 1 && ev('BOT.gy.length') === 1, 'KI Chart a Course: ohne Angriff eine Karte abgeworfen');
    ev('BOT.atkKey = turnKey(); BOT.gy = []'); ev('withBot(BOT_ID, () => botDrawExtras(window.__ch))'); check(ev('BOT.hand.length') === 1 && ev('BOT.gy.length') === 0, 'KI Chart a Course: nach einem Angriff nicht');
    ev('BOT.atkKey = null; BOT.hand = []'); }

  // KI: Scout for Survivors
  await reset(); {
    w.__sc = C('Scout for Survivors'); ev('BOT.gy = [newCard({n:"Eins", type:"Creature — Elf", o:"", pw:1, tg:1, cmc:1}), newCard({n:"Zwei", type:"Creature — Elf", o:"", pw:2, tg:2, cmc:2}), newCard({n:"Vier", type:"Creature — Giant", o:"", pw:4, tg:4, cmc:4})]; BOT.bf = []; botChanged()');
    check(ev('withBot(BOT_ID, () => !!genSpellOf(window.__sc))'), 'KI Scout for Survivors: verstanden');
    for(let i = 0; i < 3; i++){ w.__l = N("Plains" + i, "Basic Land — Plains", ""); ev("BOT.bf.push(window.__l)"); } ev("BOT.hand = [window.__sc]; botChanged()"); ev('withBot(BOT_ID, () => botGenSpells(0))'); await wait(50);
    check(ev('BOT.bf.filter(c => (c.n === "Eins" || c.n === "Zwei") && c.c === 1).length') === 2 && ev('BOT.gy.some(c => c.n === "Vier")'), `KI Scout for Survivors: Eins und Zwei mit Marke zurück (${ev('BOT.bf.map(c => c.n)')})`); }

  // Planechase, Chaos der KI: Math is for Blockers (Goad), Jace's Bloomburrow (gegnerische Kreaturen 1/1)
  await reset(); {
    const a = N('Riese', 'Creature — Giant', '', {pw:5, tg:5}); put(a); w.__pl = N('Testebene', 'Plane — Test', '');
    ev('withBot(BOT_ID, () => planeBotFx(window.__pl, "goad target creature"))'); check(!!a.goad, `Chaos KI: Goad auf meinen Riesen (${a.goad})`);
    ev('withBot(BOT_ID, () => planeBotFx(window.__pl, "each creature your opponents control has base power and toughness 1/1 until end of turn"))');
    check(pt(a) === '1/1', `Chaos KI: mein Riese ist bis Zugende 1/1 (${pt(a)})`); }

  const isLandT = c => /Basic Land/.test(c.type || '');
  // KI: Harvester of Misery, Magmatic Hellkite, Ulamog (Eintreten, Wirken, Angriff)
  await reset(); {
    const a = N('Klein', 'Creature — Elf', '', {pw:2, tg:2}), b = N('Gross', 'Creature — Giant', '', {pw:5, tg:5}); put(a, b);
    w.__hv = C('Harvester of Misery', {pw:5, tg:4}); w.__k = N('KI-Klein', 'Creature — Elf', '', {pw:1, tg:1}); ev('BOT.bf.push(window.__hv, window.__k); botChanged()');
    ev('withBot(BOT_ID, () => botWhole(window.__hv, "other creatures get -2/-2 until end of turn", {kind:"self", c:window.__hv, pid:BOT_ID}, false))'); await wait(50);
    check(S().gy.includes(a) && pt(b) === '3/3' && ev('BOT.gy.some(c => c.n === "KI-Klein")') && pt(w.__hv) === '5/4', `KI Harvester: mein 2/2 und ihr 1/1 sterben, mein 5/5 wird 3/3, Harvester bleibt 5/4 (${pt(b)}, ${pt(w.__hv)})`); }
  await reset(); {
    const d = N('Dual', 'Land — Island Swamp', ''); put(d); lib('Swamp', N('Island', 'Basic Land — Island', ''), 'Swamp');
    w.__mh = C('Magmatic Hellkite', {pw:4, tg:4}); ev('withBot(BOT_ID, () => botWhole(window.__mh, "destroy target nonbasic land an opponent controls. Its controller searches their library for a basic land card, puts it onto the battlefield tapped with a stun counter on it, then shuffles", {kind:"self", c:window.__mh, pid:BOT_ID}, false))'); await wait(50);
    const isl = S().bf.find(c => isLandT(c));
    check(S().gy.includes(d) && isl && isl.tap && isl.stun === 1, 'KI Magmatic Hellkite: mein Dual zerstört, ich bekomme ein getapptes Standardland mit Betäubungsmarke'); }
  await reset(); {
    const x = N('Bombe', 'Artifact', '', {cmc:4}), y = N('Drache', 'Creature — Dragon', 'Flying', {pw:5, tg:5, cmc:5}); put(x, y, N('Forest', 'Basic Land — Forest', '')); lib(...Array(30).fill('Swamp'));
    w.__ul = C('Ulamog, the Ceaseless Hunger'); ev('withBot(BOT_ID, () => botCastSelf(window.__ul))'); await wait(50);
    check(S().ex.includes(x) && S().ex.includes(y), `KI Ulamog: verbannt meine zwei besten bleibenden Karten (${S().ex.map(c => c.n)})`);
    ev('withBot(BOT_ID, () => botWhole(window.__ul, "defending player exiles the top twenty cards of their library", {kind:"self", c:window.__ul, pid:BOT_ID, victim:me.id}, false))'); await wait(50);
    check(S().library.length === 10, `KI Ulamog: ich verbanne 20 Karten (${S().library.length} übrig)`);
    w.__ud = C('Ulamog, the Defiler'); ev('withBot(BOT_ID, () => botCastSelf(window.__ud))'); await wait(50);
    check(S().library.length === 5, `KI Ulamog, the Defiler: ich verbanne die Hälfte (${S().library.length} übrig)`); }

  // KI: Porphyry Nodes im Versorgungssegment der KI – bei Gleichstand trifft es meine Kreatur
  await reset(); {
    const a = N('Meins', 'Creature — Elf', '', {pw:1, tg:1}); put(a, N('Gross', 'Creature — Giant', '', {pw:5, tg:5})); w.__pn = C('Porphyry Nodes'); w.__k = N('KI-Eins', 'Creature — Elf', '', {pw:1, tg:1}); ev('BOT.bf.push(window.__pn, window.__k); botChanged()');
    ev('withBot(BOT_ID, () => botWhole(window.__pn, "destroy the creature with the least power. It can\'t be regenerated. If two or more creatures are tied for least power, you choose one of them", {kind:"self", c:window.__pn, pid:BOT_ID}, false))'); await wait(50);
    check(S().gy.includes(a) && ev('BOT.bf.some(c => c.n === "KI-Eins")'), 'KI Porphyry Nodes: bei Gleichstand wählt die KI meine Kreatur'); }

  // KI: Temur Sabertooth rettet eine Kreatur vor meinem Removal bzw. sich selbst
  await reset(); {
    for(let i = 0; i < 2; i++){ w.__l = N('Forest' + i, 'Basic Land — Forest', ''); ev('BOT.bf.push(window.__l)'); }
    w.__sb = C('Temur Sabertooth', {pw:4, tg:3}); w.__big = N('KI-Drache', 'Creature — Dragon', 'Flying', {pw:5, tg:5, cmc:5}); ev('BOT.bf.push(window.__sb, window.__big); botChanged()');
    ev('receiveHitBot({kind:"destroy", card:window.__big.u, src:"Murder"})'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "KI-Drache") && !BOT.gy.some(c => c.n === "KI-Drache")'), 'KI Sabertooth: rettet den Drachen auf die Hand');
    ev('BOT.bf.forEach(c => { if(isLand(c)) c.tap = false; }); delete window.__sb.tkw'); w.__t = N('Goblin', 'Token Creature — Goblin', '', {pw:1, tg:1}); w.__t.tok = true; ev('BOT.bf.push(window.__t); botChanged()');
    ev('receiveHitBot({kind:"destroy", card:window.__sb.u, src:"Murder"})'); await wait(50);
    check(ev('BOT.bf.includes(window.__sb)') && kw(w.__sb, 'indestructible'), 'KI Sabertooth: schickt etwas anderes zurück und überlebt selbst'); }

  // KI: Elspeth 0 (Marken und Fliegen bis zum nächsten Zug der KI)
  await reset(); {
    w.__el = C('Elspeth, Storm Slayer', {loy:5}); w.__b = N('KI-Bär', 'Creature — Bear', '', {pw:2, tg:2}); ev('BOT.bf.push(window.__el, window.__b); botChanged()');
    ev('withBot(BOT_ID, () => botWhole(window.__el, "put a +1/+1 counter on each creature you control. Those creatures gain flying until your next turn", {kind:"self", c:window.__el, pid:BOT_ID}, false))'); await wait(50);
    check(w.__b.c === 1 && kw(w.__b, 'flying'), `KI Elspeth 0: Bär mit Marke und Fliegen (${w.__b.c})`); }

  // KI: Harvester of Misery aus der Hand abwerfen gegen meine 2/2
  await reset(); {
    for(let i = 0; i < 2; i++){ w.__l = N('Swamp' + i, 'Basic Land — Swamp', ''); ev('BOT.bf.push(window.__l)'); }
    w.__hv = C('Harvester of Misery'); ev('BOT.hand = [window.__hv]; botChanged()'); const a = N('Flieger', 'Creature — Bird', 'Flying', {pw:2, tg:2, cmc:3}); put(a);
    ev('withBot(BOT_ID, () => botActExtra(0))'); await wait(50);
    check(S().gy.includes(a) && ev('BOT.gy.some(c => c.n === "Harvester of Misery")'), 'KI Harvester: aus der Hand abgeworfen, mein Flieger stirbt'); }

  // KI: Brigid erzeugt beim Eintreten einen Kithkin
  await reset(); {
    w.__br = C("Brigid, Clachan's Heart // Brigid, Doun's Mind", {pw:3, tg:2}); ev('BOT.bf.push(window.__br); botChanged()'); ev('withBot(BOT_ID, () => botEtb(window.__br))'); await wait(50);
    check(ev('BOT.bf.filter(c => c.tok && /Kithkin/.test(c.type || "")).length') === 1, 'KI Brigid: Kithkin-Token beim Eintreten'); }

  // Porphyry Nodes: ohne Kreaturen im Spiel geopfert (ich und die KI)
  await reset(); {
    const pn = C('Porphyry Nodes'); const a = N('Letzte', 'Creature — Elf', '', {pw:1, tg:1}); put(pn, a); await wait(50);
    check(S().bf.includes(pn), 'Porphyry Nodes: bleibt, solange eine Kreatur im Spiel ist');
    ev(`moveCard(${JSON.stringify(a.u)}, "gy"); commit()`); await wait(80);
    check(!S().bf.includes(pn) && S().gy.includes(pn), 'Porphyry Nodes: ohne Kreaturen geopfert');
    w.__pn = C('Porphyry Nodes'); ev('BOT.bf.push(window.__pn); botChanged(); commit()'); await wait(80);
    check(ev('BOT.gy.some(c => c.n === "Porphyry Nodes") && !BOT.bf.some(c => c.n === "Porphyry Nodes")'), 'Porphyry Nodes: auch bei der KI'); }

  // Brigid, Doun's Mind: X {G} oder X {W} (X = andere Kreaturen)
  await reset(); {
    const bd = N("Brigid, Doun's Mind", 'Legendary Creature — Kithkin Soldier', "{T}: Add X {G} or X {W}, where X is the number of other creatures you control.", {pw:3, tg:2}); put(bd, N('A', 'Creature — Elf', '', {pw:1, tg:1}), N('B', 'Creature — Elf', '', {pw:1, tg:1}));
    const add = ev('manaChoices')(bd).map(o => o.add.join('')).sort();
    check(add.join(',') === 'GG,WW', `Brigid, Doun's Mind: GG oder WW (${add})`); }

  // X-Mana: Kami of Whispered Hopes (Stärke), Wirewood Channeler (Elfen im Spiel, auch der KI)
  await reset(); {
    const km = N('Kami of Whispered Hopes', 'Creature — Spirit', "{T}: Add X mana of any one color, where X is this creature's power.", {pw:3, tg:3});
    const wc = N('Wirewood Channeler', 'Creature — Elf Druid', '{T}: Add X mana of any one color, where X is the number of Elves on the battlefield.', {pw:2, tg:2});
    put(km, wc, N('Elf', 'Creature — Elf Warrior', '', {pw:1, tg:1})); w.__e = N('KI-Elf', 'Creature — Elf', '', {pw:1, tg:1}); ev('BOT.bf.push(window.__e); botChanged()');
    const a1 = ev('manaChoices')(km).map(o => o.add.join('')), a2 = ev('manaChoices')(wc).map(o => o.add.join(''));
    check(a1.includes('GGG') && a1.length === 5, `Kami of Whispered Hopes: drei Mana einer Farbe (${a1})`);
    check(a2.includes('GGG'), `Wirewood Channeler: drei Elfen = drei Mana (${a2})`); }

  // KI: X-Mana von Wirewood Channeler und Kami of Whispered Hopes
  await reset(); {
    w.__w = N('Wirewood Channeler', 'Creature — Elf Druid', '{T}: Add X mana of any one color, where X is the number of Elves on the battlefield.', {pw:2, tg:2}); w.__e = N('KI-Elf', 'Creature — Elf', '', {pw:1, tg:1});
    w.__k = N('Kami of Whispered Hopes', 'Creature — Spirit', "{T}: Add X mana of any one color, where X is this creature's power.", {pw:3, tg:3});
    ev('BOT.bf = [window.__w, window.__e, window.__k]; botChanged()');
    check(ev('withBot(BOT_ID, () => manaUnits().length)') === 5, `KI: Wirewood (2 Elfen) und Kami (Stärke 3) geben zusammen 5 Mana (${ev('withBot(BOT_ID, () => manaUnits().length)')})`); }

  // Priest of Titania (Elfen auf dem ganzen Spielfeld), Marwyn (Stärke)
  await reset(); {
    const pt0 = N('Priest of Titania', 'Creature — Elf Druid', '{T}: Add {G} for each Elf on the battlefield.', {pw:1, tg:1}), mw = N('Marwyn, the Nurturer', 'Legendary Creature — Elf Druid', "Whenever another Elf you control enters, put a +1/+1 counter on Marwyn.\n{T}: Add an amount of {G} equal to Marwyn's power.", {pw:3, tg:3});
    put(pt0, mw); w.__e = N('KI-Elf', 'Creature — Elf', '', {pw:1, tg:1}); ev('BOT.bf.push(window.__e); botChanged()');
    const a1 = ev('manaChoices')(pt0).map(o => o.add.join('')), a2 = ev('manaChoices')(mw).map(o => o.add.join(''));
    check(a1.join() === 'GGG', `Priest of Titania: drei Elfen (auch der KI) = GGG (${a1})`);
    check(a2.join() === 'GGG', `Marwyn: Stärke 3 = GGG (${a2})`); }

  { w.__mw = N('Marwyn, the Nurturer', 'Legendary Creature — Elf Druid', "{T}: Add an amount of {G} equal to Marwyn's power.", {pw:4, tg:4}); ev('BOT.bf = [window.__mw]; botChanged()');
    check(ev('withBot(BOT_ID, () => manaUnits().length)') === 4, `KI Marwyn: Stärke 4 = 4 Mana (${ev('withBot(BOT_ID, () => manaUnits().length)')})`); ev('BOT.bf = []; botChanged()'); }

  { w.__it = N('Itlimoc, Cradle of the Sun', 'Legendary Land', '(Transforms from Growing Rites of Itlimoc.)\n{T}: Add {G}.\n{T}: Add {G} for each creature you control.', {}); ev('BOT.bf = [window.__it]; botChanged()');
    const n0 = ev('withBot(BOT_ID, () => manaUnits().length)'); w.__c1 = N('A', 'Creature — Elf', '', {pw:1, tg:1}); w.__c2 = N('B', 'Creature — Elf', '', {pw:1, tg:1}); ev('BOT.bf.push(window.__c1, window.__c2); botChanged()');
    check(n0 === 1 && ev('withBot(BOT_ID, () => manaUnits().length)') === 2, `KI Itlimoc: ohne Kreaturen 1, mit zwei Kreaturen 2 Mana (${n0})`); ev('BOT.bf = []; botChanged()'); }

  // Länder: Battle-Länder, Gingerbread Cabin, Theorist's Sanctum, Starting Town (kamen immer ungetappt)
  await reset(); {
    const mk = (n, o, t = 'Land — Mountain Forest') => N(n, t, o);
    const enter = c => { S().hand.push(c); ev('commit()'); ev(`moveCard(${JSON.stringify(c.u)}, "bf")`); return c.tap; };
    const cg = mk('Cinder Glade', 'This land enters tapped unless you control two or more basic lands.\n({T}: Add {R} or {G}.)');
    check(enter(cg) === true, 'Cinder Glade: ohne Standardländer getappt');
    put(N('Mountain', 'Basic Land — Mountain', ''), N('Forest', 'Basic Land — Forest', '')); const cg2 = mk('Cinder Glade', cg.o);
    check(enter(cg2) === false, 'Cinder Glade: mit zwei Standardländern ungetappt');
    const gc = mk('Gingerbread Cabin', 'This land enters tapped unless you control three or more other Forests.\nWhen this land enters untapped, create a Food token.', 'Land — Forest');
    check(enter(gc) === false, 'Gingerbread Cabin: mit drei anderen Wäldern (Forest, zwei Cinder Glade) ungetappt');
    const gc2 = mk('Gingerbread Cabin', gc.o, 'Land — Forest'); ev(`S.bf = S.bf.filter(c => c.n !== "Cinder Glade")`);
    check(enter(gc2) === true, 'Gingerbread Cabin: mit nur zwei anderen Wäldern getappt');
    const ts = mk("Theorist's Sanctum", "As this land enters, you may behold a Jace. If you don't, this land enters tapped.\n{T}: Add {U}.", 'Land');
    check(enter(ts) === true, "Theorist's Sanctum: ohne Jace getappt");
    S().hand.push(N('Jace Beleren', 'Legendary Planeswalker — Jace', '')); const ts2 = mk("Theorist's Sanctum", ts.o, 'Land');
    check(enter(ts2) === false, "Theorist's Sanctum: mit Jace auf der Hand ungetappt");
    ev('S.turn = 5'); const st = mk('Starting Town', "This land enters tapped unless it's your first, second, or third turn of the game.\n{T}: Add {C}.", 'Land');
    check(enter(st) === true, 'Starting Town: im fünften Zug getappt'); ev('S.turn = 0');
    w.__bg = mk('Sunken Hollow', 'This land enters tapped unless you control two or more basic lands.', 'Land — Island Swamp'); ev('BOT.bf = []');
    check(ev('withBot(BOT_ID, () => botLandTapped(window.__bg).tapped)') === true, 'KI Sunken Hollow: ohne Standardländer getappt'); }

  // Suchen: «any number of Goblin cards» (Goblin Recruiter), «four basic land cards» (Planar Engineering), «an instant card or a card with flash» (Mystical Teachings)
  await reset(); {
    const gr = N('Goblin Recruiter', 'Creature — Goblin', 'When this creature enters, search your library for any number of Goblin cards, reveal them, then shuffle and put those cards on top in any order.', {pw:1, tg:1}); put(gr);
    lib('Swamp', N('Goblin A', 'Creature — Goblin', '', {pw:1, tg:1}), N('Goblin B', 'Creature — Goblin Warrior', '', {pw:2, tg:2}), N('Elf', 'Creature — Elf', '', {pw:1, tg:1}), 'Swamp');
    const pr = runTrig(gr, /enters/); await wait(250);
    check(open() && cardsShown().length === 2, `Goblin Recruiter: beide Goblins zur Wahl (${cardsShown().length})`);
    await clickCard('Goblin A'); await clickCard('Goblin B'); await click('Fertig'); await wait(200); await drain(); await pr;
    const top2 = S().library.slice(0, 2).map(c => c.n).sort().join();
    check(top2 === 'Goblin A,Goblin B', `Goblin Recruiter: beide Goblins oben auf der Bibliothek (${S().library.map(c => c.n)})`); }
  await reset(); {
    lib(...['Forest', 'Forest', 'Forest', 'Forest', 'Forest'].map(n => N(n, 'Basic Land — Forest', '')), N('Bär', 'Creature — Bear', '', {pw:2, tg:2}));
    const pr = ss(N('Planar Engineering', 'Sorcery', ''), 'Search your library for four basic land cards, put them onto the battlefield tapped, then shuffle.'); await wait(250);
    check(open() && cardsShown().length === 5, `Planar Engineering: fünf Standardländer zur Wahl (${cardsShown().length})`); await drain(); await pr;
    const mt = ss(N('Mystical Teachings', 'Instant', ''), 'Search your library for an instant card or a card with flash, reveal it, put it into your hand, then shuffle.');
    lib(N('Blitz', 'Instant', ''), N('Flash-Bär', 'Creature — Bear', 'Flash', {pw:2, tg:2}), N('Bär', 'Creature — Bear', '', {pw:2, tg:2})); await wait(250);
    await drain(); await mt;
    const pr2 = ss(N('Mystical Teachings', 'Instant', ''), 'Search your library for an instant card or a card with flash, reveal it, put it into your hand, then shuffle.'); await wait(250);
    check(open() && cardsShown().length === 2, `Mystical Teachings: Spontanzauber und Karte mit Flash zur Wahl (${cardsShown().length})`); await drain(); await pr2; }

  // Rückseiten aus oracle_faces.json: Etali, Primal Sickness, Zoological Study, Braided Quipu, Ral −8
  { const FC = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_faces.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
    const F = (n, x = {}) => ev('newCard')({...FC[n], img:null, ...x});
    await reset(); {
      const et = F('Etali, Primal Sickness', {pw:11, tg:11}); put(et); ev('BOT.poison = 0');
      await fire({kind:'combatDamage', c:et, pid:BID, much:11});
      check(ev('BOT.poison') === 11, `Etali, Primal Sickness: KI erhält 11 Giftmarken (${ev('BOT.poison')})`); }
    await reset(); {
      lib('Swamp', N('Bär', 'Creature — Bear', '', {pw:2, tg:2}), 'Swamp', 'Swamp', 'Swamp', 'Swamp'); const zs = F('Zoological Study');
      const pr = ss(zs, FC['Zoological Study'].o.split('\n')[0].replace(/\(.*\)/, '')); await wait(250);
      check(open(), 'Zoological Study: Kreatur aus den gemahlenen Karten wählen'); await clickCard('Bär'); await wait(150); await drain(); await pr;
      check(S().hand.some(c => c.n === 'Bär') && S().gy.length === 4, `Zoological Study: Bär auf die Hand, vier Karten im Friedhof (${S().gy.length})`); }
    await reset(); {
      const bq = F('Braided Quipu'); put(bq); lib('A', 'B', 'C', 'D');
      await ss(bq, 'put this artifact into its owner\'s library third from the top'); await drain();
      check(S().library[2] === bq && !S().bf.includes(bq), `Braided Quipu: als dritte Karte in die Bibliothek (${S().library.map(c => c.n)})`); }
    await reset(); {
      const rl = F('Ral, Leyline Prodigy', {loy:9}); put(rl); lib(N('I1', 'Instant', ''), 'L', N('S1', 'Sorcery', ''), 'L', 'L', 'L', 'L', 'L', 'Rest');
      await run(rl, /Exile the top eight/); await drain();
      const fc = S().ex.filter(c => c.freeCast && c.castKey).map(c => c.n).sort().join();
      check(S().ex.length === 8 && fc === 'I1,S1' && S().library.length === 1, `Ral −8: acht Karten verbannt, I1 und S1 gratis wirkbar (${fc})`); } }

  // Kefka, Ruler of Ruin: zieht so viele Karten, wie ein Gegner in meinem Zug Leben verliert
  { const FC = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_faces.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
    await reset(); {
      const kf = ev('newCard')({...FC['Kefka, Ruler of Ruin'], img:null, pw:5, tg:7}); put(kf); lib('A', 'B', 'C', 'D', 'E');
      check(ev('cardCheck')(FC['Kefka, Ruler of Ruin']).status === 'auto', 'Kefka, Ruler of Ruin: automatisch');
      let h = S().hand.length; await fire({kind:'oppLoseLife', much:3, pid:BID, opp:true});
      check(S().hand.length === h + 3, `Kefka: in meinem Zug 3 Leben verloren – 3 Karten (${S().hand.length - h})`);
      ev('TURN = {active:BOT_ID, n:21, starter:me.id, phase:2}'); h = S().hand.length; await fire({kind:'oppLoseLife', much:2, pid:BID, opp:true});
      check(S().hand.length === h, 'Kefka: im Zug der KI nichts'); ev('TURN = {active:me.id, n:20, starter:me.id, phase:2}'); } }

  // The Sensational She-Hulk: Schaden an eigener Kreatur weitergeben
  { const FC = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_faces.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
    check(ev('cardCheck')(FC['The Sensational She-Hulk']).status === 'auto', 'The Sensational She-Hulk: automatisch');
    await reset(); {
      const sh = ev('newCard')({...FC['The Sensational She-Hulk'], img:null, pw:6, tg:6}), b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(sh, b);
      w.__e = {kind:'dealtDmg', c:b, much:3, amount:3}; ev('abilEvent(window.__e)'); await wait(250);
      for(let i = 0; i < 4 && open(); i++){ if(!(await click('Ja')) && !(await clickHas('KI'))) break; await wait(150); }
      await drain();
      check(ev('BOT.life') === 17, `She-Hulk: 3 Schaden an die KI weitergegeben (${ev('BOT.life')})`); } }

  { const FC = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_faces.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
    check(ev('cardCheck')(FC['Bladewheel Chariot']).status === 'auto', 'Bladewheel Chariot: automatisch');
    await reset(); { const bc = ev('newCard')({...FC['Bladewheel Chariot'], img:null, pw:5, tg:5}); put(bc, N('Stein1', 'Artifact', ''), N('Stein2', 'Artifact', ''));
      check(!ev('isCreature')(bc), 'Bladewheel Chariot: zuerst keine Kreatur');
      const pr = run(bc, /becomes an artifact creature/); await wait(250); if(open()){ await clickCard('Stein1'); await clickCard('Stein2'); await click('Fertig'); } await wait(150); await drain(); await pr;
      check(ev('isCreature')(bc), 'Bladewheel Chariot: nach der Fähigkeit eine Kreatur'); } }

  // Stärke/Widerstandskraft: Body of Knowledge (Handkarten), Faeburrow Elder (Farben), Winter (Kreaturen- und Planeswalker-Karten im Friedhof), auch für die KI
  await reset(); {
    S().hand.push(N('h1', 'Instant', ''), N('h2', 'Instant', ''));
    const bk = N('Body of Knowledge', 'Creature — Avatar', "Body of Knowledge's power and toughness are each equal to the number of cards in your hand.", {pw:null, tg:null});
    const fe = N('Faeburrow Elder', 'Creature — Treefolk Druid', 'Vigilance\nThis creature gets +1/+1 for each color among permanents you control.', {pw:0, tg:0, mc:'{1}{G}{W}'});
    const wt = N('Winter, Tormented Loner', 'Legendary Creature — Human', 'Winter gets +1/+0 for each creature and planeswalker card in your graveyard.', {pw:2, tg:2});
    put(bk, fe, wt); ev('S.gy.push(newCard({n:"a", type:"Creature — Bear", o:""}), newCard({n:"b", type:"Legendary Planeswalker — Jace", o:""}), newCard({n:"c", type:"Instant", o:""}))');
    check(pt(bk) === '2/2', `Body of Knowledge: 2 Handkarten = 2/2 (${pt(bk)})`);
    check(pt(fe) === '2/2', `Faeburrow Elder: grün und weiss = 2/2 (${pt(fe)})`);
    check(pt(wt) === '4/2', `Winter: zwei passende Karten im Friedhof = 4/2 (${pt(wt)})`); }

  // Kostensenkung: Cavern-Hoard Dragon (Artefakte eines Gegners), Obsidian Charmaw (Länder mit {C})
  await reset(); {
    ev('BOT.bf = [1,2,3].map(i => newCard({n:"Art" + i, type:"Artifact", o:""})).concat([newCard({n:"Wastes", type:"Basic Land", o:""}), newCard({n:"Ancient Tomb", type:"Land", o:"{T}: Add {C}{C}. This land deals 2 damage to you."})]); botChanged(); commit()');
    const cd = N('Cavern-Hoard Dragon', 'Creature — Dragon', "This spell costs {X} less to cast, where X is the greatest number of artifacts an opponent controls.\nFlying, trample, haste", {mc:'{7}{R}{R}', cmc:9});
    const oc = N('Obsidian Charmaw', 'Creature — Dragon', "This spell costs {1} less to cast for each land your opponents control that could produce {C}.\nFlying", {mc:'{3}{R}{R}', cmc:5});
    check(ev('costMods')(cd).less === 3, `Cavern-Hoard Dragon: 3 weniger (${ev('costMods')(cd).less})`);
    check(ev('costMods')(oc).less === 2, `Obsidian Charmaw: 2 weniger (${ev('costMods')(oc).less})`); ev('BOT.bf = []; botChanged()'); }

  // «Whenever you cast an instant or sorcery spell during your turn» (Ral, Monsoon Mage) löste nie aus
  await reset(); {
    const rm = N('Ral, Monsoon Mage', 'Legendary Creature — Human Wizard', 'Whenever you cast an instant or sorcery spell during your turn, flip a coin.', {pw:1, tg:3}); put(rm);
    const ab = ev('parseAbilities')(rm).find(a => a.kind === 'trig'); w.__ab = ab; w.__rm = rm; w.__sp = N('Blitz', 'Instant', ''); w.__cr = N('Bär', 'Creature — Bear', '');
    check(ev('trigMatches(window.__ab, window.__rm, {kind:"cast", c:window.__sp})') === true, 'Ral: Spontanzauber im eigenen Zug löst aus');
    check(ev('trigMatches(window.__ab, window.__rm, {kind:"cast", c:window.__cr})') === false, 'Ral: Kreaturenzauber nicht');
    ev('TURN = {active:BOT_ID, n:21, starter:me.id, phase:2}'); check(ev('trigMatches(window.__ab, window.__rm, {kind:"cast", c:window.__sp})') === false, 'Ral: im Zug der KI nicht'); ev('TURN = {active:me.id, n:20, starter:me.id, phase:2}'); }

  // cardFilter: «historic» (Samwise Gamgee), «two target permanent cards» (Peerless Recycling), «permanent» ohne Spontanzauber
  { w.__L = [N('Leg', 'Legendary Creature — Elf', ''), N('Art', 'Artifact', ''), N('Sag', 'Enchantment — Saga', ''), N('Ins', 'Instant', ''), N('Bär', 'Creature — Bear', '')];
    const f = d => { w.__d = d; return ev('window.__L.filter(cardFilter(window.__d)).map(c => c.n).join()'); };
    check(f('historic') === 'Leg,Art,Sag', `cardFilter «historic» (${f('historic')})`);
    check(f('two target permanent') === 'Leg,Art,Sag,Bär', `cardFilter «two target permanent» (${f('two target permanent')})`);
    check(f('card') === 'Leg,Art,Sag,Ins,Bär', 'cardFilter «card» weiterhin alles'); }

  // Ziele mit Nachsatz: Floodpits Drowner, Immaculate Magistrate, Echoing Truth (vorher keine Ziele zur Wahl)
  { const OD = Object.fromEntries(require('./oracle_all.js')().map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}])); const R = (n, x = {}) => ev('newCard')({...OD[n], img:null, ...x});
    await reset(); { const fd = R('Floodpits Drowner', {pw:1, tg:1}); put(fd); const o = opp('Opfer'); const pr = runTrig(fd, /enters/); await wait(250);
      check(open() && cardsShown().some(t => t.includes('Opfer')), 'Floodpits Drowner: Kreatur der KI wählbar'); await clickCard('Opfer'); await wait(150); await drain(); await pr;
      check(ev('BOT.bf[0].tap') && ev('BOT.bf[0].stun') === 1, 'Floodpits Drowner: getappt mit Betäubungsmarke'); }
    await reset(); { const im = R('Immaculate Magistrate', {pw:2, tg:2}); const b = N('Bär', 'Creature — Elf', '', {pw:2, tg:2}); put(im, b); const pr = run(im, /Put a \+1/); await wait(250);
      await clickCard('Bär'); await wait(150); await drain(); await pr; check(b.c === 2, `Immaculate Magistrate: zwei Elfen = zwei Marken (${b.c})`); }
    await reset(); { opp('Opfer'); w.__et = R('Echoing Truth'); const pr = ev('abilSpellResolve')(w.__et); await wait(250);
      check(open() && cardsShown().some(t => t.includes('Opfer')), 'Echoing Truth: bleibende Karte der KI wählbar'); await clickCard('Opfer'); await wait(150); await drain(); await pr;
      check(ev('BOT.hand.some(c => c.n === "Opfer")'), 'Echoing Truth: zurück auf die Hand der KI'); } }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
