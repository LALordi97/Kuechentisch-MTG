// Nacht 09.12.2026: offene Karten aus oracle_decks.json – Text aus night20261209_cards.json (Scryfall)
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'night20261209_cards.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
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
  const clickCardIn = async t => clickCard(t);
  const botHand = () => ev('BOT.hand.length');

  const runTrig = async (c, re, ctx = {}) => { const a = ev('parseAbilities')(c).find(x => x.kind === 'trig' && re.test((x.line || '') + ' ' + (x.text || ''))); if(!a) throw new Error('Auslöser fehlt: ' + c.n); const pr = ev('runAbility')(c, a, ctx); await wait(150); return pr; };

  // ---- Frodo, Adventurous Hobbit: Ring-Träger und zwei Versuchungen ----
  ["Frodo, Adventurous Hobbit"].forEach(isAuto);
  await reset(); {
    ev('S.ringN = 0; S.ringBearer = null');
    const fr = C('Frodo, Adventurous Hobbit', {pw:2, tg:3}); put(fr);
    const txt = 'the Ring tempts you. Then if Frodo is your Ring-bearer and the Ring has tempted you two or more times this game, draw a card.';
    let h = S().hand.length; await ss(fr, txt); await drain();
    check(ev('S.ringBearer') === fr.u && ev('S.ringN') === 1 && S().hand.length === h, `Frodo: erste Versuchung, Frodo wird Ring-Träger, noch keine Karte (${ev('S.ringN')}, ${S().hand.length - h})`);
    h = S().hand.length; await ss(fr, txt); await drain();
    check(ev('S.ringN') === 2 && S().hand.length === h + 1, `Frodo: zweite Versuchung als Ring-Träger zieht eine Karte (${S().hand.length - h})`);
    const sam = N('Sam', 'Creature — Halfling', '', {pw:2, tg:2}); put(sam);
    h = S().hand.length; const pr = ss(fr, txt); await wait(150);
    check(open() && cardsShown().some(t => t.includes('Sam')), 'Frodo: mit zwei Kreaturen wird der Ring-Träger gewählt');
    await clickCard('Sam'); await wait(150); await drain(); await pr;
    check(ev('S.ringBearer') === sam.u && S().hand.length === h, `Frodo: Sam ist Ring-Träger, Frodo zieht nicht (${S().hand.length - h})`);
    ev('S.ringN = 0; S.ringBearer = null'); }

  // ---- Narset's Reversal, Test of Talents (Stapel) ----
  ["Narset's Reversal", "Test of Talents"].forEach(isAuto);
  const stackOn = () => ev('net.role = "host"; net.order = [me.id]; net.players = {}; net.players[me.id] = {name:"Lukas"}');
  await reset(); stackOn(); {
    ev('window.__ks = newCard({n:"KI-Ziehen", type:"Instant", o:"Draw a card.", mc:"{U}", cmc:1}); BOT.gy.push(window.__ks); BOT.hand = []; botChanged()');
    const nr = C("Narset's Reversal"); S().st.push(nr); const h = S().hand.length;
    w.__st = [{id:'a', u:ev('window.__ks.u'), n:'KI-Ziehen', type:'Instant', o:'Draw a card.', mc:'{U}', cmc:1, owner:BID, by:'Test', passes:[], countered:false, dest:'gy', target:null, targets:[]},
              {id:'b', u:nr.u, n:nr.n, type:nr.type, o:nr.o, mc:nr.mc, owner:ev('me.id'), by:'Lukas', passes:[], countered:false, dest:'gy', target:'a', targets:[]}];
    ev('STACK = window.__st; stackResolveTop(); stackResolveTop()'); await wait(400); await drain();
    check(S().hand.length === h + 1, `Narset's Reversal: die Kopie lässt mich ziehen (${S().hand.length - h})`);
    check(ev('BOT.hand.some(c => c.n === "KI-Ziehen") && !BOT.gy.some(c => c.n === "KI-Ziehen")'), "Narset's Reversal: der Zauber der KI geht zurück auf ihre Hand");
    check(S().gy.includes(nr), "Narset's Reversal: liegt danach in meinem Friedhof");
    ev('STACK = []; net.role = "solo"'); }
  await reset(); stackOn(); {
    ev('const mk = () => newCard({n:"Geistesblitz", type:"Instant", o:"Draw two cards.", mc:"{1}{U}", cmc:2}); window.__ks = mk(); BOT.gy.push(window.__ks); BOT.hand = [mk(), newCard({n:"Anderes", type:"Instant", o:""})]; BOT.library.splice(3, 0, mk()); botChanged()');
    const tt = C('Test of Talents'); S().st.push(tt); const h = S().hand.length;
    w.__st = [{id:'a', u:ev('window.__ks.u'), n:'Geistesblitz', type:'Instant', o:'Draw two cards.', mc:'{1}{U}', cmc:2, owner:BID, by:'Test', passes:[], countered:false, dest:'gy', target:null, targets:[]},
              {id:'b', u:tt.u, n:tt.n, type:tt.type, o:tt.o, mc:tt.mc, owner:ev('me.id'), by:'Lukas', passes:[], countered:false, dest:'gy', target:'a', targets:[]}];
    ev('STACK = window.__st; stackResolveTop(); stackResolveTop()'); await wait(500); await drain();
    const exN = ev('BOT.ex.filter(c => c.n === "Geistesblitz").length'), left = ev('[...BOT.gy, ...BOT.hand, ...BOT.library].filter(c => c.n === "Geistesblitz").length');
    check(exN === 3 && left === 0, `Test of Talents: alle drei «Geistesblitz» der KI verbannt (${exN} im Exil, ${left} übrig)`);
    check(ev('BOT.hand.length') === 2, `Test of Talents: die KI zieht eine Karte für die Karte aus der Hand (${ev('BOT.hand.length')})`);
    check(S().hand.length === h, `Test of Talents: ich ziehe nichts (${S().hand.length - h})`);
    ev('STACK = []; net.role = "solo"'); }

  // ---- Twinning Staff ----
  ["Twinning Staff"].forEach(isAuto);
  await reset(); stackOn(); {
    const ts = C('Twinning Staff'); put(ts);
    const mine = N('Mein Ziehen', 'Instant', 'Draw a card.', {mc:'{U}', cmc:1}); S().st.push(mine);
    w.__st = [{id:'a', u:mine.u, n:mine.n, type:'Instant', o:'Draw a card.', mc:'{U}', cmc:1, owner:ev('me.id'), by:'Lukas', passes:[], countered:false, dest:'gy', target:null, targets:[]}];
    ev('STACK = window.__st'); let h = S().hand.length;
    await run(ts, /Copy target instant or sorcery spell you control/); await wait(200); await drain();
    check(S().hand.length === h + 2, `Twinning Staff: eigene Fähigkeit kopiert zweimal (${S().hand.length - h} gezogen)`);
    // Narset's Reversal mit Twinning Staff: zwei Kopien des KI-Zaubers
    ev('window.__ks = newCard({n:"KI-Ziehen", type:"Instant", o:"Draw a card.", mc:"{U}", cmc:1}); BOT.gy.push(window.__ks); botChanged()');
    const nr = C("Narset's Reversal"); S().st.push(nr); h = S().hand.length;
    w.__st = [{id:'a2', u:ev('window.__ks.u'), n:'KI-Ziehen', type:'Instant', o:'Draw a card.', mc:'{U}', cmc:1, owner:BID, by:'Test', passes:[], countered:false, dest:'gy', target:null, targets:[]},
              {id:'b2', u:nr.u, n:nr.n, type:nr.type, o:nr.o, mc:nr.mc, owner:ev('me.id'), by:'Lukas', passes:[], countered:false, dest:'gy', target:'a2', targets:[]}];
    ev('STACK = window.__st; stackResolveTop(); stackResolveTop()'); await wait(500); await drain();
    check(S().hand.length === h + 2, `Twinning Staff + Narset's Reversal: zwei Kopien (${S().hand.length - h} gezogen)`);
    ev('STACK = []; net.role = "solo"'); }

  // ---- Raul, Trouble Shooter ----
  ["Raul, Trouble Shooter"].forEach(isAuto);
  await reset(); {
    const ra = C('Raul, Trouble Shooter', {pw:1, tg:4}); put(ra); ev('S.raulKey = null; S.milledT = null; S.castLock = null');
    const a1 = N('Mahl-Elf', 'Creature — Elf', '', {pw:1, tg:1, mc:'{0}', cmc:0}), a2 = N('Mahl-Bär', 'Creature — Bear', '', {pw:2, tg:2, mc:'{0}', cmc:0}), old = N('Alt-Elf', 'Creature — Elf', '', {pw:1, tg:1, mc:'{0}', cmc:0});
    S().gy.push(old); S().library.unshift(a1, a2); ev('commit()');
    await run(ra, /Each player mills a card/); await drain();
    await ss(ra, 'Mill a card.'); await drain();
    const menu = c => { w.__c = c; return (ev('abilMenuItems(window.__c, "gy")') || []).map(i => i.l); };
    const L = 'Wirken (Raul: diesen Zug gemahlen)';
    check(S().gy.includes(a1) && menu(a1).includes(L), `Raul: gemahlene Karte hat «${L}» (${menu(a1).join(',')})`);
    check(!menu(old).includes(L), 'Raul: nicht für Karten, die nicht diesen Zug gemahlen wurden');
    check(ev('BOT.gy.length') === 1, `Raul: die KI mahlt auch eine Karte (${ev('BOT.gy.length')})`);
    w.__c = a1; ev('abilMenuItems(window.__c, "gy").find(i => i.l === "Wirken (Raul: diesen Zug gemahlen)").f()'); await wait(400);
    for(let i = 0; i < 4 && open(); i++){ if(!(await click('Bezahlen')) && !(await click('OK')) && !(await click('Ja'))) break; await wait(150); }
    await drain();
    check(S().bf.includes(a1), 'Raul: Mahl-Elf aus dem Friedhof gewirkt');
    check(!menu(a2).includes(L), 'Raul: nur einmal pro Zug'); }

  // ---- Professor Hojo ----
  ["Professor Hojo"].forEach(isAuto);
  await reset(); {
    const ho = C('Professor Hojo', {pw:1, tg:3}); const bear = N('Hojo-Bär', 'Creature — Bear', '', {pw:2, tg:2}); const sw = N('Test-Schwert', 'Artifact — Equipment', 'Equipped creature gets +1/+1.\nEquip {3}'); put(ho, bear, sw);
    ev('S.hojoKey = null; window.__pf0 = payFor; window.__mc = []; payFor = async x => { window.__mc.push(x.mc); return true; }');
    const menu = c => { w.__c = c; return ev('abilMenuItems(window.__c, "bf")') || []; };
    const eq = () => menu(sw).find(i => /^Ausrüsten/.test(i.l));
    w.__f = eq().f; ev('window.__f()'); await wait(150); await clickCard('Hojo-Bär'); await wait(150); await drain();
    w.__f = eq().f; ev('window.__f()'); await wait(150); await clickCard('Hojo-Bär'); await wait(150); await drain();
    const mcs = ev('window.__mc');
    check(mcs[0] === '{1}' && mcs[1] === '{3}', `Professor Hojo: erstes Ausrüsten {2} billiger, zweites nicht (${mcs.join(' ')})`);
    ev('payFor = window.__pf0');
    // aktivierte Fähigkeit «target creature you control»
    ev('S.hojoKey = null; window.__pac = payAbilityCost; window.__red = []; payAbilityCost = async (c, cost, o) => { window.__red.push(o.reduce); return {}; }');
    const pu = N('Hojo-Pumpe', 'Artifact', '{4}, {T}: Target creature you control gets +2/+2 until end of turn.'); put(pu);
    const ab = abil(pu, /gets \+2\/\+2/); const pr = ev('activateAbility')(pu, ab); await wait(150); await clickCard('Hojo-Bär'); await wait(150); await drain(); await pr;
    check(ev('window.__red')[0] === 2, `Professor Hojo: Fähigkeit mit eigener Kreatur als Ziel kostet {2} weniger (${ev('window.__red').join(',')})`);
    ev('payAbilityCost = window.__pac'); }

  // ---- Exploration Broodship ----
  ["Exploration Broodship"].forEach(isAuto);
  await reset(); {
    const br = C('Exploration Broodship'); const land = N('Brood-Wald', 'Basic Land — Forest', ''); put(br, land); ev('S.broodKey = null; S.castLock = null');
    const a1 = N('Grab-Golem', 'Artifact Creature — Golem', '', {pw:2, tg:2, mc:'{0}', cmc:0}), sp = N('Grab-Spruch', 'Sorcery', 'Draw a card.', {mc:'{0}', cmc:0}), a2 = N('Grab-Stein', 'Artifact', '', {mc:'{0}', cmc:0});
    S().gy.push(a1, sp, a2); ev('commit()');
    const menu = c => { w.__c = c; return (ev('abilMenuItems(window.__c, "gy")') || []).map(i => i.l); };
    const L = 'Wirken (Exploration Broodship: ein Land opfern)';
    check(menu(a1).includes(L) && !menu(sp).includes(L), `Exploration Broodship: nur bleibende Karten im Friedhof (${menu(a1).join(',')})`);
    w.__c = a1; ev('abilMenuItems(window.__c, "gy").find(i => i.l === "Wirken (Exploration Broodship: ein Land opfern)").f()'); await wait(200);
    await clickCard('Brood-Wald'); await wait(300);
    for(let i = 0; i < 4 && open(); i++){ if(!(await click('Bezahlen')) && !(await click('OK')) && !(await click('Ja'))) break; await wait(150); }
    await drain();
    check(S().bf.includes(a1) && S().gy.includes(land), 'Exploration Broodship: Golem gewirkt, Wald geopfert');
    check(!menu(a2).includes(L), 'Exploration Broodship: nur einmal pro Zug'); }

  // ---- Conspicuous Snoop ----
  ["Conspicuous Snoop"].forEach(isAuto);
  await reset(); {
    const sn = C('Conspicuous Snoop', {pw:2, tg:2}); put(sn); ev('S.castLock = null');
    const g1 = N('Top-Goblin', 'Creature — Goblin', '{1}, {T}: You gain 2 life.', {pw:1, tg:1, mc:'{0}', cmc:0}), elf = N('Top-Elf', 'Creature — Elf', '{T}: You gain 5 life.', {pw:1, tg:1, mc:'{0}', cmc:0});
    S().library.unshift(g1); ev('commit()');
    const menu = c => { w.__c = c; return (ev('abilMenuItems(window.__c, "bf")') || []).map(i => i.l || i.h || ''); };
    const gl = menu(sn).find(l => /Top-Goblin \(oben, Snoop\)/.test(l));
    check(!!gl, `Conspicuous Snoop: hat die Fähigkeit des Goblins oben (${menu(sn).join(' | ').slice(0, 300)})`);
    ev('window.__pac = payAbilityCost; payAbilityCost = async () => ({})');
    w.__l = gl; ev('abilMenuItems(window.__c, "bf").find(i => i.l === window.__l).f()'); await wait(300); await drain();
    check(S().life === 22, `Conspicuous Snoop: Fähigkeit des Goblins benutzt (Leben ${S().life})`);
    ev('payAbilityCost = window.__pac');
    ev('S.library.shift()'); S().library.unshift(elf); ev('commit()');
    check(!menu(sn).some(l => /Top-Elf/.test(l)), 'Conspicuous Snoop: keine Fähigkeiten, wenn oben kein Goblin liegt');
    w.__c = sn; ev('abilMenuItems(window.__c, "bf").find(i => i.l === "Oberste Karte wirken (Goblin)").f()'); await wait(200); await drain();
    check(S().library[0] === elf && !S().bf.includes(elf), 'Conspicuous Snoop: Elf oben kann nicht gewirkt werden');
    ev('S.library.shift()'); S().library.unshift(g1); ev('commit()');
    ev('abilMenuItems(window.__c, "bf").find(i => i.l === "Oberste Karte wirken (Goblin)").f()'); await wait(300);
    for(let i = 0; i < 4 && open(); i++){ if(!(await click('Bezahlen')) && !(await click('OK')) && !(await click('Ja'))) break; await wait(150); }
    await drain();
    check(S().bf.includes(g1), 'Conspicuous Snoop: Goblin von oben gewirkt'); }

  // ---- Tinybones, Tergrid (Gegner wirft ab / opfert auf meine Anfrage) ----
  ["Tinybones, Bauble Burglar", "Tergrid, God of Fright // Tergrid's Lantern"].forEach(isAuto);
  await reset(); {
    const tb = C('Tinybones, Bauble Burglar', {pw:1, tg:3}); put(tb);
    ev('BOT.hand = [newCard({n:"KI-Ork", type:"Creature — Orc", o:"", pw:3, tg:3, mc:"{2}{R}", cmc:3})]; botChanged(); commit()');
    await run(tb, /Each opponent discards a card/); await wait(400); await drain();
    const ork = S().ex.find(c => c.n === 'KI-Ork');
    check(!!ork && ork.stash && ev('BOT.gy.length') === 0, `Tinybones: abgeworfene Karte mit Versteck-Marke in meinem Exil (${!!ork}, KI-Friedhof ${ev('BOT.gy.length')})`);
    w.__x = ork; const menuHas = () => ev('cardMenu(window.__x, "ex")').some(i => /^Spielen|^Wirken/.test(i.l || ''));
    check(menuHas(), 'Tinybones: in meinem Zug spielbar');
    ev(`TURN = {active:BOT_ID, n:21, starter:me.id, phase:2}`); check(!menuHas(), 'Tinybones: im Zug der KI nicht spielbar');
    ev(`TURN = {active:me.id, n:22, starter:me.id, phase:2}`); }
  await reset(); {
    const tg = C("Tergrid, God of Fright // Tergrid's Lantern", {pw:4, tg:5}); put(tg);
    ev('BOT.hand = [newCard({n:"KI-Golem", type:"Artifact Creature — Golem", o:"", pw:3, tg:3, mc:"{3}", cmc:3})]; botChanged(); commit()');
    const pr = ss(tg, 'Each opponent discards a card.'); await wait(400); await click('Ja'); await wait(400); await drain(); await pr;
    check(S().bf.some(c => c.n === 'KI-Golem') && ev('BOT.gy.length') === 0, `Tergrid: abgeworfene bleibende Karte kommt unter meiner Kontrolle ins Spiel (${S().bf.map(c => c.n).join(',')})`);
    const kb = opp('KI-Bär'); ev('BOT.bf.push(newCard({n:"KI-Token", type:"Token Creature — Spirit", o:"", pw:1, tg:1, tok:true})); botChanged()');
    const pr2 = ss(tg, 'Each opponent sacrifices a creature.'); await wait(400); await click('Ja'); await wait(400); await drain(); await pr2;
    const hasB = S().bf.some(c => c.n === 'KI-Bär');
    check(!hasB, `Tergrid: geopfertes Token bringt nichts (${S().bf.map(c => c.n).join(',')})`);
    const pr3 = ss(tg, 'Each opponent sacrifices a creature.'); await wait(400); await click('Ja'); await wait(400); await drain(); await pr3;
    check(S().bf.some(c => c.n === 'KI-Bär'), `Tergrid: geopferte Kreatur kommt unter meiner Kontrolle ins Spiel (${S().bf.map(c => c.n).join(',')})`); }

  // ---- New Blood ----
  ["New Blood"].forEach(isAuto);
  await reset(); {
    const ke = opp('KI-Elf', {type:'Creature — Elf Warrior', o:'Other Elves you control get +1/+1.'});
    const nb = C('New Blood'); const pr = ss(nb, 'Gain control of target creature. Change the text of that creature by replacing all instances of one creature type with Vampire.'); await wait(200);
    await clickCard('KI-Elf'); await wait(400); await click('Elf'); await wait(200); await drain(); await pr;
    const got = S().bf.find(c => c.n === 'KI-Elf');
    check(!!got && ev('BOT.bf.every(c => c.n !== "KI-Elf")'), 'New Blood: Kontrolle über den Elfen');
    check(!!got && got.type === 'Creature — Vampire Warrior' && got.o === 'Other Vampires you control get +1/+1.', `New Blood: Text mit Vampire statt Elf (${got && got.type} | ${got && got.o})`); }

  // ---- Ichormoon Gauntlet ----
  ["Ichormoon Gauntlet"].forEach(isAuto);
  await reset(); {
    const ig = C('Ichormoon Gauntlet'); const pw = N('Test-Walker', 'Legendary Planeswalker — Tester', '+1: You gain 1 life.', {loy:3}); pw.c = 3; const bear = N('Marken-Bär', 'Creature — Bear', '', {pw:2, tg:2}); bear.c = 2; put(ig, pw, bear);
    w.__c = pw; const items = (ev('abilMenuItems(window.__c, "bf")') || []).map(i => i.l || '');
    check(items.some(l => /^0: Proliferate.*Ichormoon/.test(l)) && items.some(l => /^−12: Take an extra turn/.test(l)), `Ichormoon Gauntlet: Planeswalker hat [0] Proliferate und [−12] Extrazug (${items.join(' | ').slice(0, 300)})`);
    const pr = ss(ig, 'choose a counter on target permanent. Put an additional counter of that kind on that permanent.'); await wait(200);
    await clickCard('Marken-Bär'); await wait(200); await drain(); await pr;
    check(bear.c === 3, `Ichormoon Gauntlet: eine weitere +1/+1-Marke auf dem Bären (${bear.c})`);
    const pr2 = ss(ig, 'choose a counter on target permanent. Put an additional counter of that kind on that permanent.'); await wait(200);
    await clickCard('Test-Walker'); await wait(200); await drain(); await pr2;
    check(pw.c === 4, `Ichormoon Gauntlet: eine weitere Loyalitätsmarke (${pw.c})`); }

  // ---- Q, Stacking the Deck ----
  ["Q, Stacking the Deck"].forEach(isAuto);
  await reset(); {
    const q = C('Q, Stacking the Deck', {pw:3, tg:3}); put(q);
    const qb = N('Q-Heilung', 'Instant', 'You gain 3 life.', {mc:'{0}', cmc:0}), hc = N('Hand-Karte', 'Sorcery', '', {mc:'{5}', cmc:5});
    w.__qb = qb; ev('S.library = [newCard({n:"Q-Land", type:"Basic Land — Mountain", o:""}), window.__qb, newCard({n:"Q-Rest", type:"Basic Land — Mountain", o:""})]; commit()');
    ev('window.__shuf = shuffle; shuffle = a => a');
    await ss(q, T['Q, Stacking the Deck'].o.replace(/^When Q enters, /, '')); await drain();
    ev('shuffle = window.__shuf');
    check(S().ex.includes(qb) && S().ex.some(c => c.n === 'Q-Land') && S().library.length === 1 && qb.qCopy, `Q: Land und Q-Heilung verbannt, Q-Heilung erhält die Fähigkeit (${S().ex.map(c => c.n).join(',')})`);
    S().hand.push(hc); ev('commit()');
    w.__x = qb; const it = () => ev('cardMenu(window.__x, "ex")').find(i => /Kopie wirken \(Q\)/.test(i.l || ''));
    check(!!it(), 'Q: Exil-Menü «Karte aus der Hand verbannen: Kopie wirken (Q)»');
    w.__f = it().f; ev("window.__f()"); await wait(200);
    await clickCard('Hand-Karte'); await wait(200); await click('Ja'); await wait(300);
    for(let i = 0; i < 4 && open(); i++){ if(!(await click('Bezahlen')) && !(await click('OK')) && !(await click('Ja'))) break; await wait(150); }
    await drain(); await wait(200);
    check(S().life === 23 && S().ex.includes(hc) && S().ex.includes(qb), `Q: Kopie gewirkt (Leben ${S().life}), Handkarte verbannt, Original bleibt im Exil`);
    check(!S().gy.some(c => c.n === 'Q-Heilung') && !S().hand.some(c => c.n === 'Q-Heilung'), 'Q: die Kopie verschwindet danach');
    ev(`TURN = {active:BOT_ID, n:23, starter:me.id, phase:2}`); check(!it(), 'Q: im Zug der KI nicht aktivierbar'); ev(`TURN = {active:me.id, n:24, starter:me.id, phase:2}`); }

  // ---- Uldaros Theorix ----
  ["Uldaros Theorix"].forEach(isAuto);
  await reset(); {
    const ul = C('Uldaros Theorix', {pw:5, tg:5}); put(ul);
    const i1 = N('Grab-Heilung', 'Instant', 'You gain 2 life.', {mc:'{1}{W}', cmc:2}), c1 = N('Grab-Riese', 'Creature — Giant', '', {pw:5, tg:5, mc:'{4}{R}', cmc:5}), s1 = N('Grab-Ziehen', 'Sorcery', 'Draw a card.', {mc:'{U}', cmc:1}), c2 = N('Grab-Zwerg', 'Creature — Dwarf', '', {pw:1, tg:1, mc:'{R}', cmc:1});
    S().gy.push(i1, c1, s1, c2); ev('commit()'); const h = S().hand.length;
    const pr = ss(ul, 'exile up to one target nonland card of each card type from your graveyard. Copy those cards. You may cast any number of spells with total mana value 6 or less from among the copies without paying their mana costs.'); await wait(200);
    for(const n of ['Grab-Heilung', 'Grab-Riese', 'Grab-Ziehen', 'Grab-Zwerg']){ await clickCard(n); await wait(60); }
    await click('Fertig'); await wait(250);
    await click('Grab-Riese'); await wait(250); await click('Grab-Ziehen'); await wait(250); await drain(); await pr;
    check(S().ex.includes(i1) && S().ex.includes(c1) && S().ex.includes(s1) && S().gy.includes(c2), `Uldaros: je Typ eine Karte verbannt, zweite Kreatur bleibt (${S().ex.map(c => c.n).join(',')})`);
    const tk = S().bf.find(c => c.n === 'Grab-Riese');
    check(!!tk && tk.tok && S().hand.length === h + 1 && S().life === 20, `Uldaros: Riese als Token, gezogen, Heilung nicht mehr bezahlbar (${!!tk} ${S().hand.length - h} ${S().life})`); }

  // ---- Ancient Greenwarden, Cloud: zusätzliche Auslösungen ----
  ["Ancient Greenwarden", "Cloud, Midgar Mercenary"].forEach(isAuto);
  await reset(); {
    const gw = C('Ancient Greenwarden', {pw:5, tg:7}); const lf = N('Landfall-Test', 'Creature — Elemental', 'Whenever a land you control enters, you gain 1 life.', {pw:1, tg:1}); put(gw, lf);
    const land = N('Grün-Wald', 'Basic Land — Forest', ''); S().hand.push(land); ev('commit()'); ev('S.landsPlayed = 0');
    w.__l = land; ev('moveCard(window.__l.u, "bf")'); await wait(400); await drain();
    check(S().life === 22, `Ancient Greenwarden: Landfall löst zweimal aus (Leben ${S().life})`);
    const gy = N('Grab-Wald', 'Basic Land — Forest', ''); S().gy.push(gy); ev('commit()');
    w.__c = gy; check((ev('abilMenuItems(window.__c, "gy")') || []).some(i => /Land aus dem Friedhof spielen/.test(i.l || '')), 'Ancient Greenwarden: Länder aus dem Friedhof spielbar'); }
  await reset(); {
    const cl = C('Cloud, Midgar Mercenary', {pw:2, tg:1}); const bear = N('Cloud-Bär', 'Creature — Bear', '', {pw:2, tg:2});
    const e1 = N('Klinge A', 'Artifact — Equipment', 'Whenever you cast a noncreature spell, you gain 1 life.\nEquip {1}'), e2 = N('Klinge B', 'Artifact — Equipment', 'Whenever you cast a noncreature spell, you gain 1 life.\nEquip {1}');
    put(cl, bear, e1, e2); e1.eq = cl.u; e2.eq = bear.u; ev('commit()');
    await fire({kind:'cast', c:N('Test-Spruch', 'Sorcery', '')}); await wait(300); await drain();
    check(S().life === 23, `Cloud: Ausrüstung an Cloud löst zweimal aus, die andere einmal (Leben ${S().life})`);
    e1.eq = null; ev('commit()'); S().life = 20;
    await fire({kind:'cast', c:N('Test-Spruch', 'Sorcery', '')}); await wait(300); await drain();
    check(S().life === 22, `Cloud: ohne Ausrüstung an Cloud keine zusätzliche Auslösung (Leben ${S().life})`); }

  // ---- The Masamune ----
  ["The Masamune"].forEach(isAuto);
  await reset(); {
    const ms = C('The Masamune'); const bear = N('Samurai-Bär', 'Creature — Bear', 'Whenever another creature dies, you gain 1 life.', {pw:3, tg:3}); put(ms, bear); ms.eq = bear.u; ev('commit()');
    check(!kw(bear, 'first strike'), 'The Masamune: ohne Angriff kein Erstschlag');
    w.__b = bear; ev('S.attacking = [window.__b.u]; S.attackKey = turnKey()');
    check(kw(bear, 'first strike'), 'The Masamune: angreifend mit Erstschlag');
    opp('KI-Wicht', {pw:1, tg:1});
    const bl = ev('botChooseBlocks([window.__b])'); check(bl.has(bear.u), 'The Masamune: die KI muss den Angreifer blocken');
    ms.eq = null; ev('commit()'); const bl2 = ev('botChooseBlocks([window.__b])'); check(!bl2.has(bear.u), 'The Masamune: ohne Ausrüstung blockt die KI den 3/3 nicht mit dem 1/1');
    ms.eq = bear.u; ev('S.attacking = []; commit()');
    const tot = N('Toter', 'Creature — Zombie', '', {pw:1, tg:1}); put(tot); w.__t = tot; ev('moveCard(window.__t.u, "gy")'); await wait(400); await drain();
    check(S().life === 22, `The Masamune: Sterbe-Auslöser der ausgerüsteten Kreatur zweimal (Leben ${S().life})`); }

  // ---- Bloatfly Swarm ----
  ["Bloatfly Swarm"].forEach(isAuto);
  await reset(); {
    ev('S.marks = S.marks || {}; S.marks.RAD = 0; BOT.rad = 0');
    const bf = C('Bloatfly Swarm', {pw:0, tg:0}); bf.c = 5; put(bf);
    w.__bf = bf; ev('damageTarget({kind:"card", mine:true, card:window.__bf}, 3, {n:"Test-Blitz"})'); await wait(100);
    check(S().bf.includes(bf) && bf.c === 2 && ev('S.marks.RAD') === 3 && ev('BOT.rad') === 3, `Bloatfly Swarm: 3 Schaden verhindert, 3 Marken weg, je 3 Strahlungsmarken (${bf.c}, ${ev('S.marks.RAD')}, ${ev('BOT.rad')})`);
    const a = opp('KI-Oger', {pw:4, tg:4, atk:true}); const l0 = S().life;
    botAtk({[a.u]:bf}); await wait(100); await drain();
    check(S().bf.includes(bf) && bf.c === 0 && ev('S.marks.RAD') === 5, `Bloatfly Swarm: Kampfschaden verhindert, die letzten 2 Marken weg (${bf.c}, ${ev('S.marks.RAD')}, ${S().bf.includes(bf)})`);
    ev('damageTarget({kind:"card", mine:true, card:window.__bf}, 1, {n:"Test-Blitz"})'); await wait(100);
    check(!S().bf.includes(bf), 'Bloatfly Swarm: ohne Marken stirbt sie am Schaden');
    ev('S.marks.RAD = 0; BOT.rad = 0'); }

  // ---- Treasure Nabber ----
  ["Treasure Nabber"].forEach(isAuto);
  await reset(); {
    const tn = C('Treasure Nabber', {pw:3, tg:2}); put(tn);
    ev('window.__st = newCard({n:"KI-Stein", type:"Artifact", o:"{T}: Add {C}."}); BOT.bf.push(window.__st); botChanged(); injectBot(); oppTapScan()');
    ev('window.__st.tap = true; botChanged(); injectBot()'); ev('oppTapScan()'); await wait(400); await drain();
    const got = S().bf.find(c => c.n === 'KI-Stein');
    check(!!got && ev('!BOT.bf.some(c => c.n === "KI-Stein")'), 'Treasure Nabber: übernimmt das zum Mana-Erzeugen getappte Artefakt');
    ev(`TURN = {active:BOT_ID, n:30, starter:me.id, phase:2}; expireCastable()`); await wait(50);
    check(S().bf.includes(got), 'Treasure Nabber: im Zug des Gegners noch unter meiner Kontrolle');
    ev(`TURN = {active:me.id, n:31, starter:me.id, phase:2}; expireCastable()`); await wait(50);
    check(S().bf.includes(got), 'Treasure Nabber: in meinem nächsten Zug noch unter meiner Kontrolle');
    ev(`TURN = {active:BOT_ID, n:32, starter:me.id, phase:2}; expireCastable()`); await wait(150);
    check(!S().bf.includes(got) && ev('BOT.bf.some(c => c.n === "KI-Stein")'), 'Treasure Nabber: danach zurück an die KI');
    ev(`TURN = {active:me.id, n:33, starter:me.id, phase:2}`); }

  // ---- KI: gegen Tergrid lieber Spontanzauber abwerfen ----
  await reset(); {
    const tg = C("Tergrid, God of Fright // Tergrid's Lantern", {pw:4, tg:5}); put(tg);
    ev('BOT.hand = [newCard({n:"KI-Drache", type:"Creature — Dragon", o:"", pw:6, tg:6, mc:"{5}{R}", cmc:6}), newCard({n:"KI-Schock", type:"Instant", o:"", mc:"{R}", cmc:1})]; botChanged(); commit()');
    const pr = ss(tg, 'Each opponent discards a card.'); await wait(400); await drain(); await pr;
    check(ev('BOT.gy.some(c => c.n === "KI-Schock") && BOT.hand.some(c => c.n === "KI-Drache")'), 'KI: wirft gegen Tergrid den Spontanzauber statt des Drachen ab'); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
