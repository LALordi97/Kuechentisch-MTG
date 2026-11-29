// Nacht 29.11.2026: Karten aus den Top-Decks – Text aus night20261129_cards.json (Scryfall)
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'night20261129_cards.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
const C = (n, x = {}) => { if(!T[n]) throw new Error('Karte fehlt: ' + n); return ev('newCard')({...T[n], img:null, ...x}); };
const N = (n, type, o = '', x = {}) => ev('newCard')({n, type, o, img:null, ...x});
const open = () => !$('#modal').hidden;
const click = async t => { const b = [...d.querySelectorAll('#modalBox button')].find(b => b.textContent.trim().startsWith(t)); if(b){ b.click(); await wait(40); } return !!b; };
const clickCard = async t => { const el = [...d.querySelectorAll('#modalBox .card')].find(e => e.textContent.includes(t)); if(el){ el.click(); await wait(40); } return !!el; };
const cardsShown = () => [...d.querySelectorAll('#modalBox .card')].map(e => e.textContent);
const AUTO = ["Rally at the Hornburg", "Ram Through", "Reconnaissance", "Return of the Wildspeaker", "Return to Dust", "Ripples of Undeath", "Ramos, Dragon Engine", "Rancor", "Raven Eagle", "Refurbished Familiar", "Regal Behemoth", "Renewed Solidarity", "Resplendent Angel", "Rhet-Tomb Mystic", "Righteous Valkyrie", "Rishkar's Expertise", "Rites of Flourishing", "Sage of the Skies", "Sam, Loyal Attendant", "Sandman, Shifting Scoundrel", "Sapling Nursery", "Saruman, the White Hand", "Satoru, the Infiltrator", "Ripples of Potential", "Relic of Progenitus", "Sarkhan, Soul Aflame", "Sauron's Ransom", "Saw in Half"];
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
  const spell = async (n, x = {}) => { w.__sp = C(n, x); const pr = ev('abilSpellResolve')(w.__sp); await wait(200); return pr; };

  for(const n of AUTO){ w.__c = T[n]; const st = ev('cardCheck(window.__c).status'); check(st === 'auto', `${n}: automatisch (${st})`); }
  const steps = async (src, st, ctx = {}) => { w.__src = src; w.__st = st; w.__ctx = ctx; const pr = ev('runSteps(window.__st, window.__src, window.__ctx)'); await wait(150); return pr; };

  // Rally at the Hornburg: zwei Menschen-Token, Menschen haben Eile
  await reset(); { const h = N('Mensch', 'Creature — Human Knight', '', {pw:2, tg:2}), e = N('Elf', 'Creature — Elf', '', {pw:1, tg:1}); put(h, e); await spell('Rally at the Hornburg'); await drain();
    const toks = S().bf.filter(c => c.tok); check(toks.length === 2 && toks.every(c => kw(c, 'haste')) && kw(h, 'haste') && !kw(e, 'haste'), `Rally at the Hornburg: 2 Token mit Eile, Mensch auch, Elf nicht (${toks.length})`); }
  // Ram Through: Trampelschaden geht auf die KI
  await reset(); { const r = N('Rhino', 'Creature — Rhino', 'Trample', {pw:6, tg:4, kw:['Trample']}); put(r); const o = opp('KI-Bär', {pw:2, tg:2});
    const pr = spell('Ram Through'); await wait(200); await clickCard('Rhino'); await wait(200); await clickCard('KI-Bär'); await wait(300); await drain(); await pr;
    check(ev('BOT.gy.some(c => c.n === "KI-Bär")') && ev('BOT.life') === 16, `Ram Through: Bär tot, KI 16 Leben (${ev('BOT.life')})`); }
  await reset(); { const r = N('Bär', 'Creature — Bear', '', {pw:3, tg:3}); put(r); const o = opp('KI-Bär', {pw:2, tg:2});
    const pr = spell('Ram Through'); await wait(200); await clickCard('Bär'); await wait(200); await clickCard('KI-Bär'); await wait(300); await drain(); await pr;
    check(ev('BOT.gy.some(c => c.n === "KI-Bär")') && ev('BOT.life') === 20, `Ram Through: ohne Trampelschaden nichts an die KI (${ev('BOT.life')})`); }
  // Reconnaissance: Angreifer aus dem Kampf, enttappt
  await reset(); { const rc = C('Reconnaissance'), b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(rc, b); b.tap = true; ev('S.attacking = [S.bf[1].u]');
    const pr = run(rc, /Remove target attacking/); await wait(200); await clickCard('Bär'); await wait(200); await drain(); await pr;
    check(!b.tap && b.mazeKey === ev('turnKey()'), `Reconnaissance: Bär enttappt, kein Kampfschaden (${b.tap})`);
    const r = ev('computeCombat')([b], new w.Map()); check(r.dmg === 0, `Reconnaissance: Kampfschaden 0 (${r.dmg})`); }
  // Return of the Wildspeaker: Nicht-Menschen +3/+3, Karten nach der grössten Stärke
  await reset(); { const ws = C('Return of the Wildspeaker'), h = N('Mensch', 'Creature — Human', '', {pw:5, tg:5}), b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}), g = N('Riese', 'Creature — Giant', '', {pw:4, tg:4}); put(h, b, g);
    await steps(ws, ev('parseSteps')('Non-Human creatures you control get +3/+3 until end of turn.', ws)); await drain(); check(pt(b) === '5/5' && pt(h) === '5/5', `Return of the Wildspeaker: Bär 5/5, Mensch bleibt (${pt(b)}, ${pt(h)})`);
    const h0 = S().hand.length; await steps(ws, ev('parseSteps')('Draw cards equal to the greatest power among non-Human creatures you control.', ws)); await drain(); check(S().hand.length - h0 === 7, `Return of the Wildspeaker: zieht 7 (Riese 4+3) (${S().hand.length - h0})`); }
  // Return to Dust: in der Hauptphase zwei Ziele
  await reset(); { w.__a = N('KI-Artefakt', 'Artifact', ''); w.__b = N('KI-Verzauberung', 'Enchantment', ''); ev('BOT.bf.push(window.__a, window.__b); botChanged(); commit()');
    const pr = spell('Return to Dust'); await wait(200); await clickCard('KI-Artefakt'); await wait(300); await clickCard('KI-Verzauberung'); await wait(300); await drain(); await pr;
    check(ev('BOT.ex.length') === 2, `Return to Dust: Hauptphase – zwei verbannt (${ev('BOT.ex.length')})`); }
  await reset(); { ev('TURN.active = "bot"'); w.__a = N('KI-Artefakt', 'Artifact', ''); w.__b = N('KI-Verzauberung', 'Enchantment', ''); ev('BOT.bf.push(window.__a, window.__b); botChanged(); commit()');
    const pr = spell('Return to Dust'); await wait(200); await clickCard('KI-Artefakt'); await wait(300); const more = open() && cardsShown().some(t => t.includes('KI-Verzauberung')); await drain(); await pr;
    check(ev('BOT.ex.length') === 1 && !more, `Return to Dust: fremder Zug – nur eines (${ev('BOT.ex.length')})`); }
  // Ripples of Undeath: mahlen, {1} und 3 Leben, eine Karte auf die Hand
  await reset(); { const ru = C('Ripples of Undeath'); put(ru, N('Sumpf', 'Basic Land — Swamp', '')); ev('S.library.unshift(newCard({n:"Gut", type:"Instant", o:""}))');
    const pr = ev('runTrigger')(ru, abil(ru, /mill three/), {kind:"phase", phase:"main", mine:true}); await wait(200); await click('Ja'); await wait(300); if(open() && !cardsShown().some(t => t.includes('Gut'))) { await click('Bezahlen'); await wait(300); } await clickCard('Gut'); await wait(200); await drain(); await pr;
    check(S().hand.some(c => c.n === 'Gut') && S().life === 17 && S().gy.length === 2, `Ripples of Undeath: Gut auf der Hand, 17 Leben, 2 im Friedhof (${S().life}, ${S().gy.length})`); }
  // Ramos: Marken nach Farben des Zaubers
  await reset(); { const ra = C('Ramos, Dragon Engine', {pw:4, tg:4}); put(ra); w.__sp = N('Bunt', 'Instant', '', {mc:'{W}{U}{B}'});
    const pr = ev('runTrigger')(ra, abil(ra, /for each of that spell/), {kind:"cast", c:w.__sp}); await wait(200); await drain(); await pr; check(ra.c === 3, `Ramos: 3 Marken für einen dreifarbigen Zauber (${ra.c})`); }
  // Rancor: +2/+0, Trampelschaden; zurück auf die Hand
  await reset(); { const b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}), rc = C('Rancor'); put(b, rc); rc.eq = b.u; ev('commit()');
    check(pt(b) === '4/2' && kw(b, 'trample'), `Rancor: Bär 4/2 mit Trampelschaden (${pt(b)})`);
    ev('moveCard')(b.u, 'gy'); await wait(500); await drain(); await wait(200);
    check(S().hand.includes(rc) && !S().gy.includes(rc), 'Rancor: Bär stirbt – Rancor zurück auf die Hand'); }
  // Raven Eagle: Kreaturkarte aus dem KI-Friedhof → Clue
  await reset(); { const re = C('Raven Eagle', {pw:2, tg:2}); put(re); w.__d = N('Tote Kreatur', 'Creature — Bear', '', {pw:2, tg:2}); ev('BOT.gy.push(window.__d); botChanged(); commit()');
    const pr = ev('runTrigger')(re, abil(re, /exile up to one target card/), {kind:"enter", c:re}); await wait(200); await clickCard('Tote Kreatur'); await wait(300); await drain(); await pr;
    check(ev('BOT.ex.some(c => c.n === "Tote Kreatur")') && S().bf.some(c => c.tok && /Clue/.test(c.type)), 'Raven Eagle: verbannt, Clue-Token'); }
  // Refurbished Familiar: KI ohne Hand → ich ziehe
  await reset(); { const rf = C('Refurbished Familiar', {pw:2, tg:1}); put(rf); ev('BOT.hand = []; botChanged()'); const h0 = S().hand.length;
    const pr = ev('runTrigger')(rf, abil(rf, /each opponent discards/), {kind:"enter", c:rf}); await wait(300); await drain(); await pr; check(S().hand.length - h0 === 1, `Refurbished Familiar: KI kann nicht – ich ziehe 1 (${S().hand.length - h0})`); }
  await reset(); { const rf = C('Refurbished Familiar', {pw:2, tg:1}); put(rf); ev('BOT.hand = [newCard({n:"A", type:"Instant", o:""})]; botChanged()'); const h0 = S().hand.length;
    const pr = ev('runTrigger')(rf, abil(rf, /each opponent discards/), {kind:"enter", c:rf}); await wait(300); await drain(); await pr; check(S().hand.length === h0 && ev('BOT.hand.length') === 0, `Refurbished Familiar: KI wirft ab, ich ziehe nicht (${S().hand.length - h0})`); }
  // Regal Behemoth: Land gibt als Monarch ein Mana mehr
  await reset(); { const rb = C('Regal Behemoth', {pw:5, tg:5}), f = N('Wald', 'Basic Land — Forest', ''); put(rb, f); ev('S.monarch = true; S.pool = emptyPoolObj()');
    ev('kinnanBonus')(f, {add:['G']}); check(ev('S.pool.G') === 1, `Regal Behemoth: +1 {G} als Monarch (${ev('S.pool.G')})`);
    ev('S.monarch = false; S.pool = emptyPoolObj()'); ev('kinnanBonus')(f, {add:['G']}); check(ev('S.pool.G') === 0, 'Regal Behemoth: ohne Monarch kein Bonus'); }
  // Renewed Solidarity: Bonus und Token-Kopien am Zugende
  await reset(); { const rs = C('Renewed Solidarity'); rs.chosen = 'Soldier'; const t = N('Soldat', 'Token Creature — Human Soldier', '', {pw:1, tg:1, tok:true}); t.enterKey = ev('turnKey()'); const old = N('Alter Soldat', 'Token Creature — Soldier', '', {pw:1, tg:1, tok:true}); old.enterKey = 'alt'; put(rs, t, old);
    check(pt(t) === '2/1', `Renewed Solidarity: Soldat 2/1 (${pt(t)})`);
    const pr = ev('runTrigger')(rs, abil(rs, /for each token you control/), {kind:"phase", phase:"end", mine:true}); await wait(300); await drain(); await pr;
    check(S().bf.filter(c => c.n === 'Soldat').length === 2 && S().bf.filter(c => c.n === 'Alter Soldat').length === 1, 'Renewed Solidarity: nur der neue Soldat wird kopiert'); }
  // Resplendent Angel: +2/+2 und Lebensverknüpfung
  await reset(); { const ra = C('Resplendent Angel', {pw:3, tg:3}); put(ra); const pr = run(ra, /gets \+2\/\+2 and gains lifelink/); await wait(200); await drain(); await pr;
    check(pt(ra) === '5/5' && kw(ra, 'lifelink'), `Resplendent Angel: 5/5 mit Lebensverknüpfung (${pt(ra)})`); }
  // Rhet-Tomb Mystic: Kreaturen auf der Hand haben Cycling {1}{U}
  await reset(); { const rt = C('Rhet-Tomb Mystic', {pw:1, tg:3}); put(rt); const cr = N('Handkreatur', 'Creature — Bear', '', {pw:2, tg:2}), ins = N('Spontan', 'Instant', ''); S().hand.push(cr, ins);
    const it = ev('abilMenuItems')(cr, 'hand').map(i => i.l), it2 = ev('abilMenuItems')(ins, 'hand').map(i => i.l);
    check(it.some(l => /Cycling \{1\}\{U\}/.test(l)) && !it2.some(l => /Cycling/.test(l)), `Rhet-Tomb Mystic: Kreatur hat Cycling, Spontanzauber nicht (${it.join(' | ')})`); }
  // Righteous Valkyrie: ab 27 Leben +2/+2
  await reset(); { const rv = C('Righteous Valkyrie', {pw:4, tg:5}), b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(rv, b); ev('S.startLife = 20'); S().life = 26;
    check(pt(b) === '2/2', `Righteous Valkyrie: 26 Leben – kein Bonus (${pt(b)})`); S().life = 27; check(pt(b) === '4/4' && pt(rv) === '6/7', `Righteous Valkyrie: 27 Leben – +2/+2 (${pt(b)}, ${pt(rv)})`); }
  // Rishkar's Expertise: nur Manawert 5 oder weniger
  await reset(); { const re = C("Rishkar's Expertise"); S().hand.push(N('Klein', 'Creature — Bear', '', {pw:2, tg:2, cmc:5}), N('Gross', 'Creature — Giant', '', {pw:9, tg:9, cmc:6}));
    const pr = steps(re, ev('parseSteps')('You may cast a spell with mana value 5 or less from your hand without paying its mana cost.', re)); await wait(200); const shown = cardsShown(); await drain(); await pr;
    check(shown.some(t => t.includes('Klein')) && !shown.some(t => t.includes('Gross')), `Rishkar's Expertise: nur Klein wählbar (${shown.length})`); }
  // Rites of Flourishing: KI spielt zwei Länder
  await reset(); { const rf = C('Rites of Flourishing'); put(rf); ev('BOT.hand = [newCard({n:"KI-Land1", type:"Basic Land — Island", o:""}), newCard({n:"KI-Land2", type:"Basic Land — Island", o:""})]; BOT.landPlayed = false; BOT.rites2 = false; botPlayLand(); botChanged()');
    check(ev('BOT.bf.filter(c => /Land/.test(c.type)).length') === 2, `Rites of Flourishing: KI spielt zwei Länder (${ev('BOT.bf.filter(c => /Land/.test(c.type)).length')})`);
    S().bf = []; ev('BOT.hand = [newCard({n:"KI-Land1", type:"Basic Land — Island", o:""}), newCard({n:"KI-Land2", type:"Basic Land — Island", o:""})]; BOT.bf = []; BOT.landPlayed = false; BOT.rites2 = false; botPlayLand(); botChanged()');
    check(ev('BOT.bf.length') === 1, 'Rites of Flourishing: ohne die Karte nur ein Land'); }
  // Sage of the Skies: Kopie nur nach einem anderen Zauber
  await reset(); { const sg = C('Sage of the Skies', {pw:2, tg:3}); ev('spellsThisTurn(); S.spellsCast = 2');
    const pr = ev('runTrigger')(sg, abil(sg, /copy this spell/), {kind:"castSelf", c:sg}); await wait(300); await drain(); await pr;
    check(S().bf.some(c => c.tok && c.n === 'Sage of the Skies'), 'Sage of the Skies: Token-Kopie nach zweitem Zauber'); }
  await reset(); { const sg = C('Sage of the Skies', {pw:2, tg:3}); ev('spellsThisTurn(); S.spellsCast = 1');
    const pr = ev('runTrigger')(sg, abil(sg, /copy this spell/), {kind:"castSelf", c:sg}); await wait(300); await drain(); await pr;
    check(!S().bf.some(c => c.tok), 'Sage of the Skies: erster Zauber – keine Kopie'); }
  // Sam: Food kostet {1} weniger
  await reset(); { const sa = C('Sam, Loyal Attendant', {pw:2, tg:4}), f = N('Food', 'Token Artifact — Food', '{2}, {T}, Sacrifice this token: You gain 3 life.', {tok:true}), wd = N('Wald', 'Basic Land — Forest', ''); put(sa, f, wd); ev('LOOK.autoPay = true');
    const pr = ev('activateAbility')(f, abil(f, /gain 3 life/)); await wait(400); await drain(); await pr; ev('LOOK.autoPay = false');
    check(S().life === 23 && wd.tap, `Sam: Food mit einem Land bezahlt, 23 Leben (${S().life})`); }
  // Sandman: kann nicht von Stärke 2 oder weniger geblockt werden
  await reset(); { const sm = C('Sandman, Shifting Scoundrel', {pw:3, tg:3}); put(sm); const o2 = opp('Klein', {pw:2, tg:5}), o3 = opp('Gross', {pw:3, tg:3});
    check(!ev('canBlock')(o2, sm) && ev('canBlock')(o3, sm), 'Sandman: Stärke 2 blockt nicht, Stärke 3 schon'); }
  // Sapling Nursery: Baumvolk und Wälder unzerstörbar
  await reset(); { const sn = C('Sapling Nursery'), t = N('Baum', 'Creature — Treefolk', '', {pw:3, tg:4}), f = N('Wald', 'Basic Land — Forest', ''), b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(sn, t, f, b);
    await steps(sn, ev('parseSteps')('Treefolk and Forests you control gain indestructible until end of turn.', sn)); await drain();
    check(kw(t, 'indestructible') && kw(f, 'indestructible') && !kw(b, 'indestructible'), 'Sapling Nursery: Baum und Wald unzerstörbar, Bär nicht'); }
  // Saruman: Goblins und Orks haben Ward 2 (die KI zahlt)
  await reset(); { const sr = C('Saruman, the White Hand', {pw:4, tg:4}), o = N('Ork', 'Creature — Orc Army', '', {pw:2, tg:2}), b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(sr, o, b);
    check(ev('myWard')(o) === 2 && ev('myWard')(b) === 0 && ev('myWard')(sr) === 0, `Saruman: Ork Ward 2, Bär und Saruman nicht (${ev('myWard')(o)})`); }
  // Satoru: nur ohne Wirken oder ohne Mana
  await reset(); { const st = C('Satoru, the Infiltrator', {pw:1, tg:2}), b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(st, b); const h0 = S().hand.length;
    let pr = ev('runTrigger')(st, abil(st, /draw a card/), {kind:"enter", c:b}); await wait(200); await drain(); await pr; check(S().hand.length - h0 === 1, `Satoru: nicht gewirkt – zieht (${S().hand.length - h0})`);
    const b2 = N('Bär2', 'Creature — Bear', '', {pw:2, tg:2}); b2.wasCast = true; b2.spent = {G:2}; put(b2); pr = ev('runTrigger')(st, abil(st, /draw a card/), {kind:"enter", c:b2}); await wait(200); await drain(); await pr;
    check(S().hand.length - h0 === 1, `Satoru: mit Mana gewirkt – zieht nicht (${S().hand.length - h0})`);
    const b3 = N('Bär3', 'Creature — Bear', '', {pw:2, tg:2}); b3.wasCast = true; b3.spent = {}; put(b3); pr = ev('runTrigger')(st, abil(st, /draw a card/), {kind:"enter", c:b3}); await wait(200); await drain(); await pr;
    check(S().hand.length - h0 === 2, `Satoru: gratis gewirkt – zieht (${S().hand.length - h0})`); }

  // Ripples of Potential: Proliferate, dann ausphasen
  await reset(); { const rp = C('Ripples of Potential'), b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}), g = N('Riese', 'Creature — Giant', '', {pw:4, tg:4}); b.c = 1; g.c = 2; put(b, g);
    const pr = spell('Ripples of Potential'); await wait(200); await clickCard('Bär'); await clickCard('Riese'); await click('Fertig'); await click('OK'); await wait(300); await clickCard('Riese'); await click('Fertig'); await click('OK'); await wait(300); await drain(); await pr;
    check(b.c === 2 && g.c === 3 && g.phased && !b.phased, `Ripples of Potential: Marken 2/3, Riese phast aus (${b.c}, ${g.c}, ${!!g.phased}, ${!!b.phased})`); }
  // Relic of Progenitus: KI verbannt ein Land aus dem Friedhof, ich wähle selbst
  await reset(); { const rl = C('Relic of Progenitus'); put(rl); ev('BOT.gy = [newCard({n:"Toter Drache", type:"Creature — Dragon", o:"", cmc:6}), newCard({n:"KI-Land", type:"Basic Land — Island", o:""})]; botChanged()');
    const pr = run(rl, /Target player exiles a card/); await wait(200); await click('KI'); await wait(300); await drain(); await pr;
    check(ev('BOT.ex.some(c => c.n === "KI-Land")') && ev('BOT.gy.length') === 1, 'Relic of Progenitus: KI verbannt das Land');
    S().gy.push(N('A', 'Instant', ''), N('B', 'Instant', '')); const pr2 = run(rl, /Target player exiles a card/); await wait(200); await click('Du'); await wait(200); await clickCard('B'); await wait(200); await drain(); await pr2;
    check(S().ex.some(c => c.n === 'B') && S().gy.length === 1, 'Relic of Progenitus: ich verbanne B'); }
  // Sarkhan: wird Kopie eines Drachen, behält Namen
  await reset(); { const sk = C('Sarkhan, Soul Aflame', {pw:2, tg:2}), dr = N('Feuerdrache', 'Creature — Dragon', 'Flying', {pw:5, tg:5, kw:['Flying']}); put(sk, dr);
    const pr = ev('runTrigger')(sk, abil(sk, /become a copy/), {kind:"enter", c:dr}); await wait(200); await click('Ja'); await wait(200); await drain(); await pr;
    check(sk.n === 'Sarkhan, Soul Aflame' && pt(sk) === '5/5' && kw(sk, 'flying') && /Legendary/.test(sk.type) && /Dragon/.test(sk.type), `Sarkhan: 5/5 fliegender legendärer Drache, Name bleibt (${sk.n}, ${pt(sk)}, ${sk.type})`); }
  // Sauron's Ransom: KI teilt, ich nehme den offenen Stapel
  await reset(); { ev('S.library = ["Gross", "Mittel", "Klein", "Land"].map((n, i) => newCard({n, type: n === "Land" ? "Basic Land — Swamp" : "Creature — Bear", o:"", cmc:[6, 3, 1, 0][i]})).concat(S.library)');
    const pr = spell("Sauron's Ransom"); await wait(300); const txt = d.querySelector('#modalBox') ? d.querySelector('#modalBox').textContent : ''; await click('Offener'); await wait(300); await drain(); await pr;
    const inHand = S().hand.map(c => c.n), inGy = S().gy.map(c => c.n);
    check(inHand.length + inGy.length === 4 && inHand.length >= 1 && inGy.length >= 1 && !inHand.includes('Gross'), `Sauron's Ransom: Hand ${inHand.join(',')} / Friedhof ${inGy.join(',')}`); }
  // Saw in Half: eigene Kreatur → zwei halbe Kopien
  await reset(); { const g = N('Riese', 'Creature — Giant', '', {pw:5, tg:3}); put(g); const pr = spell('Saw in Half'); await wait(200); await clickCard('Riese'); await wait(300); await drain(); await pr;
    const k = S().bf.filter(c => c.tok && c.n === 'Riese'); check(S().gy.includes(g) && k.length === 2 && k.every(c => pt(c) === '3/2'), `Saw in Half: zwei 3/2-Kopien (${k.map(pt).join(',')})`); }
  await reset(); { const o = opp('KI-Riese', {pw:4, tg:5}); const pr = spell('Saw in Half'); await wait(200); await clickCard('KI-Riese'); await wait(400); await drain(); await pr;
    check(ev('BOT.gy.some(c => c.n === "KI-Riese")') && ev('BOT.bf.filter(c => c.tok && c.n === "KI-Riese" && c.pw === 2 && c.tg === 3).length') === 2, `Saw in Half: KI erhält zwei 2/3-Kopien (${ev('BOT.bf.map(c => c.n + c.pw + "/" + c.tg).join(",")')})`); }

  // Anfragen bei menschlichen Mitspielern (receiveReq)
  { const sent = []; const orig = w.sendTo; w.sendTo = (to, m) => sent.push(m);
    await reset(); { const g = N('Mein Riese', 'Creature — Giant', '', {pw:5, tg:5}); S().gy.push(g); ev('receiveReq')({req:{kind:"halfCopies", u:g.u, p:3, t:3, src:"Saw in Half"}, by:"Anna", from:"p2", id:1}); await wait(300); await drain();
      check(S().bf.filter(c => c.tok && c.n === 'Mein Riese' && pt(c) === '3/3').length === 2 && sent.some(m => m.data && m.data.ok), 'Saw in Half beim Mitspieler: zwei 3/3-Kopien'); }
    await reset(); { S().gy.push(N('X1', 'Instant', ''), N('X2', 'Instant', '')); ev('receiveReq')({req:{kind:"gyExileOwn", src:"Relic"}, by:"Anna", from:"p2", id:2}); await wait(200); await clickCard('X2'); await wait(200); await drain();
      check(S().ex.some(c => c.n === 'X2') && sent.some(m => m.data && m.data.card === 'X2'), 'Relic beim Mitspieler: wählt X2'); }
    await reset(); { const cs = ['K1', 'K2', 'K3', 'K4'].map(n => ({n, u:'u' + n, type:'Instant', o:''})); ev('receiveReq')({req:{kind:"splitPiles", cards:cs, src:"Sauron's Ransom"}, by:"Anna", from:"p2", id:3}); await wait(200); await clickCard('K1'); await clickCard('K3'); await click('Fertig'); await wait(200);
      const r = sent.find(m => m.id === 3); check(r && JSON.stringify(r.data.down) === JSON.stringify(['uK1', 'uK3']), `Sauron's Ransom beim Mitspieler: verdeckt K1, K3 (${r && JSON.stringify(r.data)})`); }
    w.sendTo = orig; }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
