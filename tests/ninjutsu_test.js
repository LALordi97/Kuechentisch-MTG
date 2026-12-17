// Nacht 05.12.2026: offene Karten aus früheren Prüfdateien – Text aus night20261206_cards.json (Scryfall)
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = Object.fromEntries([...JSON.parse(fs.readFileSync(require('path').join(__dirname, 'night20261206_cards.json'), 'utf8')), ...JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_decks.json'), 'utf8')).filter(c => /^(Ingenious Infiltrator|Fallen Shinobi|Scurry of Squirrels)$/.test(c[0]))].map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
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
  ["Thousand-Faced Shadow", "Leonardo, Big Brother"].forEach(isAuto);
  if(!T['Ingenious Infiltrator']) throw new Error('Ingenious Infiltrator fehlt in oracle_decks.json');
  const win = (atk, bl = new Map()) => { w.__atk = atk; w.__bl = bl; return ev('ninjutsuWindow(window.__atk, window.__bl, BOT_ID)'); };

  // Ninjutsu: ungeblockter Angreifer zurück auf die Hand, Ninja getappt und angreifend
  await reset(); { const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); be.tap = true; put(be); ev('S.attacking = [' + JSON.stringify(be.u) + ']');
    const nj = C('Ingenious Infiltrator', {pw:2, tg:3}); w.__nj = nj; ev('S.hand.push(window.__nj); S.pool = {...emptyPoolObj(), U:1, B:1, C:2}; commit()');
    const atk = [be]; const pr = win(atk); await wait(250); await click('Ninjutsu'); await wait(250); await clickCard('Bär'); await wait(250); await click('Bezahlen'); await wait(400); await click('Weiter'); await wait(200); await pr; await drain();
    check(S().hand.includes(be) && S().bf.includes(nj) && nj.tap && atk.includes(nj) && !atk.includes(be) && ev('S.attacking').includes(nj.u), `Ninjutsu: Bär auf der Hand, Ingenious Infiltrator greift an (${S().hand.includes(be)}, ${S().bf.includes(nj)}, ${atk.map(x => x.n)})`);
    const l0 = ev('BOT.life'); w.__a = atk; ev('resolveCombat(window.__a.filter(a => S.bf.includes(a)), new Map(), false)'); await wait(300); await drain();
    check(ev('BOT.life') === l0 - 2, `Ninjutsu: Ninja macht Kampfschaden (${ev('BOT.life') - l0})`); }
  // Geblockte Angreifer zählen nicht, ohne Ninja kein Fenster
  await reset(); { const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(be); const bl = opp('Wand', {pw:0, tg:4}); w.__be = be; w.__bl0 = bl;
    const nj = C('Ingenious Infiltrator', {pw:2, tg:3}); w.__nj = nj; ev('S.hand.push(window.__nj); commit()');
    check(ev('ninjaCands([window.__be], new Map([[window.__be.u, window.__bl0]]))') === false, 'Ninjutsu: nur ungeblockte Angreifer');
    ev('S.hand = []; commit()'); check(ev('ninjaCands([window.__be], new Map())') === false, 'Ninjutsu: ohne Ninja auf der Hand kein Fenster'); }
  // Thousand-Faced Shadow: Ninjutsu, Token-Kopie eines anderen Angreifers greift mit an
  await reset(); { const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}), ri = N('Riese', 'Creature — Giant', '', {pw:5, tg:5}); be.tap = true; ri.tap = true; put(be, ri); ev('S.attacking = [' + JSON.stringify(be.u) + ',' + JSON.stringify(ri.u) + ']');
    const sh = C('Thousand-Faced Shadow', {pw:1, tg:1}); w.__sh = sh; ev('S.hand.push(window.__sh); S.pool = {...emptyPoolObj(), U:2, C:2}; commit()');
    const atk = [be, ri]; const pr = win(atk); await wait(250); await click('Ninjutsu'); await wait(250); await clickCard('Bär'); await wait(250); await click('Bezahlen'); await wait(500); await clickCard('Riese'); await wait(400); await click('Weiter'); await wait(200); await pr; await drain();
    const tk = S().bf.filter(x => x.n === 'Riese' && x !== ri);
    check(S().bf.includes(sh) && tk.length === 1 && tk[0].tap && atk.includes(tk[0]) && atk.length === 3, `Thousand-Faced Shadow: Token-Kopie vom Riesen greift mit an (${tk.length}, ${atk.map(x => x.n)})`); }
  // Sneak (Leonardo): für {W} wirken, getappt und angreifend
  await reset(); { const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); be.tap = true; put(be); ev('S.attacking = [' + JSON.stringify(be.u) + ']');
    const le = C('Leonardo, Big Brother', {pw:2, tg:3}); w.__le = le; ev('S.hand.push(window.__le); S.pool = {...emptyPoolObj(), W:1}; commit()');
    const atk = [be]; const pr = win(atk); await wait(250); await click('Sneak'); await wait(250); await clickCard('Bär'); await wait(400); await click('Bezahlen'); await wait(500); await drain(); await wait(200); await click('Weiter'); await wait(200); await pr; await drain();
    check(S().bf.includes(le) && le.tap && atk.includes(le) && S().hand.includes(be), `Sneak: Leonardo greift an, Bär auf der Hand (${S().bf.includes(le)}, ${le.tap}, ${atk.map(x => x.n)})`); }

  // KI-Ninjutsu: schwacher ungeblockter Angreifer zurück, Ninja greift an; geblockt → nichts
  await reset(); { for(let i = 0; i < 2; i++) ev('BOT.bf.push(newCard({n:"Island", type:"Basic Land — Island", o:""}), newCard({n:"Swamp", type:"Basic Land — Swamp", o:""}))'); const wi = opp('Wicht', {pw:1, tg:1}); wi.tap = true;
    w.__nj = ev('newCard')({...T['Ingenious Infiltrator'], pw:2, tg:3, img:null}); ev('BOT.hand.push(window.__nj); botChanged()'); w.__atk = [wi];
    ev('withBot("bot", () => botNinjutsu(window.__atk, new Map()))'); const atk = w.__atk;
    check(atk.length === 1 && atk[0].n === 'Ingenious Infiltrator' && ev('BOT.hand').some(x => x.n === 'Wicht') && ev('BOT.bf').some(x => x.n === 'Ingenious Infiltrator' && x.tap), `KI-Ninjutsu: Wicht zurück, Infiltrator greift an (${atk.map(x => x.n)})`); }
  await reset(); { for(let i = 0; i < 4; i++) ev('BOT.bf.push(newCard({n:"Island", type:"Basic Land — Island", o:""}))'); const wi = opp('Wicht', {pw:1, tg:1}); wi.tap = true; const bl = N('Wand', 'Creature — Wall', '', {pw:0, tg:4}); put(bl);
    w.__nj = ev('newCard')({...T['Ingenious Infiltrator'], pw:2, tg:3, img:null}); ev('BOT.hand.push(window.__nj); botChanged()'); w.__atk = [wi]; w.__wi = wi; w.__bl = bl;
    ev('withBot("bot", () => botNinjutsu(window.__atk, new Map([[window.__wi.u, window.__bl]])))'); check(w.__atk[0].n === 'Wicht', 'KI-Ninjutsu: geblockter Angreifer bleibt'); }

  // Myriad (Scurry of Squirrels: «Myriad, myriad»): mit zwei KI-Gegnern je zwei Token-Kopien gegen die andere KI
  await reset(); { ev('startBot("Zwei", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})), "bot2"); useBot("bot"); injectBot(); botChanged(); commit()'); await wait(100);
    const tg = ev('attackTargets()'); const sq = C('Scurry of Squirrels', {pw:1, tg:1}); put(sq); w.__sq = sq; w.__ch = new w.Map([[sq.u, tg[0]]]); w.__atk = [sq];
    await ev('myriad(window.__atk, window.__ch)'); await wait(200); await drain();
    const tks = w.__atk.filter(x => x !== sq); const other = tg.find(x => x !== tg[0]);
    check(tg.length === 2 && tks.length === 2 && tks.every(t => t.tap && w.__ch.get(t.u) === other), `Myriad: 2 Token greifen die andere KI an (${tg.join(',')}; ${tks.length})`);
    check(ev('S.delayed').filter(x => x.action === 'exile' && /Myriad/.test(x.src)).length === 2, 'Myriad: Token werden am Zugende verbannt'); }

  // Fern-Kampf: combatInfo schickt wirksame Stärke (Pump, Aura) und verliehene Schlüsselwörter
  await reset(); { const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); be.c = 1; be.pump = {p:2, t:0}; const au = N('Flügel', 'Enchantment — Aura', 'Enchant creature\nEnchanted creature gets +1/+1 and has flying.'); au.eq = be.u; put(be, au);
    w.__be = be; const ci = ev('combatInfo(window.__be)'); w.__ci = ev('cleanInfo')({...ci, u:'fremd1'});
    check(ci.pw === 5 && ci.tg === 3 && ci.c === 1 && ci.kw.includes('Flying'), `combatInfo: 5/3 ohne Marken + 1 Marke, Fliegen (${ci.pw}/${ci.tg}, c ${ci.c}, ${ci.kw.join(',')})`);
    check(ev('power(window.__ci)') === 6 && ev('tough(window.__ci)') === 4, `Empfänger rechnet 6/4 wie beim Besitzer (${ev('power(window.__ci)')}/${ev('tough(window.__ci)')})`); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
