// Nacht 03.12.2026: Karten aus den Top-Decks – Text aus night20261203_cards.json (Scryfall)
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'night20261203_cards.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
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
  const AUTO = ["Back to Basics", "Burning Wish", "Go Blank", "Shallow Grave", "Victimize", "Vohar, Vodalian Desecrator", "Adaptive Automaton", "Bloodchief's Thirst", "Chakra Meditation", "Chaos Defiler", "Genesis Device", "Kaheera, the Orphanguard", "Lost in the Maze", "Phlage, Titan of Fire's Fury", "Raph & Mikey, Troublemakers", "Skyline Cascade", "Sorceress's Schemes", "Twisted Image", "Vaultborn Tyrant", "Venerated Rotpriest", "Vexing Radgull", "Vishgraz, the Doomhive", "Veyran, Voice of Duality", "Lwaxana Troi, Charming Guest", "Thief of Existence", "Samut, Tyrant of Naktamun", "Ashiok, Dream Render", "Sakashima the Impostor", "Bilbo, Thief in the Night"];
  for(const n of AUTO){ w.__c = T[n]; const st = ev('cardCheck(window.__c).status'); check(st === 'auto', `${n}: automatisch (${st})`); }
  const clickBtn = async t => { const b = [...d.querySelectorAll('#modalBox button')].find(b => b.textContent.includes(t)); if(b){ b.click(); await wait(40); } return !!b; };
  const BID = ev('BOT_ID');

  // Kaheera: andere Katzen/Bestien … +1/+1 und Wachsamkeit, andere Typen nicht; auch bei der KI
  await reset(); { const ka = C('Kaheera, the Orphanguard', {pw:3, tg:2}); const cat = N('Katze', 'Creature — Cat', '', {pw:2, tg:2}), hu = N('Mensch', 'Creature — Human', '', {pw:2, tg:2}), di = N('Dino', 'Creature — Dinosaur', '', {pw:4, tg:4}); put(ka, cat, hu, di);
    check(pt(cat) === '3/3' && kw(cat, 'vigilance') && pt(di) === '5/5' && pt(hu) === '2/2' && !kw(hu, 'vigilance') && pt(ka) === '3/2', `Kaheera: Katze 3/3 wachsam, Dino 5/5, Mensch 2/2, Kaheera 3/2 (${pt(cat)} ${pt(di)} ${pt(hu)} ${pt(ka)})`);
    w.__k = C('Kaheera, the Orphanguard', {pw:3, tg:2}); ev('BOT.bf.push(window.__k); botChanged()'); const o = opp('KI-Bestie', {type:'Creature — Beast'});
    check(pt(o) === '3/3' && kw(o, 'vigilance'), `Kaheera (KI): KI-Bestie 3/3 wachsam (${pt(o)})`); }
  // Adaptive Automaton: gewählter Typ, andere dieses Typs +1/+1, selbst vom Typ
  await reset(); { const aa = C('Adaptive Automaton', {pw:2, tg:2}); aa.chosen = 'Elf'; const el = N('Elfe', 'Creature — Elf', '', {pw:1, tg:1}), or = N('Ork', 'Creature — Orc', '', {pw:1, tg:1}); put(aa, el, or);
    check(pt(el) === '2/2' && pt(or) === '1/1' && pt(aa) === '2/2', `Adaptive Automaton: Elfe 2/2, Ork 1/1, selbst 2/2 (${pt(el)} ${pt(or)} ${pt(aa)})`);
    check(ev('typeMatch')(aa, 'Elf') && !ev('typeMatch')(aa, 'Orc'), 'Adaptive Automaton: ist selbst ein Elf');
    put(N('Elfenherr', 'Creature — Elf', 'Other Elves you control get +1/+1.', {pw:1, tg:1})); check(pt(aa) === '3/3', `Adaptive Automaton: profitiert vom Elfenherrn (${pt(aa)})`); }
  // Vishgraz: +1/+1 pro Giftmarke der Gegner
  await reset(); { const vg = C('Vishgraz, the Doomhive', {pw:3, tg:3}); put(vg); ev('BOT.poison = 2; botChanged()');
    check(pt(vg) === '5/5', `Vishgraz: KI hat 2 Giftmarken → 5/5 (${pt(vg)})`); ev('BOT.poison = 0'); }
  // Back to Basics: Nichtstandardländer enttappen nicht (meine und die der KI)
  await reset(); { const bb = C('Back to Basics'); const nb = N('Wüste', 'Land — Desert', '{T}: Add {C}.', {tap:true}), ba = N('Insel', 'Basic Land — Island', '', {tap:true}); put(nb, ba);
    check(!ev('auraNoUntap')(nb), 'ohne Back to Basics: Wüste enttappt'); put(bb);
    w.__kl = N('KI-Wüste', 'Land — Desert', '', {tap:true}); ev('BOT.bf.push(window.__kl); botChanged()');
    check(ev('auraNoUntap')(nb) && !ev('auraNoUntap')(ba) && ev('auraNoUntap')(w.__kl), 'Back to Basics: Wüste und KI-Wüste bleiben getappt, Insel nicht'); }
  // Twisted Image: Stärke/Widerstand tauschen, eine Karte ziehen
  await reset(); { const wa = N('Mauer', 'Creature — Wall', '', {pw:0, tg:4}); put(wa); const h0 = S().hand.length; const pr = spell('Twisted Image'); await wait(200); await clickCard('Mauer'); await wait(200); await drain(); await pr;
    check(pt(wa) === '4/0' && S().hand.length === h0 + 1, `Twisted Image: Mauer 4/0, eine Karte gezogen (${pt(wa)}, ${S().hand.length - h0})`); }
  // Skyline Cascade: Kreatur eines Gegners enttappt nicht
  await reset(); { const sc = C('Skyline Cascade'); put(sc); const o = opp('KI-Bär'); const pr = run(sc, /doesn't untap/); await wait(200); await clickCard('KI-Bär'); await wait(200); await drain(); await pr;
    check(!!ev('BOT.bf.find(c => c.n === "KI-Bär").frz'), 'Skyline Cascade: KI-Bär enttappt im nächsten Enttappschritt nicht'); }
  // Go Blank: KI wirft zwei ab, dann wird ihr Friedhof verbannt
  await reset(); { ev('BOT.hand = [newCard({n:"A", type:"Instant", o:""}), newCard({n:"B", type:"Instant", o:""}), newCard({n:"C", type:"Instant", o:""})]; BOT.gy = [newCard({n:"D", type:"Instant", o:""})]; botChanged()');
    const pr = spell('Go Blank'); await wait(200); const nm = ev('liveOpps()[0].name'); await clickBtn(nm); await wait(400); await drain(); await pr; await wait(200);
    check(ev('BOT.hand.length') === 1 && ev('BOT.gy.length') === 0 && ev('BOT.ex.length') === 3, `Go Blank: KI 1 Handkarte, Friedhof leer, 3 im Exil (${ev('BOT.hand.length')}, ${ev('BOT.gy.length')}, ${ev('BOT.ex.length')})`); }
  // Bloodchief's Thirst: ohne Kicker nur Manawert ≤ 2, mit Kicker jede Kreatur
  await reset(); { w.__c = C("Bloodchief's Thirst"); const sts = ev('parseAbilities(window.__c)[0].steps || parseSteps(parseAbilities(window.__c)[0].text, window.__c)');
    check(sts.length === 2 && sts[0].ifNotKicked && sts[1].ifKicked, `Bloodchief's Thirst: zwei Schritte, je nach Kicker (${JSON.stringify(sts.map(s => [s.t, !!s.ifKicked, !!s.ifNotKicked]))})`);
    const o = opp('KI-Riese', {pw:5, tg:5, cmc:5}); const pr = spell("Bloodchief's Thirst", {kicked:true}); await wait(200); await clickCard('KI-Riese'); await wait(200); await drain(); await pr;
    check(!ev('BOT.bf.some(c => c.n === "KI-Riese")'), 'Bloodchief\'s Thirst mit Kicker: KI-Riese (Manawert 5) zerstört'); }
  // Phlage: ohne Escape geopfert, mit Escape bleibt er
  await reset(); { const ph = C("Phlage, Titan of Fire's Fury", {pw:6, tg:6}); put(ph); const pr = run(ph, /unless it escaped/); await wait(100); await drain(); await pr;
    check(!S().bf.includes(ph) && S().gy.includes(ph), 'Phlage: ohne Escape geopfert');
    const p2 = C("Phlage, Titan of Fire's Fury", {pw:6, tg:6}); p2.escaped = true; put(p2); const pr2 = run(p2, /unless it escaped/); await wait(100); await drain(); await pr2;
    check(S().bf.includes(p2) && !p2.escaped, 'Phlage: mit Escape bleibt er im Spiel'); }
  // Sorceress's Schemes: Flashback-Karte aus dem Exil zurück
  await reset(); { S().gy.push(N('Blitz', 'Instant', '')); S().ex.push(N('Rückblick', 'Sorcery', 'Draw a card.\nFlashback {1}{U}')); S().ex.push(N('Ohne', 'Sorcery', 'Draw a card.'));
    const pr = spell("Sorceress's Schemes"); await wait(200); const shown = cardsShown().join('|'); await clickCard('Rückblick'); await wait(200); await drain(); await pr;
    check(S().hand.some(c => c.n === 'Rückblick') && /Blitz/.test(shown) && !/Ohne/.test(shown), `Sorceress's Schemes: Rückblick aus dem Exil auf die Hand, «Ohne» nicht wählbar (${shown.replace(/\s+/g, ' ').slice(0, 80)})`); }
  // Chakra Meditation: Abwerfen nur ohne drei Lektionen im Friedhof
  await reset(); { const cm = C('Chakra Meditation'); put(cm); const ii = () => ev('interveningIf')('if there are three or more Lesson cards in your graveyard, x', cm).ok;
    const no = ii(); for(let i = 0; i < 3; i++) S().gy.push(N('Lektion ' + i, 'Sorcery — Lesson', '')); const yes = ii();
    check(no === false && yes === true, `Chakra Meditation: Bedingung Lektionen (${no}, ${yes})`);
    S().hand.push(N('Hand', 'Instant', '')); const h0 = S().hand.length; const pr = run(cm, /Lesson/); await wait(200); const asked = open(); await drain(); await pr;
    check(!asked && S().hand.length === h0 + 1, `Chakra Meditation: mit drei Lektionen ziehen ohne Abwerfen (${asked}, ${S().hand.length - h0})`); }
  // Venerated Rotpriest: Auslöser bei Zielwahl eines Zaubers, Gegner erhält Giftmarke
  await reset(); { const vr = C('Venerated Rotpriest', {pw:1, tg:2}); put(vr); const a = abil(vr, /poison counter/), tm = e => ev('trigMatches')(a, vr, e);
    check(tm({kind:"spellTargetsMine", c:vr}) && tm({kind:"oppTargets", c:vr, spell:true}) && !tm({kind:"oppTargets", c:vr, spell:false}), 'Venerated Rotpriest: Auslöser nur bei Zaubern');
    ev('BOT.poison = 0'); const pr = run(vr, /poison counter/); await wait(200); await clickBtn(ev('liveOpps()[0].name')); await wait(200); await drain(); await pr;
    check(ev('BOT.poison') === 1, `Venerated Rotpriest: KI hat 1 Giftmarke (${ev('BOT.poison')})`); ev('BOT.poison = 0'); }
  // Burning Wish: nur Hexereien aus dem Sideboard
  await reset(); { ev('S.deck = [{n:"Haupt", type:"Sorcery", o:""}, {n:"SB-Hexe", type:"Sorcery", o:"", sb:true}, {n:"SB-Spontan", type:"Instant", o:"", sb:true}]; S.wished = []');
    const pr = spell('Burning Wish'); await wait(200); const shown = cardsShown().join('|'); await clickCard('SB-Hexe'); await wait(200); await drain(); await pr;
    check(S().hand.some(c => c.n === 'SB-Hexe') && !/SB-Spontan|Haupt/.test(shown), `Burning Wish: SB-Hexe auf der Hand, nur Hexereien aus dem Sideboard (${shown.replace(/\s+/g, ' ').slice(0, 60)})`); ev('S.deck = []'); }
  // Victimize: zwei Kreaturen getappt zurück, eine geopfert
  await reset(); { S().gy.push(N('Tot1', 'Creature — Zombie', '', {pw:2, tg:2}), N('Tot2', 'Creature — Zombie', '', {pw:3, tg:3})); const fu = N('Futter', 'Creature — Goblin', '', {pw:1, tg:1}); put(fu);
    const pr = spell('Victimize'); await wait(200); await clickCard('Tot1'); await clickCard('Tot2'); await clickBtn('Fertig'); await wait(200); await clickCard('Futter'); await wait(200); await drain(); await pr;
    const t1 = S().bf.find(c => c.n === 'Tot1'), t2 = S().bf.find(c => c.n === 'Tot2');
    check(!!t1 && !!t2 && t1.tap && t2.tap && S().gy.some(c => c.n === 'Futter'), 'Victimize: Tot1 und Tot2 getappt im Spiel, Futter im Friedhof'); }
  // Shallow Grave: oberste Kreatur mit Eile zurück, Verbannen vorgemerkt
  await reset(); { S().gy.push(N('Unten', 'Creature — Zombie', '', {pw:2, tg:2}), N('Oben', 'Creature — Zombie', '', {pw:5, tg:5}), N('Blitz', 'Instant', ''));
    const pr = spell('Shallow Grave'); await wait(200); await drain(); await pr; const ob = S().bf.find(c => c.n === 'Oben');
    check(!!ob && kw(ob, 'haste') && !S().bf.some(c => c.n === 'Unten') && S().delayed.some(x => x.action === 'exile' && x.u === ob.u), 'Shallow Grave: «Oben» mit Eile im Spiel, Verbannen in der Endphase vorgemerkt'); }
  // Raph & Mikey: bis zur Kreatur aufdecken, getappt ins Spiel, Rest unter die Bibliothek
  await reset(); { const rm = C('Raph & Mikey, Troublemakers', {pw:7, tg:7}); put(rm); ev('S.library = [newCard({n:"L1", type:"Basic Land — Forest", o:""}), newCard({n:"L2", type:"Basic Land — Forest", o:""}), newCard({n:"Kröte", type:"Creature — Frog", o:"", pw:3, tg:3}), newCard({n:"L3", type:"Basic Land — Forest", o:""})]');
    const pr = run(rm, /reveal cards/); await wait(150); await drain(); await pr; const kr = S().bf.find(c => c.n === 'Kröte');
    check(!!kr && kr.tap && S().library.length === 3 && S().library[0].n === 'L3', `Raph & Mikey: Kröte getappt im Spiel, L1/L2 unten (${S().library.map(c => c.n).join()})`); }
  // Lost in the Maze: X Kreaturen tappen, fremde erhalten eine Betäubungsmarke
  await reset(); { const lm = C('Lost in the Maze'); lm.lastX = 2; put(lm); const mi = N('Meins', 'Creature — Bear', '', {pw:2, tg:2}); put(mi); const o = opp('KI-Bär');
    const pr = run(lm, /tap X target/); await wait(200); await clickCard('Meins'); await wait(150); await clickCard('KI-Bär'); await wait(200); await drain(); await pr; await wait(100);
    const kb = ev('BOT.bf.find(c => c.n === "KI-Bär")');
    check(mi.tap && !(mi.stun > 0) && kb.tap && kb.stun === 1, `Lost in the Maze: Meins getappt ohne Marke, KI-Bär getappt mit Betäubungsmarke (${mi.tap}, ${kb.tap}, ${kb.stun})`); }
  // Vexing Radgull: zwei Strahlungsmarken, wenn noch keine
  await reset(); { const vx = C('Vexing Radgull', {pw:1, tg:2}); put(vx); ev('BOT.rad = 0'); const pr = run(vx, /rad counters/, {ev:{kind:"combatDmg", pid:BID}}); await wait(100); await drain(); await pr;
    check(ev('BOT.rad') === 2, `Vexing Radgull: KI hat 2 Strahlungsmarken (${ev('BOT.rad')})`); ev('BOT.rad = 0'); }
  // Chaos Defiler: je Gegner eine bleibende Karte, eine davon zerstört
  await reset(); { const cd = C('Chaos Defiler', {pw:5, tg:4}); put(cd); const o = opp('KI-Bär'); w.__l = N('KI-Land', 'Basic Land — Island', ''); ev('BOT.bf.push(window.__l); botChanged()');
    const pr = run(cd, /Destroy one of them/); await wait(200); const shown = cardsShown().join('|'); await clickCard('KI-Bär'); await wait(200); await drain(); await pr;
    check(!ev('BOT.bf.some(c => c.n === "KI-Bär")') && ev('BOT.bf.some(c => c.n === "KI-Land")') && !/KI-Land/.test(shown), 'Chaos Defiler: KI-Bär zerstört, Land nicht wählbar'); }
  // Genesis Device: Opfern + Suchen wie Scapeshift
  { const gd = C('Genesis Device'); const a = abil(gd, /Sacrifice any number of lands/); const sts = ev('parseSteps')(a.text, gd).map(s => s.t);
    check(sts[0] === 'scapeshift' && sts.slice(1).every(t => t === 'skip'), `Genesis Device: Scapeshift-Ablauf (${sts.join()})`); }
  // Vaultborn Tyrant: stirbt (kein Token) → Token-Kopie, die auch ein Artefakt ist
  await reset(); { const vt = C('Vaultborn Tyrant', {pw:6, tg:6}); S().gy.push(vt);
    check(ev('interveningIf')("if it's not a token, x", vt).ok === true, 'Vaultborn Tyrant: Bedingung «kein Token»');
    const a = abil(vt, /dies/); const pr = ev('runTrigger')(vt, a, {kind:"die", c:vt}); await wait(200); await drain(); await pr;
    const tk = S().bf.find(c => c.n === 'Vaultborn Tyrant' && c.tok);
    check(!!tk && /\bArtifact\b/.test(tk.type) && /\bCreature\b/.test(tk.type), `Vaultborn Tyrant: Token-Kopie ist Artefakt-Kreatur (${tk && tk.type})`);
    w.__vt = {...T['Vaultborn Tyrant'], tok:true}; check(ev('interveningIf')("if it's not a token, x", ev('newCard')(w.__vt)).ok === false, 'Vaultborn Tyrant: Token-Kopie löst nicht erneut aus'); }
  // Vohar: Spontanzauber abgeworfen → Gegner verliert 1, ich erhalte 1; sonst nichts
  await reset(); { const vo = C('Vohar, Vodalian Desecrator', {pw:1, tg:3}); put(vo); S().hand.push(N('Blitz', 'Instant', '')); S().library.unshift(N('Wald', 'Basic Land — Forest', ''));
    const pr = run(vo, /discard a card/); await wait(200); await clickCard('Blitz'); await wait(200); await drain(); await pr; await wait(100);
    check(ev('BOT.life') === 19 && S().life === 21, `Vohar: Spontanzauber abgeworfen → KI 19, ich 21 (${ev('BOT.life')}, ${S().life})`);
    vo.tap = false; S().library.unshift(N('Wald2', 'Basic Land — Forest', '')); const pr2 = run(vo, /discard a card/); await wait(200); await clickCard('Wald2'); await wait(200); await drain(); await pr2; await wait(100);
    check(ev('BOT.life') === 19 && S().life === 21, `Vohar: Land abgeworfen → nichts (${ev('BOT.life')}, ${S().life})`);
    const bl = S().gy.find(c => c.n === 'Blitz'); const pr3 = run(vo, /cast target instant/); await wait(200); await clickCard('Blitz'); await wait(200); await drain(); await pr3;
    check(bl.fbKey === ev('turnKey()'), 'Vohar: Blitz diesen Zug aus dem Friedhof wirkbar (wie Flashback, danach Exil)'); }

  // Veyran: Auslöser durch Spontanzauber/Hexereien lösen doppelt aus
  await reset(); { const se = N('Seher', 'Creature — Human', 'Whenever you cast an instant or sorcery spell, you gain 1 life.', {pw:1, tg:1}); put(se); w.__i = N('Blitz', 'Instant', '', {cmc:1});
    ev('abilEvent({kind:"cast", c:window.__i})'); await wait(300); await drain(); const a = S().life;
    put(C('Veyran, Voice of Duality', {pw:2, tg:2})); ev('abilEvent({kind:"cast", c:window.__i})'); await wait(400); await drain(); const b = S().life;
    w.__k = N('Bär', 'Creature — Bear', '', {cmc:2}); ev('abilEvent({kind:"cast", c:window.__k})'); await wait(300); await drain();
    check(a === 21 && b === 23 && S().life === 23, `Veyran: Seher löst bei Spontanzauber zweimal aus (${a}, ${b}, ${S().life})`); }
  // Lwaxana Troi: gewählte Kreatur löst doppelt aus, solange Lwaxana getappt ist; bleibt beim Enttappen getappt
  await reset(); { const lw = C('Lwaxana Troi, Charming Guest', {pw:1, tg:3}); const se = N('Seher', 'Creature — Human', 'Whenever you cast an instant or sorcery spell, you gain 1 life.', {pw:1, tg:1}); put(lw, se);
    const pr = steps(lw, [{t:"lwaxBind"}]); await wait(150); await clickCard('Seher'); await wait(150); await drain(); await pr;
    check(lw.lwaxTgt === se.u, 'Lwaxana Troi: Seher gewählt'); lw.tap = true; w.__i = N('Blitz', 'Instant', '', {cmc:1});
    ev('abilEvent({kind:"cast", c:window.__i})'); await wait(400); await drain(); const a = S().life;
    lw.tap = false; ev('abilEvent({kind:"cast", c:window.__i})'); await wait(400); await drain();
    check(a === 22 && S().life === 23, `Lwaxana Troi: getappt doppelt, enttappt einfach (${a}, ${S().life})`);
    lw.tap = true; check(ev('LWAX_NOUNTAP_RE').test(lw.o), 'Lwaxana Troi: «may choose not to untap» erkannt'); }
  // Thief of Existence: nach dem Verbannen zieht ein Gegner, wenn der Dieb das Spiel verlässt
  await reset(); { const th = C('Thief of Existence', {pw:3, tg:3}); const o = opp('KI-Relikt', {type:'Artifact', cmc:2}); put(th); const h0 = ev('BOT.hand.length');
    w.__th = th; w.__o = o; const pr = ev('runSteps([{t:"thiefGrant"}], window.__th, {target:{kind:"card", card:window.__o, pid:BOT_ID}})'); await wait(100); await pr;
    check((ev('S.thiefU') || []).includes(th.u), 'Thief of Existence: Fähigkeit vorgemerkt');
    ev(`moveCard("${th.u}", "gy")`); await wait(300); await drain();
    check(ev('BOT.hand.length') === h0 + 1 && !(ev('S.thiefU') || []).includes(th.u), `Thief of Existence: KI zieht beim Verlassen (${ev('BOT.hand.length') - h0})`);
    const pr2 = ev('runSteps([{t:"thiefGrant"}], window.__th, {})'); await wait(100); await pr2; check(!(ev('S.thiefU') || []).includes(th.u), 'Thief of Existence: ohne Verbannen nichts'); }

  // Ashiok: die KI knackt keine Fetchländer; besitzt die KI Ashiok, suche ich nicht
  await reset(); { w.__f = N('KI-Fetch', 'Land', '{T}, Pay 1 life, Sacrifice this land: Search your library for an Island or Swamp card, put it onto the battlefield, then shuffle.'); ev('BOT.bf.push(window.__f); botChanged()');
    put(C('Ashiok, Dream Render', {c:5})); ev('botCrackFetch(window.__f)'); check(ev('BOT.bf.includes(window.__f)') && ev('BOT.life') === 20, 'Ashiok: KI knackt das Fetchland nicht');
    ev('S.bf = S.bf.filter(c => c.n !== "Ashiok, Dream Render"); commit()'); ev('botCrackFetch(window.__f)'); check(!ev('BOT.bf.includes(window.__f)'), 'ohne Ashiok: KI knackt das Fetchland');
    w.__a = C('Ashiok, Dream Render', {c:5}); ev('BOT.bf.push(window.__a); botChanged(); commit()'); const h0 = S().hand.length, l0 = S().library.length;
    w.__s = N('Suche', 'Sorcery', ''); const pr = ev('searchStep({what:"a basic land card", rest:"put it into your hand"}, window.__s, {})'); await wait(150); const asked = open(); await drain(); await pr;
    check(!asked && S().hand.length === h0 && S().library.length === l0, 'Ashiok (KI): ich durchsuche meine Bibliothek nicht'); }

  // Sakashima: Kopie mit eigenem Namen, legendär, mit der Rückkehr-Fähigkeit
  await reset(); { const sk = C('Sakashima the Impostor', {pw:3, tg:1}); put(N('Riese', 'Creature — Giant', 'Trample', {pw:5, tg:5, cmc:5})); S().bf.push(sk); w.__sk = sk;
    const pr = ev('cloneEnter(window.__sk)'); await wait(150); await clickCard('Riese'); await wait(150); await drain(); await pr;
    check(sk.n === 'Sakashima the Impostor' && /^Legendary\b/.test(sk.type) && /Giant/.test(sk.type) && pt(sk) === '5/5', `Sakashima: Kopie des Riesen mit eigenem Namen, legendär (${sk.n}, ${sk.type}, ${pt(sk)})`);
    const a = abil(sk, /Return Sakashima/); check(!!a, 'Sakashima: hat die Rückkehr-Fähigkeit');
    if(a){ w.__a = a; const st = ev('parseSteps(window.__a.text, window.__sk)').map(x => x.t); check(st.join() === 'bounceSelfEnd', `Sakashima: Fähigkeit automatisch (${st.join()})`);
      const pr2 = steps(sk, [{t:"bounceSelfEnd"}]); await pr2; check(S().delayed.some(x => x.action === 'bounce' && x.u === sk.u), 'Sakashima: Rückkehr in der Endphase vorgemerkt'); } }

  // Bilbo: Zauber von ausserhalb der Hand {1} billiger; beim Angriff aus dem Friedhof wirken, Spontanzauber danach ins Exil
  await reset(); { const bi = C('Bilbo, Thief in the Night', {pw:1, tg:3}); put(bi);
    w.__x = N('Rückzauber', 'Instant', 'Draw a card.', {mc:'{2}{U}', cmc:3}); w.__x._fromZone = 'gy'; w.__y = N('Handzauber', 'Instant', 'Draw a card.', {mc:'{2}{U}', cmc:3});
    check(ev('costMods(window.__x).less') === 1 && ev('costMods(window.__y).less') === 0, 'Bilbo: aus dem Friedhof −1, aus der Hand nicht');
    S().gy.push(N('Einsicht', 'Instant', 'Draw a card.', {mc:'', cmc:0})); const h0 = S().hand.length;
    const pr = run(bi, /cast an artifact, instant, or sorcery/); await wait(200); await clickCard('Einsicht'); await wait(500); await drain(); await pr; await wait(200);
    check(S().ex.some(c => c.n === 'Einsicht') && !S().gy.some(c => c.n === 'Einsicht') && S().hand.length === h0 + 1, `Bilbo: Einsicht aus dem Friedhof gewirkt, gezogen, danach im Exil (${S().hand.length - h0}, Exil ${S().ex.map(c => c.n).join()})`); }

  // Toxic im Kampf: Giftmarken für den getroffenen Spieler (Rotpriest, Vishgraz, Mite-Token)
  await reset(); { const rp = C('Venerated Rotpriest', {pw:1, tg:2}), vg = C('Vishgraz, the Doomhive', {pw:3, tg:3}); put(rp, vg); ev('BOT.poison = 0; BOT.bf = []; botChanged()');
    check(ev('toxicN')(rp) === 1 && ev('toxicN')(vg) === 1 && ev('toxicN')(N('Bär', 'Creature — Bear', '')) === 0, 'toxicN: Rotpriest 1, Vishgraz 1, Bär 0');
    w.__m = ev('newCard')({n:'Phyrexian Mite', type:'Token Artifact Creature — Phyrexian Mite', o:'', kw:['Toxic 1'], pw:1, tg:1, tok:true}); check(ev('toxicN(window.__m)') === 1, 'toxicN: Mite-Token mit Schlüsselwort');
    w.__rp = rp; w.__vg = vg; ev('resolveCombat([window.__rp, window.__vg], new Map(), false)'); await wait(100);
    check(ev('BOT.poison') === 2 && ev('BOT.life') === 16, `Toxic: KI hat 2 Giftmarken, 16 Leben (${ev('BOT.poison')}, ${ev('BOT.life')})`);
    w.__k = N('KI-Gift', 'Creature — Phyrexian', 'Toxic 2', {pw:2, tg:2}); ev('BOT.bf.push(window.__k); botChanged()'); S().poison = 0;
    ev('resolveCombat([window.__k], new Map(), true)'); await wait(100); check(S().poison === 2, `Toxic (KI greift an): ich habe 2 Giftmarken (${S().poison})`);
    S().poison = 0; ev('BOT.poison = 0'); }

  // KI blockt notfalls, wenn Giftmarken tödlich würden
  await reset(); { ev('BOT.poison = 9; BOT.bf = []; botChanged()'); w.__bb = N('KI-Wand', 'Creature — Wall', '', {pw:0, tg:1}); ev('BOT.bf.push(window.__bb); botChanged()');
    const rp = C('Venerated Rotpriest', {pw:1, tg:2}); put(rp); w.__rp = rp;
    const bl = ev('botChooseBlocks([window.__rp])'); check(bl.get(rp.u) && bl.get(rp.u).n === 'KI-Wand', 'KI mit 9 Giftmarken blockt den Rotpriest');
    ev('BOT.poison = 0'); const bl2 = ev('botChooseBlocks([window.__rp])'); check(!bl2.get(rp.u), 'KI ohne Giftmarken blockt nicht (Wand stirbt sonst)'); }

  // Zehn Giftmarken: die KI verliert
  await reset(); { ev('BOT.poison = 9; BOT.life = 20; BOT.bf = []; botChanged()'); const rp = C('Venerated Rotpriest', {pw:1, tg:2}); put(rp); w.__rp = rp;
    ev('resolveCombat([window.__rp], new Map(), false)'); await wait(100);
    check(ev('BOT.poison') === 10 && ev('BOT.life') <= 0 && !ev('botAlive().includes("bot")'), `KI mit 10 Giftmarken ist ausgeschieden (${ev('BOT.poison')}, ${ev('BOT.life')})`);
    ev('BOT.poison = 0; BOT.life = 20; botChanged()'); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
