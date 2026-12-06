// Nacht 05.12.2026: offene Karten aus früheren Prüfdateien – Text aus night20261206_cards.json (Scryfall)
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'night20261206_cards.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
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

  // ---- Paket 1 ----
  ["Bloodchief Ascension", "Archaeomancer's Map", "Simic Ascendancy", "Astral Cornucopia", "Sting, the Glinting Dagger", "Molten Psyche", "Vorinclex, Monstrous Raider", "Danny Pink"].forEach(isAuto);

  // Bloodchief Ascension: Marke nur, wenn ein Gegner 2+ Leben verloren hat; ab 3 Marken verliert der Gegner 2 und ich erhalte 2
  await reset(); { const ba = C('Bloodchief Ascension'); put(ba);
    const ab = abil(ba, /end step/); w.__ba = ba; w.__ab = ab; await ev('runTrigger(window.__ba, window.__ab, {kind:"phase"})'); await wait(100); await drain();
    check(!(ba.c > 0), `Bloodchief Ascension: ohne Lebensverlust keine Marke (${ba.c || 0})`);
    ev('BOT.life -= 3; botChanged(); commit()'); await wait(100);
    const pr = ev('runTrigger(window.__ba, window.__ab, {kind:"phase"})'); await wait(200); await click('Ja'); await pr; await drain();
    check(ba.c === 1, `Bloodchief Ascension: nach 3 Lebensverlust eine Marke (${ba.c})`);
    const b0 = ev('BOT.life'), l0 = S().life;
    ev('BOT.gy.push(newCard({n:"Opfer", type:"Instant", o:""})); botChanged(); commit()'); await wait(300); await drain();
    check(ev('BOT.life') === b0, `Bloodchief Ascension: mit 1 Marke nichts (${ev('BOT.life') - b0})`);
    ba.c = 3; ev('commit()');
    ev('BOT.gy.push(newCard({n:"Opfer 2", type:"Instant", o:""})); botChanged(); commit()'); await wait(300); await click('Ja'); await wait(200); await drain();
    check(ev('BOT.life') === b0 - 2 && S().life === l0 + 2, `Bloodchief Ascension: Karte in KI-Friedhof → KI −2, ich +2 (${ev('BOT.life') - b0}, ${S().life - l0})`); }

  // Archaeomancer's Map: Land der KI, KI hat mehr Länder → Land aus der Hand
  await reset(); { const am = C("Archaeomancer's Map"); put(am); w.__am = am; w.__ab = abil(am, /land an opponent controls enters/);
    w.__l = N('Forest', 'Basic Land — Forest', ''); ev('S.hand.push(window.__l); commit()');
    ev('BOT.bf.push(newCard({n:"Island", type:"Basic Land — Island", o:""})); botChanged()');
    w.__iff = ev('interveningIf(window.__ab.text, window.__am, {pid:BOT_ID})'); check(w.__iff.ok === true, `Archaeomancer's Map: KI 1 Land, ich 0 → Bedingung erfüllt (${w.__iff.ok})`);
    put(N('Plains', 'Basic Land — Plains', '')); put(N('Plains', 'Basic Land — Plains', ''));
    check(ev('interveningIf(window.__ab.text, window.__am, {pid:BOT_ID}).ok') === false, "Archaeomancer's Map: ich habe mehr Länder → nicht erfüllt"); }

  // Simic Ascendancy: +1/+1-Marken auf meine Kreatur → so viele Wachstumsmarken; 20 Marken → Sieg-Bedingung
  await reset(); { const sa = C('Simic Ascendancy'); const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(sa, be);
    be.c = ev('plusCtrN')(be, 3); ev('commit()'); w.__be = be; ev('abilEvent({kind:"countersOn", c:window.__be})'); await wait(300); await drain();
    check(be.c === 3 && sa.c === 3, `Simic Ascendancy: 3 Marken auf den Bären → 3 Wachstumsmarken (${be.c}, ${sa.c})`);
    w.__sa = sa; w.__ab = abil(sa, /twenty or more growth/);
    check(ev('interveningIf(window.__ab.text, window.__sa).ok') === false, 'Simic Ascendancy: 3 Marken – noch kein Sieg');
    sa.c = 20; check(ev('interveningIf(window.__ab.text, window.__sa).ok') === true, 'Simic Ascendancy: 20 Marken – Bedingung erfüllt'); }

  // Astral Cornucopia: eine Farbe wählen, je Ladungsmarke ein Mana
  await reset(); { const ac = C('Astral Cornucopia'); ac.c = 3; put(ac); w.__ac = ac; const ch = ev('manaChoicesD(window.__ac)');
    check(ch.length === 5 && ch.every(x => x.add.length === 3) && ch.some(x => x.add.every(k => k === 'G')), `Astral Cornucopia: 5 Farben je 3 Mana (${ch.map(x => x.add.join('')).join(' ')})`);
    ac.c = 0; check(ev('manaChoicesD(window.__ac)').length === 0, 'Astral Cornucopia: ohne Marken kein Mana'); }

  // Sting: zu Beginn des Kampfes enttappen; Erstschlag gegen Goblin
  await reset(); { const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); be.tap = true; const st = C('Sting, the Glinting Dagger'); st.eq = be.u; put(be, st);
    await run(st, /untap equipped creature/); await drain(); check(!be.tap, 'Sting: ausgerüstete Kreatur enttappt');
    const gob = opp('Goblin', {pw:3, tg:2, type:'Creature — Goblin'}); w.__a = be; w.__b = gob;
    const r = ev('computeCombat([window.__a], new Map([[window.__a.u, window.__b]]))');
    check(r.deadB.includes(gob) && !r.deadA.includes(be), `Sting: Erstschlag gegen Goblin – Bär (3/3) überlebt, Goblin stirbt (${pt(be)})`);
    const orc2 = opp('Bär2', {pw:3, tg:2}); w.__b = orc2; const r2 = ev('computeCombat([window.__a], new Map([[window.__a.u, window.__b]]))');
    check(r2.deadA.includes(be), 'Sting: gegen Nicht-Goblin kein Erstschlag (beide sterben)'); }

  // Molten Psyche: Hand mischen und gleich viele ziehen; Metalcraft: Schaden je gezogene Karte
  await reset(); { ev('S.hand = Array(3).fill(0).map(() => newCard({n:"Altkarte", type:"Instant", o:""})); BOT.hand = Array(4).fill(0).map(() => newCard({n:"KI-Karte", type:"Instant", o:""})); botChanged(); commit()'); await wait(100);
    put(N('Art 1', 'Artifact', ''), N('Art 2', 'Artifact', ''), N('Art 3', 'Artifact', '')); const b0 = ev('BOT.life');
    await spell('Molten Psyche'); await wait(300); await drain();
    check(S().hand.length === 3 && ev('BOT.hand.length') === 4, `Molten Psyche: beide ziehen gleich viele (${S().hand.length}, ${ev('BOT.hand.length')})`);
    check(ev('BOT.life') <= b0 - 4, `Molten Psyche: Metalcraft – KI erhält mindestens 4 Schaden (${ev('BOT.life') - b0})`); }

  // Vorinclex: doppelte Marken bei mir, Planeswalker-Loyalität doppelt; KI nur halb
  await reset(); { const vx = C('Vorinclex, Monstrous Raider', {pw:6, tg:6}); const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(vx, be);
    check(ev('plusCtrN')(be, 2) === 4, 'Vorinclex: 2 +1/+1-Marken → 4');
    const pw = N('Testwalker', 'Legendary Planeswalker — Test', '+1: Draw a card.', {loy:3}); put(pw); w.__pw = pw; await ev('pwEnter(window.__pw)'); check(pw.c === 6, `Vorinclex: Startloyalität 3 → 6 (${pw.c})`);
    check(ev('oppCtrHalf')(3) === 1, 'Vorinclex: KI legt 3 → 1 Marke'); }

  // Danny Pink: erstmals Marken auf meine Kreatur in diesem Zug → ziehen, nur einmal
  await reset(); { const dp = C('Danny Pink', {pw:3, tg:3}); const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(dp, be); const h0 = S().hand.length;
    be.c = ev('plusCtrN')(be, 1); w.__be = be; ev('abilEvent({kind:"countersOn", c:window.__be})'); await wait(200); be.c += ev('plusCtrN')(be, 1); ev('abilEvent({kind:"countersOn", c:window.__be})'); await wait(200); await drain();
    check(S().hand.length === h0 + 1, `Danny Pink: nur einmal pro Zug gezogen (${S().hand.length - h0})`); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
