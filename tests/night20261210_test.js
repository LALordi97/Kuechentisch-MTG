// Nacht 10.12.2026: offene Karten aus oracle_decks.json – Text aus night20261210_cards.json und oracle_faces.json (Scryfall)
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'night20261210_cards.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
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

  const menu = (c, zone) => ev('abilMenuItems')(c, zone).map(x => x.l);
  const menuRun = async (c, zone, re) => { const it = ev('abilMenuItems')(c, zone).find(x => re.test(x.l)); if(!it) return false; it.f(); await wait(300); return true; };
  const FACES = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_faces.json'), 'utf8')).map(([n, type, o, mc, cmc, deck, pw, tg]) => [deck, {n2:n, t2:type, o2:o, mc2:mc, pw2:pw == null ? null : +pw, tg2:tg == null ? null : +tg}]));
  const CF = (n, x = {}) => C(n, {...FACES[n], ...x});
  const enter = async c => { w.__c = c; ev('S.hand.push(window.__c); moveCard(window.__c.u, "bf"); commit()'); await wait(150); await drain(); };

  // ---- Prepared: Elite Interceptor, Emeritus of Woe, Carnivorous Cultivator, Scheming Silvertongue ----
  ["Elite Interceptor // Rejoinder", "Emeritus of Woe // Demonic Tutor", "Carnivorous Cultivator // Enroot", "Scheming Silvertongue // Sign in Blood"].forEach(isAuto);
  await reset(); {
    const ei = CF('Elite Interceptor // Rejoinder', {pw:1, tg:2}); await enter(ei);
    check(ei.prepared === true, 'Elite Interceptor: kommt vorbereitet ins Spiel');
    check(menu(ei, 'bf').some(l => /^Vorbereitet: Kopie von Rejoinder wirken \(\{1\}\{W\}\)/.test(l)), `Elite Interceptor: Menü «Kopie von Rejoinder» (${menu(ei, 'bf').filter(l => /Vorbereitet/.test(l))})`);
    const bear = opp('KI-Bär'); ev('S.pool = {...emptyPoolObj(), W:1, C:1}; commit()');
    const h = S().hand.length; const lib = S().library.length;
    await menuRun(ei, 'bf', /^Vorbereitet/); await wait(200); await click('Bezahlen'); await wait(300);
    await clickCard('KI-Bär'); await wait(300); await click('Tappen'); await wait(300); await drain(); await wait(200);
    check(ei.prepared === false, 'Rejoinder: Elite Interceptor ist nicht mehr vorbereitet');
    check(S().hand.length === h + 1 && S().library.length === lib - 1, `Rejoinder: eine Karte gezogen (${S().hand.length - h})`);
    check(bear.tap === true, `Rejoinder: KI-Bär getappt (${bear.tap})`);
    check(S().bf.includes(ei) && !S().gy.some(x => x.n === 'Rejoinder'), 'Rejoinder: Kopie landet nirgends, Kreatur bleibt im Spiel');
    check(!menu(ei, 'bf').some(l => /^Vorbereitet/.test(l)), 'Elite Interceptor: ohne Vorbereitung kein Menüpunkt mehr');
  }
  await reset(); {
    const ss0 = CF('Scheming Silvertongue // Sign in Blood', {pw:1, tg:1}); await enter(ss0);
    check(!ss0.prepared, 'Scheming Silvertongue: kommt nicht vorbereitet ins Spiel');
    await ss(ss0, 'this creature becomes prepared.'); await drain();
    check(ss0.prepared === true, 'Scheming Silvertongue: «this creature becomes prepared» bereitet vor');
    w.__s0 = ss0; const iff = ev('interveningIf')('if you gained 2 or more life this turn, this creature becomes prepared.', ss0);
    check(iff && iff.ok !== null, `Scheming Silvertongue: Bedingung «gained 2 or more life» wird geprüft (${JSON.stringify(iff)})`);
  }
  await reset(); {
    const em = CF('Emeritus of Woe // Demonic Tutor', {pw:4, tg:3}); await enter(em);
    check(em.prepared === true, 'Emeritus of Woe: kommt vorbereitet ins Spiel');
    ev('S.diedTK = null; S.diedN = 0; S.oppDiedTK = null; S.oppDiedN = 0');
    const cond = () => ev('interveningIf')('if two or more creatures died this turn, this creature becomes prepared.', em).ok;
    check(cond() === false, 'Emeritus of Woe: ohne gestorbene Kreaturen nicht erfüllt');
    const b1 = N('Bär 1', 'Creature — Bear', '', {pw:2, tg:2}); put(b1); w.__b1 = b1; ev('moveCard(window.__b1.u, "gy"); commit()'); await wait(80);
    w.__d = N('KI-Opfer', 'Creature — Bear', '', {pw:2, tg:2}); ev('abilEvent({kind:"die", c:window.__d, opp:true, pid:BOT_ID})'); await wait(150); await drain();
    check(cond() === true, `Emeritus of Woe: meine und eine gegnerische Kreatur gestorben – erfüllt (${ev('S.diedN')}, ${ev('S.oppDiedN')})`);
    // Demonic Tutor als Kopie: Karte aus der Bibliothek suchen
    ev('S.library.unshift(newCard({n:"Zielkarte", type:"Sorcery", o:""})); S.pool = {...emptyPoolObj(), B:1, C:1}; commit()');
    const h = S().hand.length;
    await menuRun(em, 'bf', /^Vorbereitet/); await wait(200); await click('Bezahlen'); await wait(300); await clickCard('Zielkarte'); await wait(300); await drain();
    check(S().hand.some(x => x.n === 'Zielkarte') && S().hand.length === h + 1, `Demonic Tutor (Kopie): Zielkarte auf der Hand (${S().hand.map(x => x.n)})`);
    check(em.prepared === false, 'Emeritus of Woe: danach nicht mehr vorbereitet');
  }
  await reset(); {
    const cc = CF('Carnivorous Cultivator // Enroot', {pw:2, tg:2}); await enter(cc);
    check(cc.prepared === true, 'Carnivorous Cultivator: kommt vorbereitet ins Spiel');
    ev('S.library.unshift(newCard({n:"Forest", type:"Basic Land — Forest", o:""})); S.pool = {...emptyPoolObj(), G:1}; commit()');
    const gy = S().gy.length;
    await menuRun(cc, 'bf', /^Vorbereitet/); await wait(200); await click('Bezahlen'); await wait(300); await clickCard('Forest'); await wait(300); await drain();
    check(S().gy.length === gy + 1 && S().gy.some(x => /Forest|Swamp/.test(x.n)), `Enroot (Kopie): Land in den Friedhof (${S().gy.map(x => x.n)})`);
  }

  // ---- Valgavoth, Terror Eater ----
  ["Valgavoth, Terror Eater"].forEach(isAuto);
  await reset(); {
    const vg = C('Valgavoth, Terror Eater', {pw:9, tg:9}); put(vg);
    w.__kb = N('KI-Riese', 'Creature — Giant', '', {pw:3, tg:3, mc:'{2}{G}', cmc:3}); ev('BOT.bf.push(window.__kb); botChanged(); commit()');
    ev('botToZone(window.__kb, "gy"); botChanged(); commit()'); await wait(200);
    check(ev('BOT.ex.includes(window.__kb) && !BOT.gy.includes(window.__kb)'), 'Valgavoth: KI-Kreatur kommt ins Exil statt in den Friedhof');
    check(w.__kb.valga === vg.u, 'Valgavoth: Karte als «mit Valgavoth verbannt» gemerkt');
    w.__ks = N('KI-Spruch', 'Sorcery', 'Draw a card.', {mc:'{1}{U}', cmc:2}); ev('BOT.gy.push(window.__ks); BOT.gy.pop(); BOT.hand.push(window.__ks); botToZone(window.__ks, "gy"); botChanged(); commit()'); await wait(200);
    check(ev('BOT.ex.includes(window.__ks)'), 'Valgavoth: auch Nicht-bleibende Karten gehen ins Exil');
    await wait(300);
    check(menu(vg, 'bf').some(l => /verbannte Karte spielen/.test(l)), 'Valgavoth: Menüpunkt im eigenen Zug');
    const life = S().life;
    await menuRun(vg, 'bf', /verbannte Karte spielen/); await wait(300); await clickCard('KI-Riese'); await wait(600); await drain(); await wait(300); await drain();
    check(S().life === life - 3, `Valgavoth: 3 Leben statt Mana bezahlt (${life - S().life})`);
    check(S().bf.some(x => x.n === 'KI-Riese') && ev('!BOT.ex.some(c => c.n === "KI-Riese")'), `Valgavoth: KI-Riese kommt unter meine Kontrolle (${S().bf.map(x => x.n)})`);
    const h = S().hand.length; const life2 = S().life;
    await menuRun(vg, 'bf', /verbannte Karte spielen/); await wait(300); await clickCard('KI-Spruch'); await wait(600); await drain(); await wait(300); await drain();
    check(S().life === life2 - 2 && S().hand.length === h + 1, `Valgavoth: KI-Spruch für 2 Leben gewirkt, eine Karte gezogen (${life2 - S().life}, ${S().hand.length - h})`);
    // umgekehrt: KI kontrolliert Valgavoth – meine Karte geht ins Exil
    ev('S.bf = S.bf.filter(x => x.n !== "Valgavoth, Terror Eater"); commit()');
    w.__kv = C('Valgavoth, Terror Eater', {pw:9, tg:9}); ev('BOT.bf.push(window.__kv); botChanged(); commit()'); await wait(300);
    const mine = N('Mein Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(mine); w.__m = mine; ev('moveCard(window.__m.u, "gy"); commit()'); await wait(150);
    check(S().ex.includes(mine) && !S().gy.includes(mine), 'Valgavoth der KI: mein Bär kommt ins Exil statt in den Friedhof');
  }

  // ---- Nashi, Moon Sage's Scion ----
  ["Nashi, Moon Sage's Scion"].forEach(isAuto);
  await reset(); {
    const na = C("Nashi, Moon Sage's Scion", {pw:3, tg:2}); put(na);
    ev('S.library.unshift(newCard({n:"Mein Zauber", type:"Sorcery", o:"Draw a card.", mc:"{3}{U}", cmc:4}))');
    ev('BOT.library.unshift(newCard({n:"KI-Wolf", type:"Creature — Wolf", o:"", mc:"{1}{G}", cmc:2, pw:2, tg:2})); botChanged(); commit()'); await wait(200);
    await ss(na, "exile the top card of each player's library. Until end of turn, you may play one of those cards. If you cast a spell this way, pay life equal to its mana value rather than paying its mana cost."); await wait(300); await drain();
    const mz = S().ex.find(x => x.n === 'Mein Zauber'), kw0 = S().ex.find(x => x.n === 'KI-Wolf');
    check(mz && kw0, `Nashi: beide obersten Karten im Exil (${S().ex.map(x => x.n)})`);
    check(kw0 && menu(kw0, 'ex').some(l => /^Spielen \(Nashi: 2 Leben/.test(l)), 'Nashi: Exil-Menü «Spielen (Nashi: 2 Leben statt Mana)»');
    const life = S().life;
    if(kw0){ await menuRun(kw0, 'ex', /^Spielen \(Nashi/); await wait(500); await drain(); await wait(200); await drain(); }
    check(S().life === life - 2 && S().bf.some(x => x.n === 'KI-Wolf'), `Nashi: KI-Wolf für 2 Leben gewirkt (${life - S().life}, ${S().bf.map(x => x.n)})`);
    check(mz && !menu(mz, 'ex').some(l => /Nashi/.test(l)), 'Nashi: nur eine der Karten – die andere ist nicht mehr spielbar');
  }

  // ---- Disturb: Lunarch Veteran // Luminous Phantom ----
  ["Lunarch Veteran // Luminous Phantom"].forEach(isAuto);
  await reset(); {
    const lv = CF('Lunarch Veteran // Luminous Phantom', {pw:1, tg:1}); ev('S.gy.push(arguments[0])'.replace('arguments[0]', 'newCard({n:"x"})')); ev('S.gy.pop()'); w.__lv = lv; ev('S.gy.push(window.__lv); S.pool = {...emptyPoolObj(), W:1, C:1}; commit()');
    check(menu(lv, 'gy').some(l => l === 'Mit Disturb wirken ({1}{W})'), `Lunarch Veteran: Disturb im Friedhofsmenü (${menu(lv, 'gy').filter(l => /Disturb/.test(l))})`);
    await menuRun(lv, 'gy', /^Mit Disturb/); await wait(200); await click('Bezahlen'); await wait(400); await drain();
    check(S().bf.includes(lv) && lv.n === 'Luminous Phantom' && /^Flying/m.test(lv.o) && lv.pw === 1 && lv.tg === 1 && lv.flip, `Disturb: als Luminous Phantom 1/1 mit Flying im Spiel (${lv.n}, ${lv.pw}/${lv.tg})`);
    check(kw(lv, 'flying'), 'Luminous Phantom: hat Flying');
    ev('moveCard(window.__lv.u, "gy"); commit()'); await wait(150);
    check(S().ex.includes(lv) && !S().gy.includes(lv) && lv.n === 'Lunarch Veteran // Luminous Phantom', `Disturb: verlässt das Spiel ins Exil, wieder Vorderseite (${lv.n})`);
  }
  // ---- Edgar, Charmed Groom // Edgar Markov's Coffin ----
  ["Edgar, Charmed Groom // Edgar Markov's Coffin"].forEach(isAuto);
  await reset(); {
    const ed = CF("Edgar, Charmed Groom // Edgar Markov's Coffin", {pw:4, tg:4}); put(ed); w.__ed = ed;
    ev('moveCard(window.__ed.u, "gy"); commit()'); await wait(150); await drain();
    await ss(ed, "return it to the battlefield transformed under its owner's control."); await wait(200); await drain();
    check(S().bf.includes(ed) && ed.n === "Edgar Markov's Coffin" && /\bArtifact\b/.test(ed.type) && !ev('isCreature')(ed), `Edgar: kommt als Edgar Markov's Coffin (Artefakt) zurück (${ed.n}, ${ed.type})`);
    const trig = ev('parseAbilities')(ed).find(a => a.kind === 'trig' && /upkeep/i.test(a.line || a.text || ''));
    check(!!trig, 'Coffin: Versorgungsauslöser erkannt');
    if(trig){ const pr = ev('runAbility')(ed, trig, {}); await wait(300); await drain(); await pr; }
    check(S().bf.some(x => x.tok && /Vampire/.test(x.type || x.n)) && ed.c === 1 && ed.cn === 'bloodline', `Coffin: Vampir-Token und eine Blutlinienmarke (${ed.c} ${ed.cn}, ${S().bf.map(x => x.n)})`);
    ed.c = 2; ed.cn = 'bloodline'; if(trig){ const pr = ev('runAbility')(ed, trig, {}); await wait(300); await drain(); await pr; }
    check(ed.n === 'Edgar, Charmed Groom // Edgar Markov\'s Coffin' && ev('isCreature')(ed) && (ed.c || 0) === 0, `Coffin: bei 3 Marken entfernt und zurück zu Edgar (${ed.n}, ${ed.c})`);
  }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
