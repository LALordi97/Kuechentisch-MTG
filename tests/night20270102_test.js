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
  const lib = (...ns) => { w.__l = ns; ev('S.library = window.__l.map(x => typeof x === "string" ? newCard({n:x, type:"Basic Land — Swamp", o:""}) : newCard(x))'); };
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

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
