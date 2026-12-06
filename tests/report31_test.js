const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = Object.fromEntries(JSON.parse(fs.readFileSync('report31_cards.json', 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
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
  const cast = async c => { S().hand.push(c); ev('commit()'); ev('castSpell')(c.u); await wait(80); };
  const opt = {mc:''};
  // Demonic Consultation
  const botLib = (n, f) => ev(`BOT.library = Array(${n}).fill(0).map((_, i) => newCard(${f ? f : '{n:"Island", type:"Basic Land — Island", o:"", cmc:0}'})); BOT.gy = []; BOT.ex = []; botChanged()`);
  const bg = () => ev('BOT.gy.length');
  const acts = c => ev('parseAbilities')(c).filter(a => a.kind === "act");
  const put = (...c) => { S().bf.push(...c); ev('commit()'); };
  const settle = async (pref = /^(Ja|Weiter|OK)/) => { for(let i = 0; i < 40; i++){ await wait(40); if(!open()){ if(!ev('QDEPTH')) return; continue; } const b = [...d.querySelectorAll('#modalBox button')].find(b => pref.test(b.textContent.trim())) || [...d.querySelectorAll('#modalBox button')].find(b => /^(Kein|Nein|Abbrechen)/.test(b.textContent.trim())); if(b) b.click(); else return; } };
  // Fractured Sanity
  await reset(); botLib(30);
  await cast(C('Fractured Sanity', opt)); await settle();
  check(bg() === 14, `Fractured Sanity: KI mahlt 14 (${bg()})`);
  // Jace's Erasure: beim Ziehen darf ein Spieler 1 mahlen
  await reset(); botLib(10); put(C("Jace's Erasure")); lib(N('A', 'Instant'));
  ev('draw(1)'); await wait(80);
  check(/Jace's Erasure/.test(title()), `Jace's Erasure: Frage nach dem Ziehen (${title()})`);
  await click('Ja'); await wait(40);
  const kib = [...d.querySelectorAll('#modalBox button')].find(b => /^KI/.test(b.textContent.trim())); if(kib) kib.click(); await wait(40); await click('Weiter'); await settle();
  check(bg() === 1, `Jace's Erasure: KI mahlt 1 (${bg()})`);
  // Memory Erosion: Gegner wirkt einen Zauber → mahlt 2
  await reset(); botLib(10); put(C('Memory Erosion'));
  ev('abilEvent({kind:"oppCast", c:{n:"Bolt", type:"Instant", mc:"{R}", cmc:1}, opp:true, pid:BOT_ID})'); await settle();
  check(bg() === 2, `Memory Erosion: KI mahlt 2 nach ihrem Zauber (${bg()})`);
  // Riverchurn Monument: beide Fähigkeiten
  await reset(); botLib(40); const rm = C('Riverchurn Monument'); put(rm); ev('S.pool.U = 4; S.pool.C = 1; commit()');
  w.__rm = rm; ev('queued(() => activateAbility(window.__rm, parseAbilities(window.__rm).filter(a => a.kind === "act")[0]))'); await wait(80);
  check(/welche Spieler mahlen/.test(title()) && /primary/.test([...d.querySelectorAll('#modalBox .row button')].find(b => /^KI/.test(b.textContent)).className), 'Riverchurn: Spielerwahl, Gegner vorgewählt');
  await click('Weiter'); await settle();
  check(bg() === 2, `Riverchurn {1}: KI mahlt 2 (${bg()})`);
  ev('BOT.gy.push(...BOT.library.splice(0, 5)); botChanged()'); rm.tap = false; ev('commit()');
  ev('queued(() => activateAbility(window.__rm, parseAbilities(window.__rm).filter(a => a.kind === "act")[1]))'); await wait(80); await click('Weiter'); await settle();
  check(bg() === 14, `Riverchurn Exhaust: KI mahlt so viele wie im Friedhof (7 → ${bg()})`);
  // Silent Gravestone
  await reset(); botLib(5); ev('BOT.gy = [newCard({n:"Alt", type:"Instant", o:""})]; botChanged()'); S().gy.push(N('Meins', 'Sorcery')); lib(N('Z', 'Instant'));
  const sg = C('Silent Gravestone'); put(sg); ev('S.pool.C = 4; commit()'); w.__sg = sg;
  ev('queued(() => activateAbility(window.__sg, parseAbilities(window.__sg).filter(a => a.kind === "act")[0]))'); await settle();
  check(!S().gy.length && S().ex.some(c => c.n === 'Silent Gravestone') && ev('BOT.gy.length') === 0 && S().hand.some(c => c.n === 'Z'), 'Silent Gravestone: alle Friedhöfe und sie selbst ins Exil, eine Karte gezogen');
  put(N('Stein', 'Artifact', "Cards in graveyards can't be the targets of spells or abilities."));
  { const ab = N('Grabräuber', 'Creature — Zombie', '{T}: Exile target card from a graveyard.', {pw:1, tg:1}); put(ab); w.__ab = ab; ev('queued(() => activateAbility(window.__ab, parseAbilities(window.__ab).filter(a => a.kind === "act")[0]))'); await wait(60);
    check(!ab.tap && /Silent Gravestone/.test($('#toast').textContent), 'Silent Gravestone: Fähigkeit mit Friedhofs-Ziel wird verweigert'); }
  // Tasha's Hideous Laughter
  await reset(); botLib(20, '{n:"Bär", type:"Creature — Bear", o:"", cmc:3}');
  await cast(C("Tasha's Hideous Laughter", opt)); await settle();
  check(ev('BOT.ex.length') === 7 && ev('BOT.library.length') === 13, `Tasha's: KI verbannt 7 Karten mit Manawert 3 (21 ≥ 20) (${ev('BOT.ex.length')})`);
  // Visions of Beyond
  await reset(); botLib(5); lib(...Array(5).fill(0).map((_, i) => N('V' + i, 'Instant')));
  await cast(C('Visions of Beyond', opt)); await settle(); const h1 = S().hand.length;
  ev('BOT.gy = Array(20).fill(0).map(() => newCard({n:"X", type:"Instant", o:""})); botChanged()');
  await cast(C('Visions of Beyond', opt)); await settle();
  check(h1 === 1 && S().hand.length === 4, `Visions of Beyond: 1 Karte, mit 20 Karten im Friedhof 3 (${h1} → ${S().hand.length})`);
  // Worry Beads (meine Versorgung)
  await reset(); put(C('Worry Beads')); lib(N('W1', 'Instant'), N('W2', 'Instant'));
  ev('remindTriggers("upkeep", true)'); await settle();
  check(S().gy.length === 1 && S().gy[0].n === 'W1', `Worry Beads: ich mahle in meiner Versorgung 1 (${S().gy.length})`);
  // Court of Cunning
  await reset(); botLib(30); const cc = C('Court of Cunning'); put(cc); ev('S.monarch = false; commit()');
  ev('remindTriggers("upkeep", true)'); await settle();
  check(bg() === 2, `Court of Cunning: KI mahlt 2 (${bg()})`);
  ev('S.monarch = true; commit()'); ev('remindTriggers("upkeep", true)'); await settle(); ev('S.monarch = false');
  check(bg() === 12, `Court of Cunning als Monarch: KI mahlt 10 (${bg()})`);
  // Dress Down
  await reset(); const fl = N('Flieger', 'Creature — Bird', 'Flying\n{T}: Draw a card.', {pw:2, tg:2, kw:['Flying']}); const dd = C('Dress Down'); put(fl, dd);
  check(!ev('kwHas')(fl, 'flying') && !acts(fl).length, 'Dress Down: Kreatur verliert Flying und ihre Fähigkeit');
  ev('moveCard')(dd.u, 'gy'); await wait(30);
  check(ev('kwHas')(fl, 'flying') && acts(fl).length === 1, 'Dress Down weg: Fähigkeiten zurück');
  // Folio of Fancies
  await reset(); botLib(20); ev('BOT.hand = Array(5).fill(0).map(() => newCard({n:"H", type:"Instant", o:""})); botChanged()');
  const fo = C('Folio of Fancies'); put(fo); w.__fo = fo; ev('S.pool.U = 1; S.pool.C = 2; commit()');
  ev('queued(() => activateAbility(window.__fo, parseAbilities(window.__fo).filter(a => a.kind === "act").find(a => /mills/.test(a.text))))'); await settle();
  check(bg() === 5, `Folio of Fancies: KI mahlt so viele wie Handkarten (5 → ${bg()})`);
  // Forensic Gadgeteer und Power Artifact
  await reset(); const art = N('Maschine', 'Artifact', '{3}: You gain 1 life.'); put(art, C('Forensic Gadgeteer', {pw:2, tg:3})); w.__art = art;
  ev('S.pool.C = 3; S.life = 20; commit()'); ev('queued(() => activateAbility(window.__art, parseAbilities(window.__art).filter(a => a.kind === "act")[0]))'); await settle();
  check(S().life === 21 && ev('S.pool.C') === 1, `Forensic Gadgeteer: Artefakt-Fähigkeit kostet 1 weniger (Pool ${ev('S.pool.C')})`);
  await reset(); const grim = N('Grim Monolith', 'Artifact', "Grim Monolith doesn't untap during your untap step.\n{T}: Add {C}{C}{C}.\n{4}: Untap Grim Monolith."); const pa = C('Power Artifact'); put(grim); pa.eq = grim.u; ev('LOOP.hinted = new Set()'); put(pa);
  check(/Kombo möglich: Grim Monolith macht 3 Mana und enttappt für \{2\}/.test($('#log').textContent), 'Power Artifact auf Grim Monolith: Kombo-Hinweis (enttappen für {2})');
  // Shadow Kin
  await reset(); lib(N('L1', 'Basic Land — Island'), N('L2', 'Basic Land — Island'), N('L3', 'Basic Land — Island'));
  botLib(3, '{n:"Drache", type:"Creature — Dragon", o:"Flying", pw:5, tg:5, cmc:6}');
  const sk = C('Shadow Kin', {pw:2, tg:2}); put(sk);
  ev('remindTriggers("upkeep", true)'); await wait(150);
  check(/gemahlene Kreaturenkarte/.test(title()), `Shadow Kin: Auswahl unter den gemahlenen Kreaturen (${title()})`);
  await clickCard('Drache'); await wait(100); await settle();
  check(sk.n === 'Drache' && sk.pw === 5 && /each player mills three cards/.test(sk.o) && ev('BOT.ex.length') === 1, `Shadow Kin wird zum Drachen und behält die Fähigkeit (${sk.n}, ${sk.pw})`);
  // Sphinx's Tutelage: wiederholen bei gemeinsamer Farbe
  await reset(); ev('BOT.library = [...Array(4).fill(0).map(() => newCard({n:"Blau", type:"Instant", o:"", mc:"{U}", cmc:1})), newCard({n:"Rot", type:"Instant", o:"", mc:"{R}", cmc:1}), newCard({n:"Grün", type:"Instant", o:"", mc:"{G}", cmc:1}), ...Array(4).fill(0).map(() => newCard({n:"I", type:"Basic Land — Island", o:""}))]; BOT.gy = []; botChanged()');
  put(C("Sphinx's Tutelage")); lib(N('T1', 'Instant'));
  ev('draw(1)'); await settle();
  check(bg() === 6, `Sphinx's Tutelage: 2+2 (blau) und 2 (rot/grün) = 6 gemahlen (${bg()})`);
  // Terisian Mindbreaker: verteidigender Spieler mahlt die Hälfte
  await reset(); botLib(21); const tm = C('Terisian Mindbreaker', {pw:6, tg:4}); put(tm); ev(`S.atkTo = {[${JSON.stringify(tm.u)}]: BOT_ID}`);
  ev(`abilEvent({kind:"attack", c:window.__tm = S.bf.find(c => c.n === "Terisian Mindbreaker")}, [window.__tm])`); await settle();
  check(bg() === 11, `Terisian Mindbreaker: KI mahlt die Hälfte, aufgerundet (21 → ${bg()})`);
  // The Mindskinner
  await reset(); botLib(20); put(C('The Mindskinner', {pw:10, tg:1})); ev('BOT.life = 20; botChanged()');
  ev('hitOpponent(BOT_ID, {kind:"damage", amount:3, src:"Shock"})'); await settle();
  check(B() === 20 && bg() === 3, `The Mindskinner: 3 Schaden verhindert, KI mahlt 3 (Leben ${B()}, Friedhof ${bg()})`);
  { const at = N('Angreifer', 'Creature — Giant', '', {pw:4, tg:4}); put(at); ev(`resolveCombat([window.__at = S.bf.find(c => c.n === "Angreifer")], new Map(), false)`); await settle();
    check(B() === 20 && bg() === 7, `The Mindskinner: Kampfschaden 4 an der KI wird zu 4 gemahlenen Karten (Leben ${B()}, Friedhof ${bg()})`); }
  // Verity Circle
  await reset(); lib(N('VC', 'Instant')); put(C('Verity Circle'));
  ev('BOT.bf = [newCard({n:"Wolf", type:"Creature — Wolf", o:"", pw:2, tg:2})]; botChanged()'); await wait(30);
  ev('BOT.bf[0].tap = true; botChanged()'); await wait(1500);
  check(/Verity Circle/.test(title()), `Verity Circle: gegnerische Kreatur getappt → Frage nach dem Ziehen (${title()})`);
  await click('Ja'); await settle();
  check(S().hand.some(c => c.n === 'VC'), 'Verity Circle: Karte gezogen');
  ev('BOT.bf[0].tap = false; botChanged()'); await wait(30); ev(`ATK_SEEN.add(BOT.bf[0].u); BOT.bf[0].tap = true; botChanged()`); await wait(1500);
  check(!open(), 'Verity Circle: als Angreifer getappt → kein Auslöser');
  // Weathered Runestone
  await reset(); put(C('Weathered Runestone')); const zb = N('Zombie', 'Creature — Zombie', '', {pw:2, tg:2}); const ld = N('Feld', 'Basic Land — Plains', ''); S().gy.push(zb, ld); ev('commit()');
  ev('moveCard')(zb.u, 'bf'); ev('moveCard')(ld.u, 'bf');
  check(S().gy.includes(zb) && S().bf.includes(ld), 'Weathered Runestone: Kreatur bleibt im Friedhof, Land darf ins Spiel');
  // Rings of Brighthearth
  await reset(); const rb = C('Rings of Brighthearth'); const pump = N('Brunnen', 'Artifact', '{1}: You gain 2 life.'); put(rb, pump); w.__pump = pump;
  ev('S.pool.C = 3; S.life = 20; commit()'); ev('queued(() => activateAbility(window.__pump, parseAbilities(window.__pump).filter(a => a.kind === "act")[0]))'); await settle();
  check(S().life === 24 && ev('S.pool.C') === 0, `Rings of Brighthearth: {2} zahlen, Fähigkeit kopiert (Leben ${S().life})`);
  console.log(fails ? `\n${fails} FEHLER` : "\nALLES OK"); process.exit(0);
})();
