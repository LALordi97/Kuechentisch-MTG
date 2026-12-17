// Lücke Infect am eigenen Tisch (Nacht 04.12.2026): Kampfschaden an Spieler als Giftmarken, an Kreaturen als -1/-1-Marken
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'night20261204_cards.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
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
  const BID = ev('BOT_ID');
  const inf = (n, pw, tg, x = {}) => N(n, 'Creature — Phyrexian', 'Infect', {pw, tg, kw:['Infect'], ...x});

  // 1: ungeblockter Infect-Angreifer → Giftmarken statt Leben
  await reset(); { const a = inf('Gifttier', 3, 3); put(a); w.__a = a; ev('BOT.poison = 0; BOT.bf = []; botChanged()');
    ev('resolveCombat([window.__a], new Map(), false)'); await wait(100);
    check(ev('BOT.poison') === 3 && ev('BOT.life') === 20, `Infect: KI 3 Giftmarken, 20 Leben (${ev('BOT.poison')}, ${ev('BOT.life')})`); }
  // 2: geblockt → Blocker bekommt -1/-1-Marken, stirbt bei genug
  await reset(); { const a = inf('Gifttier', 2, 4); put(a); w.__a = a; w.__b = N('KI-Wand', 'Creature — Wall', '', {pw:0, tg:4}); ev('BOT.bf = [window.__b]; botChanged()');
    ev('resolveCombat([window.__a], new Map([[window.__a.u, window.__b]]), false)'); await wait(100);
    const b = ev('BOT.bf').find(c => c.n === 'KI-Wand'); check(!!b && ev('tough')(b) === 2 && b.c === -2, `Infect: KI-Wand 0/4 → 0/2 mit zwei -1/-1-Marken (${b && ev('tough')(b)}, ${b && b.c})`);
    ev('resolveCombat([window.__a], new Map([[window.__a.u, window.__b]]), false)'); await wait(100);
    check(!ev('BOT.bf').some(c => c.n === 'KI-Wand'), 'Infect: zweiter Kampf, KI-Wand stirbt'); }
  // 3: KI greift mit Infect an → ich bekomme Gift, kein Lebensverlust; mein Blocker behält -1/-1-Marken
  await reset(); { w.__k = inf('KI-Gift', 2, 2); ev('BOT.bf = [window.__k]; botChanged()'); S().poison = 0;
    ev('resolveCombat([window.__k], new Map(), true)'); await wait(100); check(S().poison === 2 && S().life === 20, `Infect (KI greift an): 2 Gift, 20 Leben (${S().poison}, ${S().life})`);
    const be = N('Bär', 'Creature — Bear', '', {pw:1, tg:3}); put(be); w.__be = be; ev('resolveCombat([window.__k], new Map([[window.__k.u, window.__be]]), true)'); await wait(100);
    check(S().bf.includes(be) && be.c === -2 && ev('tough')(be) === 1, `Infect: mein Bär 1/3 → 1/1 (${be.c})`); S().poison = 0; }
  // 4: Trampel mit Infect: Überschuss als Gift
  await reset(); { const a = inf('Giftwalze', 5, 5, {kw:['Infect', 'Trample'], o:'Infect\nTrample'}); put(a); w.__a = a; w.__b = N('KI-Bär', 'Creature — Bear', '', {pw:2, tg:2}); ev('BOT.poison = 0; BOT.bf = [window.__b]; botChanged()');
    ev('resolveCombat([window.__a], new Map([[window.__a.u, window.__b]]), false)'); await wait(100);
    check(ev('BOT.poison') === 3 && ev('BOT.life') === 20 && !ev('BOT.bf').some(c => c.n === 'KI-Bär'), `Infect+Trampel: 3 Gift, KI-Bär tot (${ev('BOT.poison')})`); ev('BOT.poison = 0'); }
  // 5: KI blockt Infect, wenn Gift tödlich würde – nicht aber wegen Leben
  await reset(); { ev('BOT.poison = 8; BOT.life = 2; BOT.bf = []; botChanged()'); w.__bb = N('KI-Wand', 'Creature — Wall', '', {pw:0, tg:1}); ev('BOT.bf.push(window.__bb); botChanged()');
    const a = inf('Gifttier', 2, 2); put(a); w.__a = a;
    const bl = ev('botChooseBlocks([window.__a])'); check(bl.get(a.u) && bl.get(a.u).n === 'KI-Wand', 'KI mit 8 Gift blockt den Infect-Angreifer');
    ev('BOT.poison = 0'); const bl2 = ev('botChooseBlocks([window.__a])'); check(!bl2.get(a.u), 'KI mit 2 Leben, ohne Gift: Infect ist nicht tödlich, kein Notblock'); ev('BOT.life = 20'); }
  // 6: KI gegen KI mit Infect
  await reset(); { ev('BOT.poison = 0; BOT.bf = []; botChanged()'); ev('startBot("Zwei", "Zwei", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})), "bot2")');
    const ids = ev('botIds()'); if(ids.length > 1){ const b2 = ids.find(i => i !== BID); w.__k = inf('KI-Gift', 3, 3); ev('BOT.bf.push(window.__k); botChanged()');
      ev(`botVsBot([window.__k], new Map(), "${b2}")`); await wait(100); check(ev(`botOf("${b2}").poison`) === 3 && ev(`botOf("${b2}").life`) === 20, `KI gegen KI: Infect gibt 3 Gift (${ev(`botOf("${b2}").poison`)})`); }
    else check(true, 'KI gegen KI: zweite KI nicht verfügbar (übersprungen)'); }

  // 7: alphaLethal zählt Infect als Gift
  await reset(); { w.__k = inf('KI-Gift', 4, 4); w.__n = N('KI-Bär', 'Creature — Bear', '', {pw:4, tg:4});
    check(!ev('alphaLethal([window.__k], [], 4, 0)') && ev('alphaLethal([window.__n], [], 4, 0)'), 'alphaLethal: 4 Infect gegen 4 Leben nicht tödlich, 4 normal schon');
    check(ev('alphaLethal([window.__k], [], 20, 6)') && !ev('alphaLethal([window.__k], [], 20, 5)'), 'alphaLethal: 4 Infect bei 6 Gift tödlich, bei 5 nicht'); }

  // 8: Fern-Kampf (17.12.2026): Nachricht cres trägt Gift und -1/-1-Marken
  await reset(); { const be = N('Bär', 'Creature — Bear', '', {pw:1, tg:3}); put(be); S().poison = 0; w.__m = {t:'cres', from:'x', by:'Mia', dmg:0, cmdDmg:0, hn:1, dead:[], poison:3, ctr:[{u:be.u, n:2}]};
    ev('receiveCombatResult(window.__m)'); await wait(100); check(S().poison === 3 && S().life === 20 && be.c === -2, `Fern-Kampf (ich): 3 Gift, Bär mit zwei -1/-1-Marken (${S().poison}, ${be.c})`); S().poison = 0; }
  await reset(); { w.__b = N('KI-Bär', 'Creature — Bear', '', {pw:2, tg:3}); ev('BOT.poison = 0; BOT.bf = [window.__b]; botChanged()'); w.__m = {t:'cres', from:'x', dmg:1, dead:[], poison:4, ctr:[{u:w.__b.u, n:1}]};
    ev('botReceiveCombat(window.__m)'); await wait(100); check(ev('BOT.poison') === 4 && ev('BOT.life') === 19 && w.__b.c === -1, `Fern-Kampf (KI): 4 Gift, 1 Schaden, eine Marke (${ev('BOT.poison')})`); ev('BOT.poison = 0'); }
  await reset(); { const a = inf('Gifttier', 2, 2), g = inf('Frei', 3, 3); put(a); put(g); w.__a = a; w.__g = g; w.__r = N('Fern-Blocker', 'Creature — Wall', '', {pw:1, tg:5}); ev('window.__sent = []; window.__st0 = sendTo; sendTo = (id, m) => { window.__sent.push(m); }');
    ev('finishBlocks({cid:1}, {target:"x", attackers:[]}, [window.__a, window.__g], new Map([[window.__a.u, window.__r]]))'); await wait(100); const m = (w.__sent || []).find(x => x.t === 'cres'); ev('sendTo = window.__st0');
    check(m && m.dmg === 0 && m.poison === 3 && m.ctr.length === 1 && m.ctr[0].n === 2, `Fern-Kampf: ich schicke 3 Gift und 2 Marken (${JSON.stringify(m && [m.dmg, m.poison, m.ctr])})`); }
  // 9: 0 Widerstandskraft tötet auch Unzerstörbare
  await reset(); { const a = inf('Gifttier', 3, 3); put(a); w.__a = a; w.__b = N('KI-Fels', 'Creature — Wall', 'Indestructible', {pw:0, tg:2, kw:['Indestructible']}); ev('BOT.bf = [window.__b]; botChanged(); resolveCombat([window.__a], new Map([[window.__a.u, window.__b]]), false)'); await wait(100); check(!ev('BOT.bf').some(c => c.n === 'KI-Fels'), 'Infect: unzerstörbarer Blocker stirbt bei Widerstandskraft 0'); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
