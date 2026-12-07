// Nacht 07.12.2026: offene Karten aus oracle_decks.json – Text aus night20261207_cards.json (Scryfall)
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'night20261207_cards.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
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

  // ---- Paket 1: Empower Jace, Teamwork, Scalelord Reckoner, Fighter Class ----
  ["Countersculpt", "Theorist's Sanctum", "Jace's Machinations", "We Say Thee Nay!", "Crossover Collaboration", "Scalelord Reckoner", "Fighter Class"].forEach(isAuto);

  // Empower Jace: ohne Jace-Token wird einer erzeugt, danach kommen die Marken auf denselben Token
  await reset(); {
    await spell("Jace's Machinations"); await drain();
    const jt = () => S().bf.filter(c => c.tok && /Planeswalker/.test(c.type) && /Jace/.test(c.type));
    check(jt().length === 1 && jt()[0].c === 8, `Jace's Machinations: Jace-Token mit 8 Loyalität (${jt().length}, ${jt()[0] && jt()[0].c})`);
    const cs = C('Countersculpt'); await ss(cs, 'Empower Jace 1.'); await drain();
    check(jt().length === 1 && jt()[0].c === 9, `Countersculpt: Empower Jace 1 auf denselben Token (${jt().length}, ${jt()[0] && jt()[0].c})`);
    const ts = C("Theorist's Sanctum"); put(ts); await run(ts, /Empower Jace 2/); await drain();
    check(jt()[0].c === 11, `Theorist's Sanctum: Empower Jace 2 (${jt()[0].c})`);
    const j = jt()[0]; check(!!abil(j, /Surveil 1/) && !!abil(j, /Draw a card/), 'Jace-Token: −1 Überwachen 1 und −3 Karte ziehen erkannt');
    w.__j = j; check(ev('cardCheck(window.__j).status') === 'auto', `Jace-Token: automatisch (${ev('cardCheck(window.__j).status')})`);
    check(/^#?|blau|U/.test(String(j.col)), `Jace-Token ist blau (${j.col})`); }

  // Teamwork beim Wirken: nur mit genug Stärke angeboten, getappte Kreaturen zählen
  await reset(); {
    const a1 = N('Elf A', 'Creature — Elf', '', {pw:1, tg:1}), a2 = N('Elf B', 'Creature — Elf', '', {pw:1, tg:1}); put(a1);
    const nay = C('We Say Thee Nay!'); S().hand.push(nay); w.__nay = nay;
    let pr = ev('castCosts(window.__nay)'); await wait(200);
    const asked1 = open() && [...d.querySelectorAll('#modalBox button')].some(b => /Teamwork/.test(b.textContent));
    check(!asked1, 'Teamwork: mit nur Stärke 1 keine Teamwork-Frage'); await drain(); await pr;
    put(a2); pr = ev('castCosts(window.__nay)'); await wait(200);
    await click('Mit Teamwork'); await wait(150); await clickCard('Elf A'); await clickCard('Elf B'); await click('Fertig'); await wait(150); const ok = await pr; await drain();
    check(ok !== false && nay.teamwork === true && a1.tap && a2.tap, `Teamwork: zwei 1/1 getappt, Zauber mit Teamwork (${ok}, ${nay.teamwork}, ${a1.tap}, ${a2.tap})`); }

  // We Say Thee Nay!: {2}, mit Teamwork {4}
  await reset(); {
    const n1 = C('We Say Thee Nay!'); const p1 = ss(n1, T['We Say Thee Nay!'].o.split('\n').slice(1).join('\n')); await wait(200);
    const t1 = d.querySelector('#modalBox') ? d.querySelector('#modalBox').textContent : '';
    check(/bezahlt \{2\}/.test(t1) && !/\{4\}/.test(t1), `We Say Thee Nay!: ohne Teamwork {2} (${t1.slice(0, 120)})`); await click('KI · Test hat bezahlt'); await drain(); await p1;
    const n2 = C('We Say Thee Nay!'); n2.teamwork = true; const p2 = ss(n2, T['We Say Thee Nay!'].o.split('\n').slice(1).join('\n')); await wait(200);
    const t2 = d.querySelector('#modalBox') ? d.querySelector('#modalBox').textContent : '';
    check(/bezahlt \{4\}/.test(t2), `We Say Thee Nay!: mit Teamwork {4} (${t2.slice(0, 120)})`); await click('KI · Test hat bezahlt'); await drain(); await p2; }

  // Crossover Collaboration: Treasure nur mit Teamwork
  await reset(); {
    const tre = () => S().bf.filter(c => c.tok && /Treasure/.test(c.n)).length;
    { const pr = spell('Crossover Collaboration'); await wait(300); await drain(); await pr; }
    check(tre() === 0, `Crossover Collaboration: ohne Teamwork kein Treasure (${tre()})`);
    check(S().ex.length === 2, `Crossover Collaboration: zwei Karten ins Exil (${S().ex.length})`);
    await spell('Crossover Collaboration', {teamwork:true}); await drain();
    check(tre() === 1, `Crossover Collaboration: mit Teamwork ein Treasure (${tre()})`); }

  // Scalelord Reckoner: KI zielt auf meinen Drachen → nichtland-bleibende Karte der KI zerstören
  await reset(); {
    const sr = C('Scalelord Reckoner', {pw:4, tg:4}); put(sr); const bear = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(bear);
    const victim = opp('Opferbär');
    await fire({kind:'oppTargets', c:bear, spell:true});
    check(ev('BOT.bf').includes(victim), 'Scalelord Reckoner: Bär (kein Drache) als Ziel löst nichts aus');
    const dr = N('Drache', 'Creature — Dragon', 'Flying', {pw:4, tg:4}); put(dr);
    w.__e = {kind:'oppTargets', c:dr, spell:true}; ev('abilEvent(window.__e)'); await wait(250); await click('Ja'); await wait(150); await clickCard('Opferbär'); await wait(250); await drain();
    check(!ev('BOT.bf').includes(victim), `Scalelord Reckoner: Drache als Ziel → Opferbär zerstört (${ev('BOT.bf').map(c => c.n)})`); }

  // Fighter Class Level 3: gezwungener Block der KI
  await reset(); {
    const fc = C('Fighter Class'); put(fc); const big = N('Riese', 'Creature — Giant', '', {pw:5, tg:5}); put(big);
    const small = opp('Wicht', {pw:1, tg:1});
    let bl = ev('botChooseBlocks')([big]); check(!bl.has(big.u), 'Fighter Class: ohne Zwang blockt die KI den 5/5 nicht');
    const prf = run(fc, /blocks it this combat/, {ev:{kind:'attack', c:big}}); await wait(250); await clickCard('Wicht'); await wait(150); await drain();
    check(small._forceBlk && small._forceBlk.u === big.u, 'Fighter Class: Wicht muss blocken (Markierung)');
    bl = ev('botChooseBlocks')([big]); check(bl.get(big.u) === small, `Fighter Class: KI blockt den 5/5 mit dem Wicht (${bl.get(big.u) && bl.get(big.u).n})`); }

  // ---- Paket 2: Standard Bearer, Folk Hero, Kambal ----
  ["Standard Bearer", "Folk Hero", "Kambal, Profiteering Mayor"].forEach(isAuto);

  // Standard Bearer: die KI muss beim Zielen meinen Flagbearer wählen
  await reset(); {
    const big = N('Riese', 'Creature — Giant', '', {pw:6, tg:6, cmc:6}); put(big);
    w.__pool = [big]; check(ev('bestTarget(window.__pool, null)') === big, 'Standard Bearer: ohne Flagbearer zielt die KI auf den Riesen');
    const sb = C('Standard Bearer', {pw:2, tg:2}); put(sb); w.__pool = [big, sb];
    check(ev('bestTarget(window.__pool, null)') === sb, `Standard Bearer: KI muss den Flagbearer wählen (${ev('bestTarget(window.__pool, null)').n})`);
    w.__pool = [big]; check(ev('bestTarget(window.__pool, null)') === big, 'Standard Bearer: ist er kein mögliches Ziel, bleibt der Riese'); }

  // Folk Hero: Zauber mit gemeinsamem Kreaturtyp → einmal pro Zug ziehen
  await reset(); {
    put(C('Folk Hero')); const cm = N('Elfenkommandeur', 'Legendary Creature — Elf Druid', '', {pw:2, tg:2, cmdr:true}); put(cm);
    const h0 = S().hand.length;
    w.__s = N('Waldläufer', 'Creature — Human Ranger', '', {pw:1, tg:1}); ev('markOnCast(window.__s)'); await wait(80);
    check(S().hand.length === h0, `Folk Hero: Mensch teilt keinen Typ – nichts (${S().hand.length - h0})`);
    w.__s = N('Elfenkrieger', 'Creature — Elf Warrior', '', {pw:2, tg:2}); ev('markOnCast(window.__s)'); await wait(80);
    check(S().hand.length === h0 + 1, `Folk Hero: Elf → eine Karte (${S().hand.length - h0})`);
    w.__s = N('Elfenmystiker', 'Creature — Elf Druid', '', {pw:1, tg:1}); ev('markOnCast(window.__s)'); await wait(80);
    check(S().hand.length === h0 + 1, `Folk Hero: nur einmal pro Zug (${S().hand.length - h0})`); }

  // Kambal: Token der KI treten ein → getappte Kopien
  await reset(); {
    const kb = C('Kambal, Profiteering Mayor', {pw:2, tg:2}); put(kb); ev('renderAll()'); await wait(50);
    w.__t1 = N('Soldat', 'Token Creature — Soldier', '', {pw:1, tg:1, tok:true}); w.__t2 = N('Soldat', 'Token Creature — Soldier', '', {pw:1, tg:1, tok:true});
    const l0 = ev('BOT.life');
    ev('BOT.bf.push(window.__t1, window.__t2); botChanged(); commit(); renderAll()'); await wait(300); for(let i = 0; i < 4; i++){ await click('Ja'); await wait(250); } await drain();
    const cp = S().bf.filter(c => c.tok && c.n === 'Soldat');
    check(cp.length === 2 && cp.every(c => c.tap), `Kambal: zwei getappte Soldaten-Kopien (${cp.length}, ${cp.map(c => c.tap)})`);
    check(ev('BOT.life') === l0 - 1, `Kambal: eigene Token → Gegner verliert 1 (${ev('BOT.life') - l0})`);
    w.__t3 = N('Soldat 2', 'Token Creature — Soldier', '', {pw:1, tg:1, tok:true});
    ev('BOT.bf.push(window.__t3); botChanged(); commit(); renderAll()'); await wait(300); await click('Ja'); await wait(200); await drain();
    check(S().bf.filter(c => c.tok && /^Soldat/.test(c.n)).length === 2, 'Kambal: nur einmal pro Zug'); }

  // ---- Paket 3: Discover X, Hashaton ----
  ["Monstrous Vortex", "Pantlaza, Sun-Favored", "Hashaton, Scarab's Fist"].forEach(isAuto);
  const lib3 = () => { w.__lib = [N('Forest', 'Basic Land — Forest', ''), N('Riesending', 'Creature — Beast', '', {cmc:6, pw:6, tg:6}), N('Grizzly', 'Creature — Bear', '', {cmc:3, pw:2, tg:2})]; ev('S.library = window.__lib'); };

  // Monstrous Vortex: Kreaturenzauber mit Stärke 5+ → Discover X (X = Manawert)
  await reset(); {
    put(C('Monstrous Vortex')); lib3();
    w.__s = N('Kleiner', 'Creature — Elf', '', {cmc:4, pw:4, tg:4}); ev('markOnCast(window.__s)'); await wait(300); await drain();
    check(S().library.length === 3 && !S().hand.some(c => c.n === 'Grizzly'), 'Monstrous Vortex: Stärke 4 → kein Discover');
    w.__s = N('Grosser', 'Creature — Beast', '', {cmc:5, pw:5, tg:5}); ev('markOnCast(window.__s)'); await wait(300); await click('Nein'); await wait(200); await drain();
    check(S().hand.some(c => c.n === 'Grizzly') && S().library.some(c => c.n === 'Riesending'), `Monstrous Vortex: Discover 5 überspringt das 6er und findet Grizzly (Hand: ${S().hand.map(c => c.n)})`); }

  // Pantlaza: Dinosaurier tritt ein → Discover X (X = Widerstandskraft), einmal pro Zug
  await reset(); {
    put(C('Pantlaza, Sun-Favored', {pw:3, tg:3})); lib3();
    w.__dn = N('Dino', 'Creature — Dinosaur', '', {cmc:2, pw:2, tg:2}); ev('S.bf.push(window.__dn); markOnMove(window.__dn, null, "bf"); commit()'); await wait(300); await click('Ja'); await wait(150); await click('Nein'); await wait(200); await drain();
    check(!S().hand.some(c => c.n === 'Grizzly') && S().library.length === 3, `Pantlaza: Widerstandskraft 2 → Grizzly (MW 3) nicht gefunden (Hand: ${S().hand.map(c => c.n)})`);
    ev('TURN.n++; commit()'); lib3();
    w.__dn = N('Dino 2', 'Creature — Dinosaur', '', {cmc:4, pw:4, tg:4}); ev('S.bf.push(window.__dn); markOnMove(window.__dn, null, "bf"); commit()'); await wait(300); await click('Ja'); await wait(150); await click('Nein'); await wait(200); await drain();
    check(S().hand.some(c => c.n === 'Grizzly'), `Pantlaza: Widerstandskraft 4 → Grizzly auf die Hand (Hand: ${S().hand.map(c => c.n)})`); }

  // Hashaton: abgeworfene Kreaturenkarte → {2}{U} → getappte 4/4 schwarze Zombie-Kopie
  await reset(); {
    put(C('Hashaton, Scarab\'s Fist', {pw:2, tg:2})); ev('S.pool = emptyPoolObj(); S.pool.U = 1; S.pool.C = 2; commit()');
    w.__dc = N('Flieger', 'Creature — Bird', 'Flying', {cmc:2, pw:1, tg:1}); ev('S.gy.push(window.__dc); abilEvent({kind:"youDiscard", c:window.__dc})'); await wait(300);
    for(let i = 0; i < 3 && open(); i++){ if(!(await click('Ja')) && !(await click('Bezahlen')) && !(await click('Zahlen'))) break; await wait(200); } await drain();
    const z = S().bf.find(c => c.tok && c.n === 'Flieger');
    check(z && ev('power')(z) === 4 && ev('tough')(z) === 4 && z.tap && /Zombie/.test(z.type) && !/Bird/.test(z.type) && ev('kwHas')(z, 'flying'), `Hashaton: getappte 4/4 Zombie-Kopie mit Flying (${z && [z.type, ev('power')(z), ev('tough')(z), z.tap]})`); }

  // ---- Paket 4: First Day of Class (Learn), Augur of Autumn ----
  ["First Day of Class", "Augur of Autumn"].forEach(isAuto);

  // First Day of Class: Kreaturen, die diesen Zug eintreten, erhalten +1/+1 und Eile; Learn = abwerfen und ziehen
  await reset(); {
    w.__h = N('Ballast', 'Sorcery', ''); ev('S.hand.push(window.__h); commit()');
    const pr = spell('First Day of Class'); await wait(250); await click('Eine Karte abwerfen'); await wait(150); await clickCard('Ballast'); await wait(200); await drain(); await pr;
    check(S().gy.some(c => c.n === 'Ballast') && S().hand.length === 1, `First Day of Class: Learn wirft Ballast ab und zieht (Hand ${S().hand.map(c => c.n)})`);
    w.__k = N('Rekrut', 'Creature — Human', '', {pw:1, tg:1}); ev('S.bf.push(window.__k); markOnMove(window.__k, null, "bf"); commit()'); await wait(150); await drain();
    const k = w.__k; check(k.c === 1 && ev('kwHas')(k, 'haste'), `First Day of Class: Rekrut mit +1/+1-Marke und Eile (${k.c}, ${ev('kwHas')(k, 'haste')})`);
    ev('TURN.n++; commit()');
    w.__k2 = N('Rekrut 2', 'Creature — Human', '', {pw:1, tg:1}); ev('S.bf.push(window.__k2); markOnMove(window.__k2, null, "bf"); commit()'); await wait(150); await drain();
    check(!(w.__k2.c > 0), 'First Day of Class: im nächsten Zug nichts mehr'); }

  // Learn mit einer Lektion im Sideboard
  await reset(); {
    ev('S.deck = [{n:"Lektion", type:"Sorcery — Lesson", o:"Draw a card.", sb:true}]; S.wished = []');
    w.__src = C('First Day of Class'); const pr = ev('runSteps([{t:"learn"}], window.__src, {})'); await wait(200); await click('Lektion aus dem Sideboard'); await wait(150); await clickCard('Lektion'); await wait(150); await drain(); await pr;
    check(S().hand.some(c => c.n === 'Lektion'), `Learn: Lektion aus dem Sideboard auf die Hand (${S().hand.map(c => c.n)})`);
    const pr2 = ev('runSteps([{t:"learn"}], window.__src, {})'); await wait(200);
    check(![...d.querySelectorAll('#modalBox button')].some(b => /Lektion aus dem Sideboard/.test(b.textContent)), 'Learn: dieselbe Lektion nur einmal'); await click('Nichts'); await drain(); await pr2; }

  // Augur of Autumn: Kreaturen von oben erst mit drei verschiedenen Stärken
  await reset(); {
    const au = C('Augur of Autumn', {pw:2, tg:3}); put(au); w.__au = au;
    const hasTop = () => ev('abilMenuItems(window.__au, "bf")').some(it => it && /Oberste Karte wirken \(Kreatur\)/.test(it.l || ''));
    put(N('Eins', 'Creature — Elf', '', {pw:1, tg:1}));
    check(!hasTop(), 'Augur of Autumn: zwei verschiedene Stärken – nicht von oben');
    put(N('Drei', 'Creature — Elf', '', {pw:3, tg:3}));
    check(hasTop(), 'Augur of Autumn: drei verschiedene Stärken – Kreaturen von oben wirken'); }

  // ---- Paket 5: Dionus ----
  ["Dionus, Elvish Archdruid"].forEach(isAuto);
  await reset(); {
    put(C('Dionus, Elvish Archdruid', {pw:3, tg:3})); const elf = N('Elfe', 'Creature — Elf Druid', '', {pw:1, tg:1}), bear = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(elf, bear);
    w.__x = elf; ev('window.__x.tap = true; tapEvent(window.__x)'); await wait(200); await drain();
    check(!elf.tap && elf.c === 1, `Dionus: Elfe enttappt sich und erhält +1/+1 (${elf.tap}, ${elf.c})`);
    ev('window.__x.tap = true; tapEvent(window.__x)'); await wait(200); await drain();
    check(elf.tap && elf.c === 1, `Dionus: nur einmal pro Zug (${elf.tap}, ${elf.c})`);
    w.__x = bear; ev('window.__x.tap = true; tapEvent(window.__x)'); await wait(200); await drain();
    check(bear.tap && !(bear.c > 0), 'Dionus: Bär (kein Elf) bleibt getappt');
    ev('TURN.active = BOT_ID; TURN.n++'); w.__x = elf; ev('window.__x.tap = true; tapEvent(window.__x)'); await wait(200); await drain();
    check(elf.tap && elf.c === 1, 'Dionus: im Zug des Gegners nichts'); ev('TURN.active = me.id'); }

  // ---- Paket 6: Communal Brewing ----
  ["Communal Brewing"].forEach(isAuto);
  await reset(); {
    ev('delete S.firstDay'); const cb = C('Communal Brewing'); put(cb); const bh = ev('BOT.hand.length');
    check(ev('parseAbilities')(cb).length === 1, `Communal Brewing: nur der Eintritts-Auslöser wird als Fähigkeit geführt (${ev('parseAbilities')(cb).length})`);
    const pr = run(cb, /ingredient/); await wait(250); await click('KI · Test'); await click('Weiter'); await wait(250); await drain(); await pr;
    check(ev('BOT.hand.length') === bh + 1 && cb.c === 2 && cb.cn === 'ingredient', `Communal Brewing: KI zieht, 2 Zutatenmarken (${ev('BOT.hand.length') - bh}, ${cb.c}, ${cb.cn})`);
    w.__k = N('Gewirkt', 'Creature — Bear', '', {pw:2, tg:2}); w.__k.wasCast = true; ev('S.bf.push(window.__k); markOnMove(window.__k, null, "bf"); commit()'); await wait(150); await drain();
    check(w.__k.c === 2, `Communal Brewing: gewirkte Kreatur kommt mit 2 +1/+1-Marken (${w.__k.c})`);
    w.__k2 = N('Hingelegt', 'Creature — Bear', '', {pw:2, tg:2}); ev('S.bf.push(window.__k2); markOnMove(window.__k2, null, "bf"); commit()'); await wait(150); await drain();
    check(!(w.__k2.c > 0), 'Communal Brewing: nicht gewirkte Kreatur ohne Marken'); }

  // ---- Paket 7: Clavileño ----
  ["Clavileño, First of the Blessed"].forEach(isAuto);
  await reset(); {
    const cl = C('Clavileño, First of the Blessed', {pw:2, tg:2}); put(cl); const v = N('Blutsauger', 'Creature — Vampire Rogue', '', {pw:2, tg:2}); put(v);
    ev('S.attacking = [window.__v = S.bf.find(c => c.n === "Blutsauger")].map(c => c.u); S.attackKey = turnKey()');
    const pr = run(cl, /Whenever you attack/); await wait(250); await clickCard('Blutsauger'); await wait(200); await drain(); await pr;
    check(/Demon/.test(v.type), `Clavileño: Blutsauger wird ein Dämon (${v.type})`);
    const h0 = S().hand.length; ev('moveCard(window.__v.u, "gy"); commit()'); await wait(400); await drain();
    const tk = S().bf.find(c => c.tok && /Vampire Demon/.test(c.type || '') );
    check(S().hand.length === h0 + 1 && tk && tk.tap && ev('power')(tk) === 4 && ev('tough')(tk) === 3 && ev('kwHas')(tk, 'flying'), `Clavileño: stirbt → Karte und getappter 4/3-Flieger (${S().hand.length - h0}, ${tk && [tk.n, tk.type, tk.tap]})`);
    check(!/Demon/.test(v.type), `Clavileño: im Friedhof wieder ohne Dämon (${v.type})`); }

  // ---- Paket 8: Grenzo ----
  ["Grenzo, Havoc Raiser"].forEach(isAuto);
  await reset(); {
    const gz = C('Grenzo, Havoc Raiser', {pw:2, tg:2}); put(gz);
    ev('BOT.library.unshift(newCard({n:"Feuerstoss", type:"Instant", mc:"{R}", cmc:1, o:"Feuerstoss deals 2 damage to any target."})); botChanged(); commit()');
    const pr = run(gz, /deals combat damage to a player/, {pid:BID, ev:{kind:'combatDamage', pid:BID}}); await wait(250);
    const btns = [...d.querySelectorAll('#modalBox button')].map(b => b.textContent.trim());
    const b2 = [...d.querySelectorAll('#modalBox button')].find(b => /Exile the top card/i.test(b.textContent)); if(b2){ b2.click(); await wait(150); await click('Ausführen'); await wait(400); } await drain(); await pr;
    const fx = S().ex.find(c => c.n === 'Feuerstoss');
    check(fx && fx.castKey && fx.anyMana === true, `Grenzo: oberste Karte der KI im Exil, wirkbar mit Mana beliebiger Farbe (${fx && [fx.castKey, fx.anyMana]}; ${btns.join(' | ').slice(0, 160)})`); }

  // ---- Paket 9: Case of the Uneaten Feast ----
  ["Case of the Uneaten Feast"].forEach(isAuto);
  await reset(); {
    w.__g = N('Grabkriecher', 'Creature — Zombie', '', {pw:1, tg:1}); w.__s2 = N('Grabzauber', 'Sorcery', 'Draw a card.'); ev('S.gy.push(window.__g, window.__s2); commit()');
    const lbl = x => ev('abilMenuItems')(x, 'gy').some(it => it && /Case of the Uneaten Feast/.test(it.l || ''));
    check(!lbl(w.__g), 'Case of the Uneaten Feast: vorher kein Wirken aus dem Friedhof');
    await ss(C('Case of the Uneaten Feast'), 'Creature cards in your graveyard gain "You may cast this card from your graveyard" until end of turn.'); await drain();
    check(lbl(w.__g) && !lbl(w.__s2), 'Case of the Uneaten Feast: Kreaturenkarte (nicht die Hexerei) aus dem Friedhof wirkbar');
    const it = ev('abilMenuItems')(w.__g, 'gy').find(x => x && /Case of the Uneaten Feast/.test(x.l || '')); it.f(); await wait(400); await drain();
    check(S().bf.includes(w.__g), `Case of the Uneaten Feast: Grabkriecher kommt ins Spiel (${S().bf.map(c => c.n)})`);
    ev('TURN.n++; S.turn = (S.turn || 0) + 1'); w.__g2 = N('Grabkriecher 2', 'Creature — Zombie', '', {pw:1, tg:1}); ev('S.gy.push(window.__g2)');
    check(!lbl(w.__g2), 'Case of the Uneaten Feast: nächster Zug nicht mehr'); }

  // ---- Paket 10: Ardyn ----
  ["Ardyn, the Usurper"].forEach(isAuto);
  await reset(); {
    const ar = C('Ardyn, the Usurper', {pw:4, tg:4}); put(ar);
    w.__g = N('Grabelf', 'Creature — Elf Warrior', 'Trample', {pw:1, tg:1}); ev('S.gy.push(window.__g); commit()');
    const pr = run(ar, /beginning of combat/); await wait(300); await clickCard('Grabelf'); await wait(300); await drain(); await pr;
    const tk = S().bf.find(c => c.tok && c.n === 'Grabelf');
    check(S().ex.includes(w.__g) && tk && ev('power')(tk) === 5 && ev('tough')(tk) === 5 && /Demon/.test(tk.type) && !/Elf/.test(tk.type) && ev('kwHas')(tk, 'trample'), `Ardyn: Grabelf verbannt, 5/5-Dämon-Kopie mit Trample (${tk && [tk.type, ev('power')(tk), ev('tough')(tk)]})`);
    const n0 = S().bf.length; const pr2 = run(ar, /beginning of combat/); await wait(300); await drain(); await pr2;
    check(S().bf.length === n0, 'Ardyn: ohne verbannte Karte kein Token'); }

  // ---- Paket 11: Ixhel ----
  ["Ixhel, Scion of Atraxa"].forEach(isAuto);
  await reset(); {
    const ix = C('Ixhel, Scion of Atraxa', {pw:3, tg:3}); put(ix); ev('BOT.poison = 2; botChanged(); commit()');
    let pr = run(ix, /end step/); await wait(300); await drain(); await pr;
    check(S().ex.length === 0, `Ixhel: mit 2 Giftmarken nichts (${S().ex.length})`);
    ev('BOT.poison = 3; BOT.library.unshift(newCard({n:"Giftbeute", type:"Creature — Rat", mc:"{B}", cmc:1, pw:1, tg:1, o:""})); botChanged(); commit()');
    pr = run(ix, /end step/); await wait(300); await drain(); await pr;
    const c = S().ex.find(x => x.n === 'Giftbeute');
    check(c && c.fd && c.castKey === 'perm' && c.playOk && c.anyMana, `Ixhel: oberste KI-Karte verdeckt im Exil, dauerhaft spielbar mit beliebigem Mana (${c && [c.fd, c.castKey, c.playOk, c.anyMana]})`); }

  // ---- Paket 12: The Irencrag ----
  ["The Irencrag"].forEach(isAuto);
  await reset(); {
    const ic = C('The Irencrag'); put(ic);
    w.__b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); ev('S.bf.push(window.__b); markOnMove(window.__b, null, "bf"); commit()'); await wait(300); await drain();
    check(!/Equipment/.test(ic.type), 'The Irencrag: nicht legendäre Kreatur löst nichts aus');
    w.__h = N('Held', 'Legendary Creature — Human Knight', '', {pw:2, tg:2}); ev('S.bf.push(window.__h); markOnMove(window.__h, null, "bf"); commit()'); await wait(300); await click('Ja'); await wait(250); await drain();
    check(/Equipment/.test(ic.type) && /^Equip \{3\}/m.test(ic.o) && !/Add \{C\}/.test(ic.o), `The Irencrag: wird Ausrüstung mit Equip {3} (${ic.type} | ${ic.o.replace(/\n/g, ' / ')})`);
    ic.eq = w.__h.u; ev('commit()'); check(ev('power')(w.__h) === 5 && ev('tough')(w.__h) === 5, `Everflame: ausgerüstete Kreatur +3/+3 (${ev('power')(w.__h)}/${ev('tough')(w.__h)})`);
    w.__ic = ic; ev('moveCard(window.__ic.u, "gy"); commit()'); await wait(100); await drain();
    check(!/Equipment/.test(ic.type) && /Add \{C\}/.test(ic.o), `The Irencrag: im Friedhof wieder die alte Karte (${ic.type})`); }

  // ---- Paket 13: Great Hall of the Biblioplex ----
  ["Great Hall of the Biblioplex"].forEach(isAuto);
  await reset(); {
    const gh = C('Great Hall of the Biblioplex'); put(gh);
    await run(gh, /becomes a 2\/4/); await drain();
    check(ev('isCreature')(gh) && ev('isLand')(gh) === false && /Land/.test(gh.type) && ev('power')(gh) === 2 && ev('tough')(gh) === 4, `Great Hall: 2/4-Zauberer-Kreatur, weiterhin Land (${gh.type}, ${ev('power')(gh)}/${ev('tough')(gh)})`);
    w.__s = N('Blitz', 'Instant', 'Draw a card.', {cmc:1}); ev('markOnCast(window.__s)'); await wait(300); await click('Ja'); await wait(150); await drain();
    check(ev('power')(gh) === 3, `Great Hall: Spontanzauber → +1/+0 (${ev('power')(gh)})`);
    w.__gh = gh; ev('moveCard(window.__gh.u, "gy"); commit()'); await wait(80);
    check(gh.type === 'Land' && gh.o === T['Great Hall of the Biblioplex'].o, `Great Hall: im Friedhof wieder ein Land (${gh.type})`); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
