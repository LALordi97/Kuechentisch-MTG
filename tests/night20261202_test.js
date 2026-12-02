// Nacht 02.12.2026: Karten aus den Top-Decks – Text aus night20261202_cards.json (Scryfall)
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'night20261202_cards.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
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
  const reset = async () => { await wait(80); await drain(); reset0(); await wait(20); };
  const put = (...c) => { S().bf.push(...c); ev('commit()'); };
  const opp = (n, x = {}) => { w.__o = N(n, 'Creature — Bear', '', {pw:2, tg:2, ...x}); ev('BOT.bf.push(window.__o); botChanged(); commit()'); return w.__o; };
  const abil = (c, re) => ev('parseAbilities')(c).find(a => re.test((a.line || '') + ' ' + (a.text || '')));
  const run = async (c, re, ctx = {}) => { const a = abil(c, re); if(!a) throw new Error('Fähigkeit fehlt: ' + c.n + ' ' + re); const pr = ev('runAbility')(c, a, ctx); await wait(150); return pr; };
  const pt = c => `${ev('power')(c)}/${ev('tough')(c)}`;
  const kw = (c, k) => ev('kwHas')(c, k);
  const spell = async (n, x = {}) => { w.__sp = C(n, x); Object.assign(w.__sp, x); const pr = ev('abilSpellResolve')(w.__sp); await wait(200); return pr; };

  const steps = async (src, st, ctx = {}) => { w.__src = src; w.__st = st; w.__ctx = ctx; const pr = ev('runSteps(window.__st, window.__src, window.__ctx)'); await wait(150); return pr; };
  const AUTO = ["Thraben Watcher", "Topiary Stomper", "Toski, Bearer of Secrets", "Twinflame Tyrant", "Urza's Incubator", "Vampire Socialite", "Utopia Sprawl", "The Water Crystal", "Triskaidekaphile", "Twilight Prophet", "Treason of Isengard", "Ultima", "Ugin, the Spirit Dragon", "Twenty-Toed Toad", "Thor, God of Thunder", "The Skullspore Nexus", "The Theorist, Jace Beleren", "Transpose", "Too Greedily, Too Deep", "Trumpeting Carnosaur", "Torch the Tower", "The Unbeatable Squirrel Girl", "Three Tree City", "Ultimate Magic: Holy", "Valakut Exploration", "Tifa, Martial Artist", "The Wise Mothman", "The Ruinous Wrecking Crew", "Umbral Mantle", "The Reaver Cleaver"];
  for(const n of AUTO){ w.__c = T[n]; const st = ev('cardCheck(window.__c).status'); check(st === 'auto', `${n}: automatisch (${st})`); }
  const log = () => $('#log').textContent;

  // Thraben Watcher: andere Nicht-Token +1/+1 und Wachsamkeit, Token nicht; auch bei der KI
  await reset(); { const tw = C('Thraben Watcher', {pw:2, tg:2}); const b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}), tk = N('Geist', 'Creature — Spirit', '', {pw:1, tg:1, tok:true}); put(tw, b, tk);
    check(pt(b) === '3/3' && kw(b, 'vigilance') && pt(tk) === '1/1' && !kw(tk, 'vigilance') && pt(tw) === '2/2', `Thraben Watcher: Bär 3/3 wachsam, Token 1/1 (${pt(b)} ${pt(tk)} ${pt(tw)})`);
    w.__tw = C('Thraben Watcher', {pw:2, tg:2}); ev('BOT.bf.push(window.__tw); botChanged()'); const o = opp('KI-Bär', {pw:2, tg:2});
    check(pt(o) === '3/3' && kw(o, 'vigilance'), `Thraben Watcher (KI): KI-Bär 3/3 wachsam (${pt(o)})`); }
  // Topiary Stomper: erst mit sieben Ländern angreifen/blocken
  await reset(); { const ts = C('Topiary Stomper', {pw:4, tg:4}); put(ts); for(let i = 0; i < 6; i++) put(N('Wald', 'Basic Land — Forest', ''));
    check(ev('auraNoAttack')(ts) && ev('auraNoBlock')(ts), 'Topiary Stomper: mit 6 Ländern kein Angriff/Block');
    put(N('Wald', 'Basic Land — Forest', '')); check(!ev('auraNoAttack')(ts) && !ev('auraNoBlock')(ts), 'Topiary Stomper: mit 7 Ländern frei'); }
  // Toski: muss angreifen (KI und mein Angriffsdialog)
  await reset(); { const k = N('Wicht', 'Creature — Squirrel', 'This creature attacks each combat if able.', {pw:1, tg:1}); w.__k = k; ev('BOT.bf.push(window.__k); botChanged()');
    put(N('Riese', 'Creature — Giant', '', {pw:5, tg:5}));
    check(ev('botChooseAttackers().map(c => c.n).join()') === 'Wicht', `Toski-Regel: KI greift mit dem 1/1 trotz 5/5-Blocker an (${ev('botChooseAttackers().map(c => c.n).join()')})`);
    const to = C('Toski, Bearer of Secrets', {pw:1, tg:1}); put(to); ev('openAttackDialog()'); await wait(50);
    const lab = [...d.querySelectorAll('#modalBox label')].find(l => l.textContent.includes('muss angreifen'));
    check(!!lab && lab.querySelector('input').checked, 'Toski: im Angriffsdialog schon angekreuzt'); ev('closeModal()'); }
  // Twinflame Tyrant: Schaden an Gegner doppelt
  await reset(); { check(ev('giselaDmg(3, true)') === 3, 'ohne Twinflame Tyrant: 3 Schaden'); put(C('Twinflame Tyrant', {pw:3, tg:5})); check(ev('giselaDmg(3, true)') === 6 && ev('giselaDmg(3, false)') === 3, 'Twinflame Tyrant: 6 an Gegner, an mich weiter 3'); }
  // Urza's Incubator: Kreaturen des gewählten Typs {2} billiger
  await reset(); { const ui = C("Urza's Incubator"); ui.chosen = 'Elf'; put(ui);
    w.__sp = N('Elfe', 'Creature — Elf Druid', '', {mc:'{3}{G}', cmc:4}); const a = ev('costMods(window.__sp).less');
    w.__sp = N('Ork', 'Creature — Orc', '', {mc:'{3}{R}', cmc:4}); const b = ev('costMods(window.__sp).less');
    check(a === 2 && b === 0, `Urza's Incubator: Elfe −2, Ork −0 (${a}, ${b})`); }
  // Vampire Socialite: Bedingung «an opponent lost life this turn» und zusätzliche Marke beim Eintreten
  await reset(); { const vs = C('Vampire Socialite', {pw:2, tg:1}); const v = N('Vampir', 'Creature — Vampire', '', {pw:1, tg:1}); put(vs, v);
    check(ev('interveningIf("if an opponent lost life this turn, x").ok') === false, 'Vampire Socialite: ohne Lebensverlust kein Bonus');
    ev('lifeChanged(BOT_ID, -2)'); check(ev('interveningIf("if an opponent lost life this turn, x").ok') === true, 'Vampire Socialite: KI hat Leben verloren');
    const pr = ev('runTrigger')(vs, abil(vs, /put a \+1\/\+1 counter on each other Vampire/), {kind:"enter", c:vs}); await wait(300); await drain(); await pr;
    check((v.c || 0) === 1 && !(vs.c || 0), `Vampire Socialite: anderer Vampir +1/+1 (${v.c}, ${vs.c})`);
    w.__v2 = N('Vampir2', 'Creature — Vampire', '', {pw:1, tg:1}); ev('S.bf.push(window.__v2); manaEnter(window.__v2)'); check((w.__v2.c || 0) === 1, `Vampire Socialite: neuer Vampir kommt mit Marke (${w.__v2.c})`);
    w.__h = N('Mensch', 'Creature — Human', '', {pw:1, tg:1}); ev('S.bf.push(window.__h); manaEnter(window.__h)'); check(!(w.__h.c || 0), 'Vampire Socialite: Mensch ohne Marke'); }
  // Utopia Sprawl: Wald gibt ein Mana der gewählten Farbe mehr
  await reset(); { const f = N('Wald', 'Basic Land — Forest', ''); const us = C('Utopia Sprawl'); us.eq = f.u; us.chosen = 'Rot'; put(f, us);
    const opt = ev('manaChoices')(f)[0]; await ev('tapForMana')(f, opt); await wait(50);
    check(ev('S.pool.G') === 1 && ev('S.pool.R') === 1, `Utopia Sprawl: {G} und {R} (${ev('JSON.stringify(S.pool)')})`); }
  // The Water Crystal: Gegner mahlen 4 mehr; Fähigkeit: so viele wie meine Handkarten
  await reset(); { const wc = C('The Water Crystal'); put(wc); ev('S.hand = [newCard({n:"H1", type:"Instant", o:""}), newCard({n:"H2", type:"Instant", o:""})]');
    await run(wc, /mills cards equal/); await wait(300); await drain();
    check(ev('BOT.library.length') === 14 && ev('BOT.gy.length') === 6, `The Water Crystal: KI mahlt 2 + 4 = 6 (${ev('BOT.gy.length')})`); }
  // Triskaidekaphile: genau 13 Handkarten
  await reset(); { ev('S.hand = Array(13).fill(0).map(() => newCard({n:"X", type:"Instant", o:""}))'); check(ev('interveningIf("if you have exactly thirteen cards in your hand, x").ok') === true, 'Triskaidekaphile: 13 Karten → Sieg');
    ev('S.hand.pop()'); check(ev('interveningIf("if you have exactly thirteen cards in your hand, x").ok') === false, 'Triskaidekaphile: 12 Karten → nichts'); }
  // Twilight Prophet: mit Segen der Stadt oberste Karte auf die Hand, X = Manawert
  await reset(); { const tp = C('Twilight Prophet', {pw:2, tg:2}); put(tp); ev('S.library.unshift(newCard({n:"Dreier", type:"Sorcery", o:"", cmc:3}))');
    ev('S.blessing = false'); let pr = ev('runTrigger')(tp, abil(tp, /city's blessing/), {kind:"upkeep"}); await wait(300); await drain(); await pr;
    check(!S().hand.some(c => c.n === 'Dreier') && ev('BOT.life') === 20, 'Twilight Prophet: ohne Segen nichts');
    ev('S.blessing = true'); pr = ev('runTrigger')(tp, abil(tp, /city's blessing/), {kind:"upkeep"}); await wait(300); await drain(); await pr;
    check(S().hand.some(c => c.n === 'Dreier') && ev('BOT.life') === 17 && S().life === 23, `Twilight Prophet: Dreier auf die Hand, KI 17, ich 23 (${ev('BOT.life')}, ${S().life})`); }
  // Treason of Isengard: Spontanzauber oben auf die Bibliothek, Armee mit zwei Marken
  await reset(); { S().gy.push(N('Blitz', 'Instant', '', {cmc:1})); const pr = spell('Treason of Isengard'); await wait(250); await clickCard('Blitz'); await wait(300); await drain(); await pr;
    const army = S().bf.find(c => /Army/.test(c.type || ''));
    check(S().library[0].n === 'Blitz' && !S().gy.some(c => c.n === 'Blitz') && !!army && (army.c || 0) === 2, `Treason of Isengard: Blitz oben, Armee mit 2 Marken (${S().library[0].n}, ${army && army.c})`); }
  // Ultima: «End the turn» beendet den Zug
  { w.__u = C('Ultima'); const st = ev('parseSteps("Destroy all artifacts and creatures. End the turn.", window.__u).map(s => s.t).join()'); check(/massAct,endTurnNow/.test(st), `Ultima: zerstört und beendet den Zug (${st})`); }
  // Ugin −10: 7 Leben, 7 Karten, bis zu sieben bleibende Karten ins Spiel
  await reset(); { const ug = C('Ugin, the Spirit Dragon', {c:10}); put(ug); ev('S.hand = [newCard({n:"Bär", type:"Creature — Bear", o:"", pw:2, tg:2}), newCard({n:"Felsen", type:"Artifact", o:""}), newCard({n:"Blitz", type:"Instant", o:""})]');
    const pr = run(ug, /You gain 7 life/); await wait(300); await clickCard('Bär'); await clickCard('Felsen'); await click('Fertig'); await wait(300); await drain(); await pr;
    check(S().life === 27 && S().bf.some(c => c.n === 'Bär') && S().bf.some(c => c.n === 'Felsen') && S().hand.some(c => c.n === 'Blitz') && S().hand.length === 8, `Ugin −10: 27 Leben, Bär und Felsen im Spiel, 8 Handkarten (${S().life}, ${S().hand.length})`); }
  // Twenty-Toed Toad: gewinnt mit 20 Marken
  await reset(); { const tt = C('Twenty-Toed Toad', {pw:3, tg:4, c:5}); put(tt); await run(tt, /win the game if there are twenty/); await drain();
    check(!/gewinnt das Spiel/.test(log()), 'Twenty-Toed Toad: mit 5 Marken kein Sieg');
    tt.c = 20; await run(tt, /win the game if there are twenty/); await drain(); check(/Twenty-Toed Toad: gewinnt das Spiel/.test(log()), 'Twenty-Toed Toad: mit 20 Marken Sieg'); }
  await reset(); { const tt = C('Twenty-Toed Toad', {pw:3, tg:4}); const b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(tt, b); const ab = abil(tt, /two or more creatures/);
    ev(`S.attacking = ["${tt.u}"]`); const r1 = ev('trigMatches')(ab, tt, {kind:"attack", c:tt, first:true});
    ev(`S.attacking = ["${tt.u}", "${b.u}"]`); const r2 = ev('trigMatches')(ab, tt, {kind:"attack", c:tt, first:true}), r3 = ev('trigMatches')(ab, tt, {kind:"attack", c:b, first:false});
    check(!r1 && r2 && !r3, `Twenty-Toed Toad: «attack with two or more creatures» einmal bei zwei Angreifern (${r1}, ${r2}, ${r3})`); }
  // Thor: Schaden = Manawert des Nichtkreaturzaubers
  await reset(); { const th = C('Thor, God of Thunder', {pw:5, tg:5}); put(th); opp('KI-Riese', {pw:3, tg:3}); w.__sp = N('Dreier', 'Sorcery', '', {cmc:3});
    const pr = ev('runTrigger')(th, abil(th, /that spell's mana value/), {kind:"cast", c:w.__sp}); await wait(300); await clickCard('KI-Riese'); await wait(300); await drain(); await pr;
    check(ev('BOT.gy.some(c => c.n === "KI-Riese")'), `Thor: 3 Schaden töten den KI-Riesen (${ev('BOT.gy.map(c => c.n).join()')})`); }
  // The Skullspore Nexus: Stärke verdoppeln
  await reset(); { const sn = C('The Skullspore Nexus'); const b = N('Bär', 'Creature — Bear', '', {pw:3, tg:2}); put(sn, b);
    const pr = run(sn, /Double target creature's power/); await wait(250); await clickCard('Bär'); await wait(300); await drain(); await pr;
    check(pt(b) === '6/2', `The Skullspore Nexus: Bär 6/2 (${pt(b)})`); }
  // The Theorist −2: je Gegner ein Artefakt / eine Kreatur zurück
  await reset(); { const th = C('The Theorist, Jace Beleren', {c:4}); put(th); opp('KI-Bär');
    const pr = run(th, /For each opponent, return/); await wait(250); await clickCard('KI-Bär'); await wait(300); await drain(); await pr;
    check(ev('BOT.hand.some(c => c.n === "KI-Bär")') && !ev('BOT.bf.some(c => c.n === "KI-Bär")'), 'The Theorist −2: KI-Bär auf der Hand der KI'); }
  // Transpose: aus der Hand gewirkt → Zauberer-Token, sonst nicht
  await reset(); { ev('S.hand = [newCard({n:"Altlast", type:"Instant", o:""})]'); const pr = spell('Transpose'); await wait(250); await clickCard('Altlast'); await wait(300); await drain(); await pr;
    const wz = S().bf.find(c => /Wizard/.test(c.type || ''));
    check(!!wz && S().life === 19 && /Whenever you cast a noncreature spell/.test(wz.o || ''), `Transpose: Zauberer-Token mit Fähigkeit, 19 Leben (${wz ? wz.n + ' / ' + wz.o : 'kein Token'}, ${S().life})`); }
  { const wz = S().bf.find(c => /Wizard/.test(c.type || '')); const ab = wz && ev('parseAbilities')(wz); check(!!ab && ab.some(a => a.kind === 'trig' && /noncreature spell/.test(a.cond || '')), `Transpose: Token-Fähigkeit wird erkannt (${JSON.stringify(ab && ab.map(a => a.kind + ':' + a.cond))})`); }
  await reset(); { ev('S.hand = [newCard({n:"Altlast", type:"Instant", o:""})]'); const pr = spell('Transpose', {_fromZone:'gy'}); await wait(250); await clickCard('Altlast'); await wait(300); await drain(); await pr;
    check(!S().bf.some(c => /Wizard/.test(c.type || '')), 'Transpose: nicht aus der Hand → kein Token'); }
  // Too Greedily, Too Deep: Riese aus dem Friedhof, 4 Schaden an jede andere Kreatur
  await reset(); { S().gy.push(N('Riese', 'Creature — Giant', '', {pw:4, tg:4})); put(N('Bär', 'Creature — Bear', '', {pw:2, tg:2})); opp('KI-Wurm', {pw:5, tg:5}); opp('KI-Bär', {pw:2, tg:2});
    const pr = spell('Too Greedily, Too Deep'); await wait(250); await clickCard('Riese'); await wait(400); await drain(); await pr;
    check(S().bf.some(c => c.n === 'Riese') && S().gy.some(c => c.n === 'Bär') && ev('BOT.gy.some(c => c.n === "KI-Bär")') && ev('BOT.bf.some(c => c.n === "KI-Wurm")'), `Too Greedily: Riese im Spiel, Bär und KI-Bär tot, KI-Wurm lebt (${S().gy.map(c => c.n).join()} / ${ev('BOT.gy.map(c => c.n).join()')})`); }
  // Trumpeting Carnosaur: Discover 5 – Länder überspringen, Zauber auf die Hand (Nein)
  await reset(); { const tc = C('Trumpeting Carnosaur', {pw:6, tg:6}); put(tc); ev('S.library = [newCard({n:"Land1", type:"Basic Land — Forest", o:""}), newCard({n:"Grosser", type:"Sorcery", o:"", cmc:7}), newCard({n:"Treffer", type:"Sorcery", o:"", cmc:4}), newCard({n:"Rest", type:"Instant", o:"", cmc:1})]');
    const pr = ev('runTrigger')(tc, abil(tc, /discover 5/), {kind:"enter", c:tc}); await wait(300); await click('Nein'); await wait(300); await drain(); await pr;
    check(S().hand.some(c => c.n === 'Treffer') && S().library[0].n === 'Rest' && S().library.length === 3, `Trumpeting Carnosaur: Treffer auf die Hand, Rest oben, zwei unten (${S().library.map(c => c.n).join()})`); }
  // Torch the Tower: gebargaint 3 Schaden (und verbannt), sonst 2
  await reset(); { opp('KI-Riese', {pw:3, tg:3}); const pr = spell('Torch the Tower', {bargained:false}); await wait(250); await clickCard('KI-Riese'); await wait(300); const scry = !!d.querySelector('#modalBox .digrow'); await click('Fertig'); await drain(); await pr; check(!scry, 'Torch the Tower: ohne Bargain keine Hellsicht');
    check(ev('BOT.bf.some(c => c.n === "KI-Riese")'), 'Torch the Tower: ohne Bargain überlebt der 3/3'); }
  await reset(); { opp('KI-Riese', {pw:3, tg:3}); const pr = spell('Torch the Tower', {bargained:true}); await wait(250); await clickCard('KI-Riese'); await wait(300); const scry = !!d.querySelector('#modalBox .digrow'); await click('Fertig'); await wait(100); await drain(); await pr; check(scry, 'Torch the Tower: gebargaint Hellsicht 1');
    check(!ev('BOT.bf.some(c => c.n === "KI-Riese")') && ev('BOT.ex.some(c => c.n === "KI-Riese")'), `Torch the Tower: gebargaint stirbt der 3/3 und wird verbannt (gy ${ev('BOT.gy.map(c => c.n).join()')}, ex ${ev('BOT.ex.map(c => c.n).join()')}, bf ${ev('BOT.bf.map(c => c.n + ":" + (c.dmg||0)).join()')}) ${log().slice(-400)}`); }

  // Paket 2
  const clickIncl = async t => { const b = [...d.querySelectorAll('#modalBox button')].find(b => b.textContent.includes(t)); if(b){ b.click(); await wait(40); } return !!b; };
  // The Unbeatable Squirrel Girl: Fähigkeitswort mit «?» – Auslöser beim Eintreten
  await reset(); { const sg = C('The Unbeatable Squirrel Girl', {pw:2, tg:2}); put(sg); const a = abil(sg, /enters or attacks/);
    check(!!a && a.kind === 'trig', `Squirrel Girl: Auslöser erkannt (${a && a.kind})`);
    const pr = ev('runTrigger')(sg, a, {kind:"enter", c:sg}); await wait(300); await drain(); await pr;
    check(S().bf.some(c => c.tok && /Squirrel/.test(c.type || '')), 'Squirrel Girl: Eichhörnchen-Token'); }
  // Three Tree City: Mana in Höhe der Elfen
  await reset(); { const tc = C('Three Tree City'); tc.chosen = 'Elf'; put(tc, N('Elfe1', 'Creature — Elf', '', {pw:1, tg:1}), N('Elfe2', 'Creature — Elf Druid', '', {pw:1, tg:1}), N('Ork', 'Creature — Orc', '', {pw:1, tg:1}));
    const pr = run(tc, /Choose a color/); await wait(250); await clickIncl('Grün'); await wait(200); await drain(); await pr;
    check(ev('S.pool.G') === 2, `Three Tree City: {G}{G} für zwei Elfen (${ev('JSON.stringify(S.pool)')})`); }
  // Ultimate Magic: Holy: unzerstörbar; aus dem Exil gewirkt zusätzlich kein Schaden an mich
  await reset(); { const b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(b); await spell('Ultimate Magic: Holy'); await drain();
    check(kw(b, 'indestructible') && !ev('fogMe()') && ev('oppDmgPrevent(4)') === 4, 'Ultimate Magic: Holy aus der Hand: unzerstörbar, Schaden an mich bleibt');
    await spell('Ultimate Magic: Holy', {_fromZone:'ex'}); await drain();
    check(ev('fogMe()') && ev('oppDmgPrevent(4)') === 0 && ev('oppDmgToMe(4, "Test")') === 0, 'Ultimate Magic: Holy aus dem Exil: Schaden an mich verhindert'); }
  // Valakut Exploration: Landfall verbannt, Endsegment in den Friedhof + Schaden
  await reset(); { const ve = C('Valakut Exploration'); put(ve); ev('S.library.unshift(newCard({n:"Oben1", type:"Instant", o:""}), newCard({n:"Oben2", type:"Instant", o:""}))');
    for(let i = 0; i < 2; i++){ const pr = ev('runTrigger')(ve, abil(ve, /exile the top card/), {kind:"enter", c:N('Berg', 'Basic Land — Mountain', '')}); await wait(200); await drain(); await pr; }
    check(S().ex.filter(c => c.exWith === ve.u).length === 2, `Valakut Exploration: zwei Karten mit der Verzauberung verbannt (${S().ex.map(c => c.n).join()})`);
    const pr = ev('runTrigger')(ve, abil(ve, /cards exiled with this enchantment/), {kind:"end"}); await wait(300); await drain(); await pr;
    check(S().gy.some(c => c.n === 'Oben1') && S().gy.some(c => c.n === 'Oben2') && ev('BOT.life') === 18, `Valakut Exploration: beide in den Friedhof, KI 18 Leben (${ev('BOT.life')})`);
    const pr2 = ev('runTrigger')(ve, abil(ve, /cards exiled with this enchantment/), {kind:"end"}); await wait(300); await drain(); await pr2;
    check(ev('BOT.life') === 18, 'Valakut Exploration: ohne verbannte Karten nichts'); }
  // Tifa: zusätzlicher Kampf nur in der ersten Kampfphase; Melee beim Angriff
  await reset(); { const tf = C('Tifa, Martial Artist', {pw:4, tg:4}); put(tf); ev('S.atkN = 1; S.atkNKey = turnKey(); S.xCombat = null');
    const st = ev('parseSteps')("If it's the first combat phase of your turn, there is an additional combat phase after this phase.", tf);
    await steps(tf, st); await drain(); check(ev('S.xCombat && S.xCombat.n') === 1, `Tifa: zusätzliche Kampfphase (${ev('JSON.stringify(S.xCombat)')})`);
    ev('S.atkN = 2'); await steps(tf, st); await drain(); check(ev('S.xCombat.n') === 1, 'Tifa: in der zweiten Kampfphase keine weitere');
    { const ab = abil(tf, /power 7 or greater/); const big = N('Koloss', 'Creature — Giant', '', {pw:7, tg:7}), sm = N('Zwerg', 'Creature — Dwarf', '', {pw:3, tg:3}); put(big, sm); ev('S.atkN = 1');
      const tm = e => ev('trigMatches')(ab, tf, e);
      const r1 = tm({kind:"combatDamage", c:sm, pid:'bot', much:3, first:true}), r2 = tm({kind:"combatDamage", c:big, pid:'bot', much:7, first:false}), r3 = tm({kind:"combatDamage", c:big, pid:'bot', much:7, first:false});
      check(!r1 && r2 && !r3, `Tifa: löst einmal aus, sobald die 7er-Kreatur trifft (${r1}, ${r2}, ${r3})`);
      ev('S.atkN = 2'); check(tm({kind:"combatDamage", c:big, pid:'bot', much:7, first:true}), 'Tifa: in der zusätzlichen Kampfphase wieder'); }
    ev('openAttackDialog()'); await wait(60); const cb = d.querySelector('#modalBox input[type=checkbox]'); cb.click(); await wait(20); await click('Angreifen'); await wait(500); await drain();
    check(/Tifa, Martial Artist: Melee \+1\/\+1/.test(log()), 'Tifa: Melee +1/+1 gegen einen Gegner'); await wait(300); await drain(); }
  // The Wise Mothman: Strahlung für alle; gemahlene Nichtländer → Marken
  await reset(); { const wm = C('The Wise Mothman', {pw:3, tg:3}); put(wm); ev('S.marks = {}');
    let pr = ev('runTrigger')(wm, abil(wm, /rad counter/), {kind:"enter", c:wm}); await wait(300); await drain(); await pr;
    check(ev('S.marks.RAD') === 1, `The Wise Mothman: eine Strahlungsmarke für mich (${ev('JSON.stringify(S.marks)')})`);
    const b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(b);
    ev('noteMilled([newCard({n:"Z1", type:"Instant", o:""}), newCard({n:"L1", type:"Basic Land — Swamp", o:""})])'); await wait(300); await clickCard('Bär'); await wait(300); await drain(); await wait(200);
    check((b.c || 0) === 1, `The Wise Mothman: ein Nichtland gemahlen → Bär +1/+1 (${b.c})`); }

  // The Ruinous Wrecking Crew: «choose up to X» mit X aus dem Wirken
  await reset(); { const rc = C('The Ruinous Wrecking Crew', {pw:0, tg:0}); rc.lastX = 1; put(rc);
    const pr = ev('runTrigger')(rc, abil(rc, /choose up to X/i), {kind:"enter", c:rc}); await wait(300);
    const title = $('#modalBox').textContent; await clickIncl('loses 2 life'); await clickIncl('Discard a card'); await click('Ausführen'); await wait(300); await clickIncl('KI'); await wait(300); await drain(); await pr;
    check(/bis zu 1 Modus/.test(title) && ev('BOT.life') === 18, `Wrecking Crew: X = 1 → ein Modus, KI 18 Leben (${ev('BOT.life')}, «${title.slice(0, 60)}»)`); }
  // Umbral Mantle: ausgerüstete Kreatur erhält «{3}, {Q}: +2/+2»
  await reset(); { const b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); const um = C('Umbral Mantle'); um.eq = b.u; put(b, um);
    const g = ev('grantedActs')(b); check(g.length === 1 && /\{Q\}/.test(g[0].text), `Umbral Mantle: Bär hat die Fähigkeit (${JSON.stringify(g)})`);
    w.__g = ev('newCard')({n:b.n, type:b.type, o:g[0].text}); const a = ev('parseAbilities(window.__g)').find(x => x.kind === 'act');
    await steps(b, a.steps || ev('parseSteps')(a.text, b)); await drain(); check(pt(b) === '4/4', `Umbral Mantle: Bär 4/4 (${pt(b)})`);
    const nb = N('Ohne', 'Creature — Bear', '', {pw:2, tg:2}); put(nb); check(ev('grantedActs')(nb).length === 0, 'Umbral Mantle: nicht ausgerüstete Kreatur ohne Fähigkeit'); }

  // The Reaver Cleaver: +1/+1, Trampelschaden, Kampfschaden an Spieler → so viele Schätze
  await reset(); { const b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); const rc = C('The Reaver Cleaver'); rc.eq = b.u; put(b, rc);
    check(pt(b) === '3/3' && kw(b, 'trample'), `The Reaver Cleaver: Bär 3/3 mit Trampelschaden (${pt(b)})`);
    w.__b = b; ev('combatHitEvents([{a:window.__b, amount:3}], "bot")'); await wait(400); await drain();
    const tr = S().bf.filter(c => c.tok && /Treasure/.test((c.type || '') + c.n)).length; check(tr === 3, `The Reaver Cleaver: 3 Schätze (${tr})`);
    const o = N('Ohne', 'Creature — Bear', '', {pw:2, tg:2}); put(o); check(!kw(o, 'trample'), 'The Reaver Cleaver: nicht ausgerüstete Kreatur ohne Trampelschaden'); }

  // Auslöser der heutigen Karten feuern über trigMatches
  await reset(); { const ve = C('Valakut Exploration'), th = C('Thor, God of Thunder', {pw:5, tg:5}), to = C('Toski, Bearer of Secrets', {pw:1, tg:1}), sg = C('The Unbeatable Squirrel Girl', {pw:2, tg:2}), wm = C('The Wise Mothman', {pw:3, tg:3});
    const land = N('Berg', 'Basic Land — Mountain', ''), b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(ve, th, to, sg, wm, land, b);
    const tm = (c, re, e) => ev('trigMatches')(abil(c, re), c, e);
    check(tm(ve, /exile the top card/, {kind:"enter", c:land}) && !tm(ve, /exile the top card/, {kind:"enter", c:b}), 'Valakut Exploration: Landfall nur für Länder');
    w.__sp = N('Blitz', 'Instant', '', {cmc:1}); w.__cr = N('Wurm', 'Creature — Wurm', '', {cmc:5});
    check(tm(th, /that spell's mana value/, {kind:"cast", c:w.__sp}) && !tm(th, /that spell's mana value/, {kind:"cast", c:w.__cr}), 'Thor: nur bei Nichtkreaturzaubern');
    check(tm(to, /draw a card/, {kind:"combatDamage", c:b, pid:'bot', much:2, first:true}), 'Toski: Kampfschaden einer Kreatur → ziehen');
    check(tm(sg, /enters or attacks/, {kind:"attack", c:sg, first:true}) && tm(sg, /enters or attacks/, {kind:"enter", c:sg}), 'Squirrel Girl: beim Eintreten und Angreifen');
    check(tm(wm, /rad counter/, {kind:"attack", c:wm, first:true}) && tm(wm, /nonland cards are milled/, {kind:"milled", nonland:1}) && !tm(wm, /nonland cards are milled/, {kind:"milled", nonland:0}), 'The Wise Mothman: Angriff und Mahlen'); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
