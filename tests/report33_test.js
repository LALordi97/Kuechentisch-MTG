const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = Object.fromEntries(JSON.parse(fs.readFileSync('report33_cards.json', 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
const C = (n, x = {}) => ev('newCard')({...T[n], img:null, ...x});
const N = (n, type, o = '', x = {}) => ev('newCard')({n, type, o, img:null, ...x});
const title = () => ($('#modalBox h2') || {}).textContent || '';
const open = () => !$('#modal').hidden;
const click = async t => { const b = [...d.querySelectorAll('#modalBox button')].find(b => b.textContent.trim().startsWith(t)); if(b){ b.click(); await wait(40); } return !!b; };
const clickCard = async name => { const el = [...d.querySelectorAll('#modalBox .card')].find(e => !name || e.textContent.includes(name)); if(el){ el.click(); await wait(40); } return !!el; };
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()'); ev('LOOK.autoPay = false');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  const S = () => ev('S'), B = () => ev('BOT.life');
  const drain = async () => { for(let i = 0; i < 6 && open(); i++){ if(!(await click('Abbrechen')) && !(await click('Kein')) && !(await click('Nein')) && !(await click('Erledigt'))) break; await wait(40); } };
  const reset0 = () => ev('S.bf = []; S.hand = []; S.gy = []; S.ex = []; S.library = []; S.pool = emptyPoolObj(); S.lifeLock = null; S.protect = null; BOT.bf = []; botChanged(); TURN = {active:me.id, n:20, starter:me.id, phase:2}; commit()');
  const reset = async () => { await wait(80); await drain(); reset0(); await wait(20); };
  const lib = (...c) => { S().library.push(...c); ev('commit()'); };
  const btns = () => [...d.querySelectorAll('#modalBox button')].map(b => b.textContent.trim());
  const M = n => ev('cardMenu')(n.c, n.z);
  const cast = async c => { S().hand.push(c); ev('commit()'); ev("playAuto")(c.u); await wait(80); };
  const opt = {mc:''};
  // Demonic Consultation
  const settle = async (pref = /^(Ja|Weiter|OK|Erste|Die ersten)/) => { for(let i = 0; i < 40; i++){ await wait(50); if(!open()){ if(!ev('QDEPTH')) return; continue; } const b = [...d.querySelectorAll('#modalBox button')].find(b => pref.test(b.textContent.trim())); if(!b) return; b.click(); } };
  const inZ = (z, n) => S()[z].some(c => c.n === n);
  const put = (...cs) => { S().bf.push(...cs); ev('commit()'); };
  const act1 = async (c, i = 0) => { w.__ab = c; ev(`queued(() => activateAbility(window.__ab, parseAbilities(window.__ab).filter(a => a.kind === "act")[${i}]))`); await wait(150); };
  const bot = (js) => ev(`withBot("bot", () => { ${js} })`);
  const nc = o => JSON.stringify(o);
  const lands = (n, nm = 'Swamp') => Array(n).fill(0).map(() => N(nm, 'Basic Land — ' + nm, ''));
  // 1 Zemo: Connive beim Wirken eines schwarzen Zaubers aus der Hand
  { const z = C('Baron Helmut Zemo'); put(z); lib(N('Karte A', 'Sorcery', ''), N('Karte B', 'Sorcery', ''));
    await cast(N('Dunkler Zauber', 'Sorcery', 'You gain 1 life.', {mc:'{B}', cmc:1})); await wait(200);
    check(open() && /Connive/.test(title()), 'Zemo: Connive fragt nach Abwurf: ' + title());
    await clickCard('Karte'); await settle();
    check((z.c || 0) === 1, 'Zemo: +1/+1-Marke nach Nichtland-Abwurf (' + z.c + ')'); }
  await reset();
  // 2 Zemo Boast
  { const z = C('Baron Helmut Zemo'); put(z); ev('S.attackKey = turnKey()'); S().attacking = [z.u];
    const gyc = [N('Nero A', 'Sorcery', 'You gain 3 life.', {mc:'{B}{B}{B}{B}{B}', cmc:5}), N('Nero B', 'Sorcery', 'You gain 2 life.', {mc:'{B}{B}{B}{B}{B}', cmc:5}), N('Nero C', 'Creature — Horror', '', {mc:'{B}{B}{B}{B}{B}', cmc:5, pw:5, tg:5})];
    S().gy.push(...gyc); ev('commit()'); const l0 = S().life;
    await act1(z); check(open() && /verbannen/.test(title()), 'Boast: Auswahl der schwarzen Karten: ' + title());
    for(const n of ['Nero A', 'Nero B', 'Nero C']) await clickCard(n); await click('Fertig'); await click('Weiter'); await wait(150);
    check(open() && /Kopie/.test(title()), 'Boast: Kopien zum Gratis-Wirken: ' + title());
    await click('Nero A'); await wait(150); await click('Nero C'); await wait(150); await click('Fertig'); await settle();
    check(S().life === l0 + 3 && inZ('bf', 'Nero C') && inZ('ex', 'Nero A'), `Boast: Kopien gewirkt (Leben ${S().life - l0}, Nero C im Spiel)`);
    await act1(z); await wait(100); check(!open() || !/verbannen/.test(title()), 'Boast nur einmal pro Zug'); }
  await reset();
  // 3 Chain of Smog gegen die KI: KI wirft 2 ab und kopiert auf mich
  { ev(`BOT.hand = [newCard({n:"K1", type:"Instant", o:""}), newCard({n:"K2", type:"Instant", o:""}), newCard({n:"K3", type:"Instant", o:""})]; botChanged()`);
    S().hand.push(N('Meine A', 'Instant', ''), N('Meine B', 'Instant', '')); ev('commit()');
    await cast(C('Chain of Smog', opt)); await wait(150);
    if(open() && /Spieler/.test(title())) { await click('Test'); await click('KI'); await click('Weiter'); await wait(200); }
    check(ev('BOT.hand.length') === 1, 'Chain of Smog: KI wirft zwei ab (' + ev('BOT.hand.length') + ')');
    await wait(200); check(open() && /2 Karten/.test(title()), 'KI kopiert auf mich: ' + title());
    await clickCard('Meine A'); await clickCard('Meine B'); await click('Fertig'); await click('Weiter'); await wait(150);
    check(S().hand.length === 0, 'ich werfe zwei ab');
    check(open() && /kopieren/.test(btns().join(' ') + title() + d.querySelector('#modalBox').textContent), 'ich darf kopieren');
    await click('Nein'); await drain(); }
  await reset();
  // 4 Necromancy: Kreatur aus dem Friedhof der KI
  { ev(`BOT.gy = [newCard({n:"Grosser Drache", type:"Creature — Dragon", o:"Flying", pw:6, tg:6, cmc:6})]; botChanged()`);
    ev('TURN.phase = 2'); await cast(C('Necromancy', opt)); await wait(250);
    if(open()) { await clickCard('Grosser Drache'); await wait(50); await click('Weiter'); } await wait(300); await settle();
    const ne = S().bf.find(c => c.n === 'Necromancy'), dr = S().bf.find(c => c.n === 'Grosser Drache');
    check(!!dr && ne && ne.eq === dr.u && /Aura/.test(ne.type), 'Necromancy: Drache unter meiner Kontrolle, Aura angelegt');
    check(!(S().delayed || []).some(x => x.n === 'Necromancy'), 'zur Hexerei-Zeit: kein Opfern vorgemerkt');
    ev('moveCard')(ne.u, 'gy'); await wait(200);
    check(!S().bf.some(c => c.n === 'Grosser Drache'), 'Necromancy weg: Drache wird geopfert'); }
  await reset();
  { ev(`BOT.gy = [newCard({n:"Grosser Drache", type:"Creature — Dragon", o:"Flying", pw:6, tg:6, cmc:6})]; botChanged()`);
    ev('TURN.phase = 3'); await cast(C('Necromancy', opt)); await wait(250); if(open()) { await clickCard('Grosser Drache'); await click('Weiter'); } await wait(300); await settle();
    check((S().delayed || []).some(x => x.n === 'Necromancy' && x.action === 'sacrifice'), 'zur Unzeit gewirkt: Opfern in der Endphase vorgemerkt'); ev('TURN.phase = 2'); }
  await reset();
  // 5 Necrotic Ooze
  { const oz = C('Necrotic Ooze', {pw:4, tg:3}); put(oz); S().gy.push(N('Prodigal Sorcerer', 'Creature — Human Wizard', '{T}: Prodigal Sorcerer deals 1 damage to any target.', {pw:1, tg:1}));
    ev(`BOT.gy = [newCard({n:"Llanowar Elves", type:"Creature — Elf Druid", o:"{T}: Add {G}.", pw:1, tg:1})]; botChanged()`); ev('commit()'); w.__oz = oz;
    const g = ev('grantedActs(window.__oz).map(x => x.by + ": " + x.text)');
    check(g.some(t => /Prodigal.*\{T\}: this creature deals 1 damage/.test(t)) && JSON.stringify(ev('manaChoices(window.__oz)')).includes('"G"'), 'Ooze hat die Fähigkeiten aus allen Friedhöfen: ' + g.join(' | ')); }
  await reset();
  // 6 Pox
  { S().life = 20; S().hand.push(N('H1', 'Instant', ''), N('H2', 'Instant', ''), N('H3', 'Instant', ''), N('H4', 'Instant', '')); put(N('Bär', 'Creature — Bear', '', {pw:2, tg:2}), N('Wolf', 'Creature — Wolf', '', {pw:2, tg:2}), ...lands(4));
    ev(`BOT.life = 20; BOT.hand = [1,2,3,4,5].map(i => newCard({n:"BH" + i, type:"Instant", o:""})); BOT.bf = [newCard({n:"BC1", type:"Creature — Ox", o:"", pw:1, tg:1}), newCard({n:"BC2", type:"Creature — Ox", o:"", pw:1, tg:1}), newCard({n:"BC3", type:"Creature — Ox", o:"", pw:1, tg:1}), ...[1,2,3,4,5,6].map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""}))]; botChanged()`);
    await cast(C('Pox', opt)); await settle(); await wait(400); await settle();
    check(S().life === 13 && S().hand.length === 2 && S().bf.filter(c => /Creature/.test(c.type)).length === 1 && S().bf.filter(c => /Land/.test(c.type)).length === 2, `Pox ich: Leben ${S().life}, Hand ${S().hand.length}, Kreaturen ${S().bf.filter(c => /Creature/.test(c.type)).length}, Länder ${S().bf.filter(c => /Land/.test(c.type)).length}`);
    check(ev('BOT.life') === 13 && ev('BOT.hand.length') === 3 && ev('BOT.bf.filter(c => /Creature/.test(c.type)).length') === 2 && ev('BOT.bf.filter(c => /Land/.test(c.type)).length') === 4, `Pox KI: Leben ${ev('BOT.life')}, Hand ${ev('BOT.hand.length')}, Kreaturen ${ev('BOT.bf.filter(c => /Creature/.test(c.type)).length')}, Länder ${ev('BOT.bf.filter(c => /Land/.test(c.type)).length')}`); }
  await reset();
  // 7 Pox Plague
  { S().life = 21; S().hand.push(N('H1', 'Instant', ''), N('H2', 'Instant', ''), N('H3', 'Instant', '')); put(N('Bär', 'Creature — Bear', '', {pw:2, tg:2}), ...lands(4));
    ev(`BOT.life = 15; BOT.hand = [1,2,3].map(i => newCard({n:"BH" + i, type:"Instant", o:""})); BOT.bf = [newCard({n:"BC1", type:"Creature — Ox", o:"", pw:1, tg:1}), ...[1,2,3,4].map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""}))]; botChanged()`);
    await cast(C('Pox Plague', opt)); await settle(); await wait(400); await settle();
    check(S().life === 11 && S().hand.length === 2 && S().bf.length === 3, `Pox Plague ich: Leben ${S().life}, Hand ${S().hand.length}, Permanents ${S().bf.length}`);
    check(ev('BOT.life') === 8 && ev('BOT.hand.length') === 2 && ev('BOT.bf.length') === 3, `Pox Plague KI: Leben ${ev('BOT.life')}, Hand ${ev('BOT.hand.length')}, Permanents ${ev('BOT.bf.length')}`); }
  await reset();
  // 8 Asmodeus
  { const as = C('Asmodeus the Archfiend'); put(as); lib(N('L1', 'Instant', ''), N('L2', 'Instant', ''), N('L3', 'Instant', '')); const l0 = S().life;
    ev('draw(2)'); check(S().hand.length === 0 && S().ex.filter(c => c.asmU === as.u).length === 2, 'Asmodeus: Ziehen wird verdeckt verbannt');
    await act1(as, 1); await settle();
    check(S().hand.length === 2 && S().life === l0 - 2, `Asmodeus {B}: Karten auf die Hand, ${l0 - S().life} Leben verloren`); }
  await reset();
  // 9 Chainer
  { const ch = C('Chainer, Dementia Master', {pw:3, tg:3}); put(ch); ev(`BOT.gy = [newCard({n:"Grizzly", type:"Creature — Bear", o:"", pw:2, tg:2})]; botChanged()`);
    await act1(ch); await wait(200); for(let i = 0; i < 6 && open(); i++){ if(!(await clickCard('Grizzly'))) await settle(); await wait(100); } await wait(300);
    const gz = S().bf.find(c => c.n === 'Grizzly'); w.__gz = gz;
    check(!!gz && /Nightmare/.test(gz.type), 'Chainer: Grizzly ist ein Nightmare: ' + (gz && gz.type));
    check(gz && ev('power(window.__gz)') === 3, 'All Nightmares get +1/+1 (Stärke ' + (gz && ev('power(window.__gz)')) + ')'); }
  await reset();
  // 10 Dance of the Dead
  { S().gy.push(N('Zombie', 'Creature — Zombie', '', {pw:2, tg:2})); ev('commit()');
    await cast(C('Dance of the Dead', opt)); await wait(250); if(open()) { await clickCard('Zombie'); await click('Weiter'); } await wait(250); await settle();
    const zb = S().bf.find(c => c.n === 'Zombie'); w.__zb = zb;
    check(zb && zb.tap && ev('power(window.__zb)') === 3, 'Dance of the Dead: Zombie getappt und 3/3');
    check(zb && ev('auraNoUntap(window.__zb)'), 'Dance of the Dead: enttappt nicht normal'); }
  await reset();
  // 11 Doomsday Excruciator
  { lib(...Array(15).fill(0).map((_, i) => N('X' + i, 'Instant', ''))); ev(`BOT.library = Array(20).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""})); botChanged()`);
    await cast(C('Doomsday Excruciator', opt)); await wait(300); await settle();
    check(S().library.length === 6 && ev('BOT.library.length') === 6, `Doomsday: Bibliotheken ${S().library.length} / ${ev('BOT.library.length')}`); }
  await reset();
  // 12 Hoarding Broodlord
  { lib(N('Ziel', 'Sorcery', 'Draw a card.'), N('Anderes', 'Instant', '')); await cast(C('Hoarding Broodlord', opt)); await wait(250);
    for(let i = 0; i < 6 && open(); i++){ if(!(await clickCard('Ziel'))) await settle(); await wait(80); } await wait(200); await settle();
    const z = S().ex.find(c => c.n === 'Ziel'); check(!!z && z.playOk && z.castKey === 'perm', 'Broodlord: Karte im Exil ist spielbar'); }
  await reset();
  // 13 K'rrik
  { put(C("K'rrik, Son of Yawgmoth", {pw:2, tg:2})); w.__s = N('Teuer', 'Sorcery', '', {mc:'{1}{B}{B}', cmc:3}); ev('S.pool = emptyPoolObj(); S.pool.C = 1; commit()');
    const pl = ev('playerPayPlan(window.__s, 0)'); check(pl.ok && pl.life === 4, "K'rrik: {B}{B} mit 4 Leben bezahlbar (" + JSON.stringify({ok:pl.ok, life:pl.life}) + ')'); }
  await reset();
  // 14 Lake of the Dead
  { const lk = C('Lake of the Dead'); S().hand.push(lk); ev('commit()'); ev('play')(lk.u); await wait(150); await settle();
    check(inZ('gy', 'Lake of the Dead'), 'Lake ohne Sumpf: Friedhof'); }
  await reset();
  { put(...lands(1)); const lk = C('Lake of the Dead'); S().hand.push(lk); ev('commit()'); ev('play')(lk.u); await wait(150); await settle();
    check(inZ('bf', 'Lake of the Dead') && !inZ('bf', 'Swamp') && inZ('gy', 'Swamp'), 'Lake mit Sumpf: Sumpf geopfert, Lake im Spiel'); }
  await reset();
  // 15 Phyrexian Obliterator: Schaden von der KI
  { const ob = C('Phyrexian Obliterator', {pw:5, tg:5}); put(ob); ev(`BOT.bf = [1,2,3,4].map(i => newCard({n:"P" + i, type:"Artifact", o:""})); botChanged()`); w.__ob = ob;
    ev('applyHitToCard(window.__ob, {kind:"damage", amount:3, from:"bot"}, false)'); await wait(200);
    check(ev('BOT.bf.length') === 1, 'Obliterator: KI opfert 3 bleibende Karten (' + ev('BOT.bf.length') + ' übrig)');
    put(N('Meins', 'Artifact', '')); ev('applyHitToCard(window.__ob, {kind:"damage", amount:1}, false)'); await wait(200); await settle(); await wait(100);
    check(!inZ('bf', 'Meins') || !inZ('bf', 'Phyrexian Obliterator'), 'Obliterator: eigener Schaden – ich opfere'); }
  await reset();
  // 16 Professor Onyx −8
  { const on = C('Professor Onyx'); on.c = 8; put(on); ev(`BOT.life = 30; BOT.hand = [1,2,3].map(i => newCard({n:"BH" + i, type:"Instant", o:""})); botChanged()`);
    w.__on = on; ev('queued(() => activateAbility(window.__on, parseAbilities(window.__on).filter(a => a.kind === "loy").find(a => a.cost === "-8")))'); await wait(400); await settle(); await wait(300);
    check((3 - ev('BOT.hand.length')) + Math.round((30 - ev('BOT.life')) / 3) === 7, `Onyx −8: 7 Runden (Hand ${ev('BOT.hand.length')}, Leben ${ev('BOT.life')})`); }
  await reset();
  // 17 Spymaster's Vault
  { const v = C("Spymaster's Vault"); const cr = N('Spion', 'Creature — Rogue', '', {pw:1, tg:1}); put(v, cr); ev('S.diedTK = turnKey(); S.diedN = 2; S.oppDiedTK = null'); lib(N('Z1', 'Instant', ''), N('Z2', 'Instant', ''), N('Z3', 'Instant', ''));
    await act1(v, 0); await wait(100); if(!/connives/.test(title())) { await drain(); await act1(v, 1); }
    for(let i = 0; i < 8 && open(); i++){ if(/connives/.test(title())){ await clickCard('Spion'); await wait(80); continue; } if(/abwerfen/.test(title())){ await clickCard('Z1'); await clickCard('Z2'); await click('Fertig'); await click('Weiter'); await wait(80); continue; } await settle(); }
    await wait(200); check((cr.c || 0) === 2 && S().gy.length >= 2, "Spymaster's Vault: connives 2 (+" + (cr.c || 0) + ')'); }
  await reset();
  // 18 Stinkweed Imp im Kampf
  { const imp = C('Stinkweed Imp', {pw:1, tg:2}); put(imp); ev(`BOT.bf = [newCard({n:"Riese", type:"Creature — Giant", o:"", pw:5, tg:5})]; botChanged()`); w.__imp = imp; w.__r = ev('BOT.bf[0]');
    ev('combatSourceHooks(window.__r, 1, window.__imp)'); await wait(200);
    check(!ev('BOT.bf.some(c => c.n === "Riese")'), 'Stinkweed Imp: Riese wird zerstört'); }
  await reset();
  // 19 Temporal Extortion: KI zahlt bei viel Leben
  { ev('BOT.life = 30; botChanged()'); const e0 = S().extraTurns || 0; await cast(C('Temporal Extortion', opt)); await wait(300); await settle();
    check(ev('BOT.life') === 15 && (S().extraTurns || 0) === e0, `Temporal Extortion: KI zahlt (Leben ${ev('BOT.life')}), kein Extrazug`);
    ev('BOT.life = 8; botChanged()'); await cast(C('Temporal Extortion', opt)); await wait(300); await settle();
    check((S().extraTurns || 0) === e0 + 1, 'Temporal Extortion: KI mit wenig Leben zahlt nicht – Extrazug'); }
  console.log(fails ? `${fails} FEHLER` : 'ALLE OK'); process.exit(fails ? 1 : 0);
})();
