// Nacht 01.12.2026: Karten aus den Top-Decks – Text aus night20261201_cards.json (Scryfall)
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'night20261201_cards.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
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
  const spell = async (n, x = {}) => { w.__sp = C(n, x); const pr = ev('abilSpellResolve')(w.__sp); await wait(200); return pr; };

  const steps = async (src, st, ctx = {}) => { w.__src = src; w.__st = st; w.__ctx = ctx; const pr = ev('runSteps(window.__st, window.__src, window.__ctx)'); await wait(150); return pr; };
  const AUTO = ["Sram, Senior Edificer", "Steamcore Scholar", "Stonehorn Dignitary", "Swarmyard Massacre", "Sword of Feast and Famine", "Syphon Mind", "Syr Ginger, the Meal Ender", "Tamiyo's Safekeeping", "Teferi, Hero of Dominaria", "Teferi, Master of Time", "Tempt with Bunnies", "Tempt with Discovery", "Temur Battle Rage", "Terror of the Peaks", "Tetsuko Umezawa, Fugitive", "The Gitrog Monster", "The Meathook Massacre", "The Master of Lake-town", "The Ozolith", "The Balrog of Moria", "Squirrel Nest", "The Odd Acorn Gang", "The Book of Exalted Deeds", "The Black Gate", "Summons of Saruman", "The Last Agni Kai", "Szarel, Genesis Shepherd", "Surrak, Elusive Hunter", "Tekuthal, Inquiry Dominus", "The Great Goblin", "Tato Farmer", "The Master, Transcendent", "Teferi's Puzzle Box"];
  for(const n of AUTO){ w.__c = T[n]; const st = ev('cardCheck(window.__c).status'); check(st === 'auto', `${n}: automatisch (${st})`); }

  // Sram: Aura/Ausrüstung/Fahrzeug wirken → ziehen
  await reset(); { const sr = C('Sram, Senior Edificer', {pw:2, tg:2}); put(sr); const h0 = S().hand.length;
    w.__e = N('Schwert', 'Artifact — Equipment', 'Equip {1}', {mc:'{1}', cmc:1}); ev('abilEvent({kind:"cast", c:window.__e})'); await wait(300); await drain();
    const h1 = S().hand.length; w.__i = N('Blitz', 'Instant', '', {mc:'{R}', cmc:1}); ev('abilEvent({kind:"cast", c:window.__i})'); await wait(300); await drain();
    check(h1 === h0 + 1 && S().hand.length === h1, `Sram: zieht für Ausrüstung, nicht für Spontanzauber (${h0} → ${h1} → ${S().hand.length})`); }
  // Syphon Mind: KI wirft ab, ich ziehe 1
  await reset(); { ev('BOT.hand = [newCard({n:"KI-Karte", type:"Sorcery", o:"", cmc:3})]; botChanged()'); const h0 = S().hand.length;
    await spell('Syphon Mind'); await wait(300); await drain();
    check(ev('BOT.gy.some(c => c.n === "KI-Karte")') && S().hand.length === h0 + 1, `Syphon Mind: KI wirft ab, ich ziehe eine (${S().hand.length - h0})`); }
  // Tamiyo's Safekeeping: Artefakt fluchsicher und unzerstörbar, +2 Leben
  await reset(); { const a = N('Felsen', 'Artifact', '', {}); put(a); const pr = spell("Tamiyo's Safekeeping"); await wait(200); await clickCard('Felsen'); await wait(300); await drain(); await pr;
    check(kw(a, 'hexproof') && kw(a, 'indestructible') && S().life === 22, `Tamiyo's Safekeeping: Felsen fluchsicher/unzerstörbar, 22 Leben (${S().life})`); }
  // The Meathook Massacre: X = 2 → 2/2 stirbt, 3/3 lebt (auch KI)
  await reset(); { const mm = C('The Meathook Massacre'); mm.lastX = 2; put(mm, N('Bär', 'Creature — Bear', '', {pw:2, tg:2}), N('Riese', 'Creature — Giant', '', {pw:3, tg:3})); opp('KI-Bär', {pw:2, tg:2});
    const pr = ev('runTrigger')(mm, abil(mm, /each creature gets/), {kind:"enter", c:mm}); await wait(400); await drain(); await pr;
    check(S().gy.some(c => c.n === 'Bär') && S().bf.some(c => c.n === 'Riese') && ev('BOT.gy.some(c => c.n === "KI-Bär")'), `The Meathook Massacre: Bären sterben, Riese lebt (${S().gy.map(c => c.n).join()} / ${ev('BOT.gy.map(c => c.n).join()')})`); }
  // Teferi, Hero −3: KI-Kreatur als dritte Karte in die KI-Bibliothek
  await reset(); { const tf = C('Teferi, Hero of Dominaria', {c:4}); put(tf); opp('KI-Drache', {pw:5, tg:5});
    const pr = run(tf, /third from the top/); await wait(200); await clickCard('KI-Drache'); await wait(300); await drain(); await pr;
    check(ev('BOT.library[2] && BOT.library[2].n') === 'KI-Drache' && !ev('BOT.bf.some(c => c.n === "KI-Drache")'), `Teferi, Hero: KI-Drache dritte Karte der KI-Bibliothek (${ev('BOT.library.slice(0,3).map(c => c.n).join()')})`); }
  // Teferi, Hero +1: verzögert zwei Länder enttappen
  await reset(); { const tf = C('Teferi, Hero of Dominaria', {c:4}); const l1 = N('Insel', 'Basic Land — Island', '', {tap:true}), l2 = N('Ebene', 'Basic Land — Plains', '', {tap:true}); put(tf, l1, l2);
    await run(tf, /untap up to two lands/); await drain();
    check(ev('S.delayed.some(d => d.when === "end" && /Untap up to two lands/.test(d.text))'), `Teferi, Hero +1: Enttappen fürs Endsegment vorgemerkt (${ev('JSON.stringify(S.delayed.map(d => d.text))')})`);
    await steps(tf, ev('parseSteps')('Untap up to two lands.', tf)); await drain();
    check(!l1.tap && !l2.tap, `Teferi, Hero: zwei Länder enttappt (${l1.tap}, ${l2.tap})`); }
  // Teferi, Master of Time −3 und −10
  await reset(); { const tm = C('Teferi, Master of Time', {c:12}); put(tm); const o = opp('KI-Bär', {pw:2, tg:2});
    const pr = run(tm, /phases out/); await wait(200); await clickCard('KI-Bär'); await wait(300); await drain(); await pr;
    check(ev('BOT.bf.find(c => c.n === "KI-Bär").phased') === true, 'Teferi, Master: KI-Bär phast aus');
    ev('S.extraTurns = 0'); await run(tm, /two extra turns/); await drain(); check(ev('S.extraTurns') === 2, `Teferi, Master −10: zwei zusätzliche Züge (${ev('S.extraTurns')})`); }
  // Temur Battle Rage: Doppelschlag, Trampeln nur mit Stärke 4+
  await reset(); { const b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(b); const pr = spell('Temur Battle Rage'); await wait(200); await clickCard('Bär'); await wait(300); await drain(); await pr;
    check(kw(b, 'double strike') && !kw(b, 'trample'), 'Temur Battle Rage: Doppelschlag, ohne Riese kein Trampeln'); }
  await reset(); { const b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(b, N('Riese', 'Creature — Giant', '', {pw:4, tg:4})); const pr = spell('Temur Battle Rage'); await wait(200); await clickCard('Bär'); await wait(300); await drain(); await pr;
    check(kw(b, 'double strike') && kw(b, 'trample'), 'Temur Battle Rage: mit Riese (Stärke 4) auch Trampeln'); }
  // Terror of the Peaks: Schaden = Stärke der eintretenden Kreatur; KI zahlt 3 Leben fürs Zielen
  await reset(); { const tp = C('Terror of the Peaks', {pw:5, tg:4}); const g = N('Riese', 'Creature — Giant', '', {pw:3, tg:3}); put(tp, g); const o = opp('KI-Riese', {pw:3, tg:3});
    const pr = ev('runTrigger')(tp, abil(tp, /that creature's power/), {kind:"enter", c:g}); await wait(300); await clickCard('KI-Riese'); await wait(300); await drain(); await pr;
    check(ev('BOT.gy.some(c => c.n === "KI-Riese")'), `Terror of the Peaks: 3 Schaden töten den KI-Riesen (${ev('BOT.gy.map(c => c.n).join()')})`);
    check(ev('botPayWard')(tp, 'Schock', true) === true && ev('BOT.life') === 17, `Terror of the Peaks: KI zahlt 3 Leben für einen Zauber (${ev('BOT.life')})`);
    ev('botPayWard')(tp, 'Fähigkeit', false); check(ev('BOT.life') === 17, 'Terror of the Peaks: Fähigkeiten kosten kein Leben'); }
  // Swarmyard Massacre: zwei Eichhörnchen, dann -2/-2 für Nicht-Insekten usw.
  await reset(); { put(N('Riese', 'Creature — Giant', '', {pw:3, tg:3})); opp('KI-Bär', {pw:2, tg:2}); opp('KI-Ratte', {pw:1, tg:1, type:'Creature — Rat'});
    await spell('Swarmyard Massacre'); await wait(300); await drain();
    const r = S().bf.find(c => c.n === 'Riese'), sq = S().bf.filter(c => /Squirrel/.test(c.type || ''));
    check(sq.length === 2 && r && pt(r) === '1/1' && ev('BOT.gy.some(c => c.n === "KI-Bär")') && ev('BOT.bf.some(c => c.n === "KI-Ratte")'), `Swarmyard Massacre: 2 Eichhörnchen, Riese 1/1, KI-Bär tot, KI-Ratte lebt (${sq.length}, ${r && pt(r)}, ${ev('BOT.gy.map(c => c.n).join()')})`); }
  // Sword of Feast and Famine: KI wirft ab, meine Länder enttappen
  await reset(); { const sw = C('Sword of Feast and Famine'), b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); const l = N('Wald', 'Basic Land — Forest', '', {tap:true}); put(sw, b, l); sw.eq = b.u; ev('BOT.hand = [newCard({n:"KI-Karte", type:"Sorcery", o:"", cmc:3})]; botChanged()');
    const pr = ev('runTrigger')(sw, abil(sw, /discards a card/), {kind:"combatDamage", c:b, pid:"bot", much:4}); await wait(400); await drain(); await pr;
    check(!l.tap && ev('BOT.gy.some(c => c.n === "KI-Karte")'), `Sword of Feast and Famine: Wald enttappt, KI wirft ab (${l.tap})`); }
  // The Gitrog Monster: Land opfern oder sich selbst
  await reset(); { const gm = C('The Gitrog Monster', {pw:6, tg:6}), l = N('Sumpf', 'Basic Land — Swamp', ''); put(gm, l);
    const pr = ev('runTrigger')(gm, abil(gm, /unless you sacrifice a land/), {kind:"upkeep"}); await wait(300); await clickCard('Sumpf'); await wait(300); await drain(); await pr;
    check(S().gy.some(c => c.n === 'Sumpf') && S().bf.includes(gm), 'The Gitrog Monster: Sumpf geopfert, Monster bleibt'); }
  await reset(); { const gm = C('The Gitrog Monster', {pw:6, tg:6}); put(gm);
    const pr = ev('runTrigger')(gm, abil(gm, /unless you sacrifice a land/), {kind:"upkeep"}); await wait(300); await drain(); await pr;
    check(S().gy.includes(gm), 'The Gitrog Monster: ohne Land wird es geopfert'); }
  // Steamcore Scholar: zwei ziehen, eine Spontankarte abwerfen statt zwei
  await reset(); { const sc = C('Steamcore Scholar', {pw:3, tg:2}); put(sc); ev('S.hand = [newCard({n:"Blitz", type:"Instant", o:""}), newCard({n:"Wald", type:"Basic Land — Forest", o:""})]; commit()');
    const pr = ev('runTrigger')(sc, abil(sc, /draw two cards/), {kind:"enter", c:sc}); await wait(300); await clickCard('Blitz'); await wait(300); await drain(); await pr;
    check(S().hand.length === 3 && S().gy.some(c => c.n === 'Blitz'), `Steamcore Scholar: zieht 2, wirft nur Blitz ab (${S().hand.length})`); }
  // Stonehorn Dignitary: KI greift bis zu meinem nächsten Zug nicht an
  await reset(); { const sd = C('Stonehorn Dignitary', {pw:1, tg:4}); put(sd); ev('S.locks = []');
    const pr = ev('runTrigger')(sd, abil(sd, /skips their next combat/), {kind:"enter", c:sd}); await wait(300); await click('KI'); await wait(300); await drain(); await pr;
    check(!!ev('withBot("bot", () => botAttackLocked())'), `Stonehorn Dignitary: KI-Angriff gesperrt (${ev('JSON.stringify(S.locks)')})`); }
  // Tempt with Discovery: KI nimmt an → ich suche zwei Länder
  await reset(); { ev('S.library = [newCard({n:"Wald", type:"Basic Land — Forest", o:""}), newCard({n:"Insel", type:"Basic Land — Island", o:""}), newCard({n:"Bär", type:"Creature — Bear", o:""})]; commit()');
    const pr = spell('Tempt with Discovery'); for(let i = 0; i < 6; i++){ await wait(250); if(!(await clickCard('Wald')) && !(await clickCard('Insel'))) await click('OK'); } await drain(); await pr;
    check(S().bf.filter(c => ev("isLand")(c)).length === 2 && ev('BOT.bf.some(c => /Land/.test(c.type))'), `Tempt with Discovery: ich 2 Länder, KI 1 Land (${S().bf.map(c => c.n).join()})`); }
  // Tempt with Bunnies: KI nimmt an → ich ziehe 2, habe 2 Hasen, KI hat einen
  await reset(); { const h0 = S().hand.length; await spell('Tempt with Bunnies'); await wait(400); await drain();
    check(S().hand.length === h0 + 2 && S().bf.filter(c => /Rabbit/.test(c.type || '')).length === 2 && ev('BOT.bf.some(c => /Rabbit/.test(c.type || ""))'), `Tempt with Bunnies: 2 Karten, 2 Hasen, KI 1 Hase (${S().hand.length - h0}, ${S().bf.map(c => c.n).join()})`); }
  // Tetsuko: Kreaturen mit Stärke oder Widerstand ≤ 1 unblockbar
  await reset(); { const te = C('Tetsuko Umezawa, Fugitive', {pw:1, tg:3}), b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(te, b); const o = opp('KI-Bär', {pw:2, tg:2});
    check(!ev('canBlock')(o, te) && ev('canBlock')(o, b), 'Tetsuko: Tetsuko (1/3) unblockbar, Bär (2/2) nicht'); }
  // Syr Ginger: Schlüsselwörter nur, wenn ein Gegner einen Planeswalker hat
  await reset(); { const sg = C('Syr Ginger, the Meal Ender', {pw:1, tg:1}); put(sg); check(!kw(sg, 'haste'), 'Syr Ginger: ohne gegnerischen Planeswalker keine Eile');
    w.__p = N('KI-Walker', 'Legendary Planeswalker — Test', '', {c:3}); ev('BOT.bf.push(window.__p); botChanged(); commit()');
    check(kw(sg, 'haste') && kw(sg, 'trample') && kw(sg, 'hexproof'), 'Syr Ginger: mit KI-Planeswalker Eile, Trampeln, Fluchsicher'); }

  // The Master of Lake-town: Lebensverlust → mahlen (auch ich); Tod → je Friedhof mit 7+ Karten ziehen
  await reset(); { const ml = C('The Master of Lake-town', {pw:1, tg:3}); put(ml); const l0 = S().library.length;
    ev('S.life -= 2; commit()'); await wait(400); await drain();
    check(S().library.length === l0 - 2, `The Master of Lake-town: ich verliere 2 → mahle 2 (${l0 - S().library.length})`);
    const b0 = ev('BOT.library.length'); ev('lifeChanged("bot", -3)'); await wait(400); await drain();
    check(ev('BOT.library.length') === b0 - 3, `The Master of Lake-town: KI verliert 3 → mahlt 3 (${b0 - ev('BOT.library.length')})`);
    ev('BOT.gy = Array(7).fill(0).map(() => newCard({n:"X", type:"Instant", o:""})); botChanged(); S.gy = Array(3).fill(0).map(() => newCard({n:"Y", type:"Instant", o:""})); commit()'); const h0 = S().hand.length;
    const pr = ev('runTrigger')(ml, abil(ml, /graveyard with seven/), {kind:"die", c:ml}); await wait(300); await drain(); await pr;
    check(S().hand.length === h0 + 1, `The Master of Lake-town: ein Friedhof mit 7+ Karten → 1 Karte (${S().hand.length - h0})`); }
  // The Ozolith: Marken einer verschwundenen Kreatur sammeln und im Kampf weitergeben
  await reset(); { const oz = C('The Ozolith'), b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2, c:2}), r = N('Riese', 'Creature — Giant', '', {pw:3, tg:3}); b.c = 2; put(oz, b, r);
    ev(`moveCard("${b.u}", "gy"); commit()`); await wait(400); await drain();
    check(oz.c === 2, `The Ozolith: übernimmt zwei +1/+1-Marken (${oz.c})`);
    const pr = ev('runTrigger')(oz, abil(oz, /move all counters/), {kind:"combat"}); await wait(300); await click('Ja'); await wait(200); await clickCard('Riese'); await wait(300); await drain(); await pr;
    check(!oz.c && pt(r) === '5/5', `The Ozolith: Marken auf den Riesen (${oz.c}, ${pt(r)})`); }

  // The Balrog of Moria: stirbt → sich verbannen, KI-Kreatur verbannen; Cycling → zwei Schätze
  await reset(); { const bg = C('The Balrog of Moria', {pw:7, tg:7}); S().gy.push(bg); opp('KI-Bär', {pw:2, tg:2}); ev('commit()');
    const pr = ev('runTrigger')(bg, abil(bg, /you may exile it/), {kind:"die", c:bg}); await wait(300); await click('Ja'); await wait(200); await clickCard('KI-Bär'); await wait(300); await drain(); await pr;
    check(S().ex.includes(bg) && ev('BOT.ex.some(c => c.n === "KI-Bär")'), `The Balrog of Moria: Balrog und KI-Bär im Exil (${ev('BOT.ex.map(c => c.n).join()')})`); }
  await reset(); { const bg = C('The Balrog of Moria', {pw:7, tg:7}); S().gy.push(bg); ev('commit()'); w.__bg = bg; ev('abilEvent({kind:"cycle", c:window.__bg}, [window.__bg])'); await wait(400); await drain();
    check(S().bf.filter(c => /Treasure/.test(c.type || c.n)).length === 2, `The Balrog of Moria: Cycling → zwei Schätze (${S().bf.map(c => c.n).join()})`); }

  // Squirrel Nest: verzaubertes Land hat «{T}: Eichhörnchen»
  await reset(); { const sn = C('Squirrel Nest'), l = N('Wald', 'Basic Land — Forest', ''); put(sn, l); sn.eq = l.u;
    const it = ev('abilMenuItems')(l, 'bf').find(i => /Squirrel Nest/.test(i.l)); check(!!it, 'Squirrel Nest: Wald hat die verliehene Fähigkeit');
    if(it){ it.f(); await wait(400); await drain(); } check(l.tap && S().bf.some(c => /Squirrel/.test(c.type || '') && c.tok), `Squirrel Nest: Wald getappt, Eichhörnchen-Token (${S().bf.map(c => c.n).join()})`); }
  // The Odd Acorn Gang: Eichhörnchen haben «{T}: Target Squirrel gets +2/+2 and gains trample»
  await reset(); { const og = C('The Odd Acorn Gang', {pw:5, tg:5}), sq = N('Eichhörnchen', 'Creature — Squirrel', '', {pw:1, tg:1}), b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(og, sq, b);
    check(!ev('abilMenuItems')(b, 'bf').some(i => /Odd Acorn/.test(i.l)), 'The Odd Acorn Gang: Bär hat die Fähigkeit nicht');
    const it = ev('abilMenuItems')(sq, 'bf').find(i => /Odd Acorn/.test(i.l)); check(!!it, 'The Odd Acorn Gang: Eichhörnchen hat die Fähigkeit');
    if(it){ it.f(); await wait(300); await clickCard('Odd Acorn'); await wait(300); await drain(); }
    check(sq.tap && pt(og) === '7/7' && kw(og, 'trample'), `The Odd Acorn Gang: Eichhörnchen getappt, Gang 7/7 mit Trampeln (${sq.tap}, ${pt(og)})`); }

  // The Book of Exalted Deeds: Engel bekommt «You can't lose the game»
  await reset(); { const bk = C('The Book of Exalted Deeds'), an = N('Engel', 'Creature — Angel', 'Flying', {pw:3, tg:3}); put(bk, an);
    const pr = run(bk, /enlightened counter/); await wait(200); await clickCard('Engel'); await wait(300); await drain(); await pr;
    check(/You can't lose the game/.test(an.o) && an.enlightened === 1, 'The Book of Exalted Deeds: Engel hat die Fähigkeit und die Marke'); }
  // The Black Gate: meine Kreatur kann von der KI (mehr Leben) nicht geblockt werden
  await reset(); { const bg = C('The Black Gate'), b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(bg, b); const o = opp('KI-Bär', {pw:2, tg:2}); ev('BOT.life = 25; S.life = 20');
    const pr = run(bg, /most life/); await wait(200); await clickCard('Bär'); await wait(300); await drain(); await pr;
    check(!ev('canBlock')(o, b), 'The Black Gate: KI-Bär kann den Bären nicht blocken'); }
  // Summons of Saruman: X = 2, gemahlene Hexerei mit Manawert 2 gratis
  await reset(); { ev('S.library = [newCard({n:"Lava", type:"Sorcery", o:"You gain 3 life.", mc:"{1}{R}", cmc:2}), newCard({n:"Wald", type:"Basic Land — Forest", o:""}), newCard({n:"Insel", type:"Basic Land — Island", o:""})]; commit()');
    w.__sp = C('Summons of Saruman'); w.__sp.lastX = 2; const pr = ev('abilSpellResolve')(w.__sp); await wait(300); await clickCard('Lava'); await wait(600); await drain(); await pr;
    const army = S().bf.find(c => /Army/.test(c.type || ''));
    check(army && army.c === 2 && S().gy.some(c => c.n === 'Wald') && S().life === 23, `Summons of Saruman: Armee mit 2 Marken, Lava gratis gewirkt (${army && army.c}, ${S().life}, ${S().gy.map(c => c.n).join()})`); }

  // The Last Agni Kai: Kampf 5 gegen 2/2 → 3 Überschuss → {R}{R}{R}, rotes Mana bleibt
  await reset(); { const g = N('Riese', 'Creature — Giant', '', {pw:5, tg:5}); put(g); opp('KI-Bär', {pw:2, tg:2});
    const pr = spell('The Last Agni Kai'); for(let i = 0; i < 3; i++){ await wait(250); if(!(await clickCard('Riese'))) await clickCard('KI-Bär'); } await wait(300); await drain(); await pr;
    check(ev('poolOf().R') === 3 && ev('BOT.gy.some(c => c.n === "KI-Bär")'), `The Last Agni Kai: KI-Bär tot, {R}{R}{R} im Pool (${ev('poolOf().R')})`);
    ev('emptyPool("Phase")'); check(ev('poolOf().R') === 3, `The Last Agni Kai: rotes Mana bleibt beim Phasenwechsel (${ev('poolOf().R')})`); }
  // Szarel: Opfern in meinem Zug → Marken in Höhe seiner Stärke
  await reset(); { const sz = C('Szarel, Genesis Shepherd', {pw:2, tg:2}), b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}), a = N('Kiste', 'Artifact', ''); put(sz, b, a);
    w.__a = a; ev('moveCard(window.__a.u, "gy"); abilEvent({kind:"youSac", c:window.__a})'); await wait(300); await clickCard('Bär'); await wait(300); await drain();
    check(b.c === 2 && pt(b) === '4/4', `Szarel: Bär bekommt 2 Marken (${b.c})`); }
  // Surrak: KI zielt mit Removal auf meine Kreatur → ich ziehe
  await reset(); { const su = C('Surrak, Elusive Hunter', {pw:4, tg:3}); put(su); const h0 = S().hand.length;
    ev('botPayWard')(su, 'Schock', true); await wait(400); await drain();
    check(S().hand.length === h0 + 1, `Surrak: ziehe eine Karte, wenn die KI zielt (${S().hand.length - h0})`); }
  // Tekuthal: Proliferate zweimal
  await reset(); { const tk = C('Tekuthal, Inquiry Dominus', {pw:3, tg:5}), b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); b.c = 1; put(tk, b);
    w.__src = N('Quelle', 'Sorcery', ''); const pr = ev('proliferate(window.__src)'); for(let i = 0; i < 2; i++){ await wait(250); await clickCard('Bär'); await click('OK'); await click('Fertig'); await click('Weiter'); } await drain(); await pr;
    check(b.c === 3, `Tekuthal: zweimal Proliferate → 3 Marken (${b.c})`); }

  // The Great Goblin: Marke auf einen Goblin → 2 Schaden an die KI; anderer Goblin stirbt → oberste Karte ins Exil
  await reset(); { const gg = C('The Great Goblin', {pw:2, tg:2}), gb = N('Kobold', 'Creature — Goblin', '', {pw:1, tg:1}), b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(gg, gb, b);
    w.__b = b; ev('abilEvent({kind:"countersOn", c:window.__b})'); await wait(300); await drain(); check(ev('BOT.life') === 20, 'The Great Goblin: Marke auf den Bären löst nicht aus');
    w.__g = gb; ev('abilEvent({kind:"countersOn", c:window.__g})'); await wait(300); await click('KI'); await wait(300); await drain();
    check(ev('BOT.life') === 18, `The Great Goblin: Marke auf den Kobold → KI 18 (${ev('BOT.life')})`);
    const l0 = S().library.length; ev('moveCard(window.__g.u, "gy")'); await wait(400); await drain();
    check(S().library.length === l0 - 1 && S().ex.length === 1, `The Great Goblin: Kobold stirbt → oberste Karte ins Exil (${S().ex.map(c => c.n).join()})`); }

  // Tato Farmer: Landfall → zwei Strahlungsmarken; {T}: gemahlenes Land getappt ins Spiel
  await reset(); { const tf = C('Tato Farmer', {pw:2, tg:3}); tf.sick = false; put(tf); const r0 = ev('marksOf().RAD') || 0;
    const pr = ev('runTrigger')(tf, abil(tf, /rad counters/), {kind:"enter", c:N('Wald', 'Basic Land — Forest', '')}); await wait(300); await click('Ja'); await wait(200); await drain(); await pr;
    check((ev('marksOf().RAD') || 0) - r0 === 2, `Tato Farmer: zwei Strahlungsmarken (${ev('marksOf().RAD')})`);
    ev('BOT.library = [newCard({n:"KI-Sumpf", type:"Basic Land — Swamp", o:""}), newCard({n:"KI-Bär", type:"Creature — Bear", o:"", pw:2, tg:2})]; botChanged()');
    await ev('requestOpp("bot", {kind:"mill", n:2, src:"Test"})'); await wait(100); w.__old = N('Alt-Wald', 'Basic Land — Forest', ''); ev('S.gy.push(window.__old); commit()');
    const pr2 = run(tf, /milled this turn/); await wait(300); const shown = cardsShown().join('|'); await clickCard('KI-Sumpf'); await wait(400); await drain(); await pr2;
    const l = S().bf.find(c => c.n === 'KI-Sumpf'); check(!/Alt-Wald|KI-Bär/.test(shown) && l && l.tap, `Tato Farmer: nur das gemahlene Land zur Wahl, KI-Sumpf getappt bei mir (${shown})`); }
  // The Master, Transcendent: gemahlene Kreatur als grüner 3/3-Mutant
  await reset(); { const mt = C('The Master, Transcendent', {pw:2, tg:2}); mt.sick = false; put(mt); ev('S.library = [newCard({n:"Drache", type:"Creature — Dragon", o:"Flying", pw:5, tg:5})]; commit()');
    await steps(mt, ev('parseSteps')('Mill a card.', mt)); await drain();
    const pr = run(mt, /milled this turn/); await wait(300); await clickCard('Drache'); await wait(300); await drain(); await pr;
    const dr = S().bf.find(c => c.n === 'Drache'); check(dr && pt(dr) === '3/3' && /Mutant/.test(dr.type) && !/Dragon/.test(dr.type), `The Master, Transcendent: Drache als 3/3-Mutant (${dr && pt(dr)}, ${dr && dr.type})`); }
  // Teferi's Puzzle Box: im Ziehschritt Hand unter die Bibliothek, gleich viele ziehen
  await reset(); { const pb = C("Teferi's Puzzle Box"); put(pb); ev('S.hand = [newCard({n:"A", type:"Instant", o:""}), newCard({n:"B", type:"Instant", o:""})]; S.library = Array(5).fill(0).map((_, i) => newCard({n:"Neu" + i, type:"Sorcery", o:""})); commit()');
    ev('S.deck = S.library.slice(); S.turn = 5; onMyTurnStart()'); await wait(300); await drain();
    check(S().hand.length === 3 && !S().hand.some(c => /^(A|B|Neu0)$/.test(c.n)) && S().library.slice(-3).map(c => c.n).join() === 'A,B,Neu0', `Teferi's Puzzle Box: Hand (A, B, gezogene Neu0) unten, drei neue Karten (${S().hand.map(c => c.n).join()} / ${S().library.map(c => c.n).join()})`);
    ev('BOT.hand = [newCard({n:"KA", type:"Instant", o:""})]; botChanged()'); check(ev('puzzleBoxes()') === 1, 'Teferi\'s Puzzle Box: wird gezählt'); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
