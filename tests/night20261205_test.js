// Nacht 05.12.2026: offene Karten aus früheren Prüfdateien – Text aus night20261205_cards.json (Scryfall)
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'night20261205_cards.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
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

  const AUTO = ["Moment's Peace", "Spore Frog", "Galadhrim Ambush", "Prismatic Strands", "Sunspine Lynx", "Archfiend of Despair", "Spirit Link", "Armadillo Cloak"];
  for(const n of AUTO){ w.__c = T[n]; const st = ev('cardCheck(window.__c).status'); check(st === 'auto', `${n}: automatisch (${st})`); }
  const BID = ev('BOT_ID');
  const ss = async (src, text, ctx = {}) => { w.__src = src; w.__t = text; w.__ctx = ctx; const pr = ev('runSteps(parseSteps(window.__t, window.__src), window.__src, window.__ctx)'); await wait(150); return pr; };
  const botAtk = (blocks = {}) => { ev('OPP_ATK = {key:turnKey(), cards:BOT.bf.filter(c => isCreature(c))}'); ev('window.__bl = new Map()'); for(const [a, b] of Object.entries(blocks)){ w.__a = a; w.__b = b; ev('window.__bl.set(window.__a, window.__b)'); } return ev('resolveCombat(OPP_ATK.cards, window.__bl, true)'); };

  // Moment's Peace: KI greift an, kein Kampfschaden an mich, Blocker und Angreifer überleben
  await reset(); { const a1 = opp('KI-Riese', {pw:5, tg:5, atk:true}), a2 = opp('KI-Bär', {pw:3, tg:3, atk:true}); const bl = N('Wand', 'Creature — Wall', '', {pw:2, tg:2}); put(bl);
    await spell("Moment's Peace"); const l0 = S().life; botAtk({[a2.u]:bl}); await wait(50);
    check(S().life === l0 && S().bf.includes(bl) && ev('BOT.bf').includes(a2), `Moment's Peace: kein Schaden, niemand stirbt (Leben ${S().life - l0}, Wand ${S().bf.includes(bl)})`);
    ev('TURN.n = 21; commit()'); const l1 = S().life; botAtk(); check(S().life === l1 - 8, `Moment's Peace: im nächsten Zug wieder Schaden (${S().life - l1})`); }
  // Spore Frog: Opfern → Kampfschaden verhindert
  await reset(); { const sf = C('Spore Frog', {pw:1, tg:1}); put(sf); opp('KI-Riese', {pw:4, tg:4, atk:true}); await run(sf, /Prevent all combat damage/); await drain();
    const l0 = S().life; botAtk(); check(S().life === l0, `Spore Frog: kein Kampfschaden (${S().life - l0})`); }
  // Galadhrim Ambush: X Elf-Token (X = Angreifer), nur Nicht-Elfen verhindert
  await reset(); { opp('KI-Bär', {pw:3, tg:3, atk:true}); opp('KI-Elf', {pw:2, tg:2, atk:true, type:'Creature — Elf Warrior'}); ev('S.attacking = []; OPP_ATK = {key:turnKey(), cards:BOT.bf.slice()}');
    await spell('Galadhrim Ambush'); await drain(); const toks = S().bf.filter(c => /Elf Warrior/.test(c.type || ''));
    const l0 = S().life; botAtk(); check(S().life === l0 - 2, `Galadhrim Ambush: nur der Elf trifft (${S().life - l0}; ${toks.length} Elfen-Token)`); }
  // Prismatic Strands: Farbe Rot → rote Angreifer und roter KI-Brand verhindert, grüne nicht
  await reset(); { opp('Roter', {pw:3, tg:3, atk:true, mc:'{1}{R}'}); opp('Grüner', {pw:2, tg:2, atk:true, mc:'{1}{G}'});
    const pr = spell('Prismatic Strands'); await wait(200); const b = [...d.querySelectorAll('#modalBox button')].find(x => x.textContent.includes('Rot')); if(b) b.click(); await wait(100); await pr; await drain();
    const l0 = S().life; botAtk(); check(S().life === l0 - 2, `Prismatic Strands: nur der grüne Angreifer trifft (${S().life - l0})`);
    ev('BOT.gy.push(newCard({n:"Lightning Bolt", type:"Instant", o:"Lightning Bolt deals 3 damage to any target.", mc:"{R}"}))'); const v = ev('oppDmgToMe(3, "Lightning Bolt")'); check(v === 0, `Prismatic Strands: roter KI-Brand verhindert (${v})`); }
  // Fog im eigenen Angriff (KI-Blocker sterben nicht, KI bekommt keinen Schaden)
  await reset(); { const me1 = N('Mein Riese', 'Creature — Giant', '', {pw:5, tg:5}); put(me1); await spell("Moment's Peace"); w.__m = me1; const r = ev('computeCombat([window.__m], new Map())'); check(r.dmg === 0, `Moment's Peace: auch mein Angriff macht keinen Schaden (${r.dmg})`); }

  // Sunspine Lynx: Schaden je Nichtstandardland, niemand erhält Leben, Schaden nicht verhinderbar
  await reset(); { const ly = C('Sunspine Lynx', {pw:5, tg:4}); put(N('Dual 1', 'Land', ''), N('Dual 2', 'Land', ''), N('Forest', 'Basic Land — Forest', '')); ev('BOT.bf.push(newCard({n:"Wasteland", type:"Land", o:""})); botChanged(); commit()');
    const l0 = S().life, b0 = ev('BOT.life'); put(ly); await run(ly, /each player equal to the number of nonbasic/); await drain(); await wait(100);
    check(S().life === l0 - 2 && ev('BOT.life') === b0 - 1, `Sunspine Lynx: ich −2, KI −1 (${S().life - l0}, ${ev('BOT.life') - b0})`);
    const l1 = S().life; ev('S.life += 4; commit()'); await wait(100); check(S().life === l1, `Sunspine Lynx: ich erhalte kein Leben (${S().life - l1})`);
    const b1 = ev('BOT.life'); ev('BOT.life += 3; botChanged(); commit()'); await wait(100); check(ev('BOT.life') === b1, `Sunspine Lynx: KI erhält kein Leben (${ev('BOT.life') - b1})`);
    await spell("Moment's Peace"); opp('KI-Bär', {pw:3, tg:3}); const l2 = S().life; botAtk(); await wait(50); check(S().life === l2 - 3, `Sunspine Lynx: Moment's Peace verhindert nichts (${S().life - l2})`);
    S().bf.splice(S().bf.indexOf(ly), 1); ev('commit()'); await wait(50); const l3 = S().life; ev('S.life += 2; commit()'); await wait(100); check(S().life === l3 + 2, 'Sunspine Lynx weg: Leben wieder möglich'); }
  // Archfiend of Despair: nur Gegner erhalten kein Leben
  await reset(); { const af = C('Archfiend of Despair', {pw:6, tg:6}); put(af); ev('commit()'); await wait(50);
    const b0 = ev('BOT.life'); ev('BOT.life += 3; botChanged(); commit()'); await wait(100); check(ev('BOT.life') === b0, `Archfiend of Despair: KI erhält kein Leben (${ev('BOT.life') - b0})`);
    const l0 = S().life; ev('S.life += 2; commit()'); await wait(100); check(S().life === l0 + 2, `Archfiend of Despair: ich schon (${S().life - l0})`); }

  // Spirit Link: meine verzauberte Kreatur greift an → ich erhalte so viel Leben; auf einer KI-Kreatur, die mich angreift, ebenso
  await reset(); { const be = N('Bär', 'Creature — Bear', '', {pw:3, tg:3}); const sl = C('Spirit Link'); sl.eq = be.u; put(be, sl); const l0 = S().life, b0 = ev('BOT.life');
    w.__a = be; ev('resolveCombat([window.__a], new Map(), false)'); await wait(50); check(S().life === l0 + 3 && ev('BOT.life') === b0 - 3, `Spirit Link: KI −3, ich +3 (${S().life - l0}, ${ev('BOT.life') - b0})`);
    const o = opp('KI-Riese', {pw:4, tg:4}); const sl2 = C('Spirit Link'); sl2.eq = o.u; put(sl2); const bl = N('Wand', 'Creature — Wall', '', {pw:0, tg:5}); put(bl);
    const l1 = S().life; ev('OPP_ATK = {key:turnKey(), cards:BOT.bf.slice()}'); w.__bl = bl; w.__o = o; ev('resolveCombat([window.__o], new Map([[window.__o.u, window.__bl]]), true)'); await wait(50);
    check(S().life === l1 + 4, `Spirit Link auf KI-Kreatur: geblockt, 4 Schaden an die Wand → ich +4 (${S().life - l1})`); }
  // Armadillo Cloak: +2/+2, Trampelschaden zählt ganz
  await reset(); { const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); const ac = C('Armadillo Cloak'); ac.eq = be.u; put(be, ac); const o = opp('KI-Wicht', {pw:1, tg:1}); const l0 = S().life;
    check(ev('power')(be) === 4 && ev('kwHas')(be, 'trample'), `Armadillo Cloak: 4/4 mit Trampelschaden (${pt(be)})`);
    w.__a = be; w.__o = o; ev('resolveCombat([window.__a], new Map([[window.__a.u, window.__o]]), false)'); await wait(50); check(S().life === l0 + 4, `Armadillo Cloak: 4 Schaden (1 an Blocker, 3 trampeln) → +4 Leben (${S().life - l0})`); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
