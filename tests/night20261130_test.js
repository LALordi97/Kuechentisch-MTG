// Nacht 30.11.2026: Karten aus den Top-Decks – Text aus night20261130_cards.json (Scryfall)
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'night20261130_cards.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
const C = (n, x = {}) => { if(!T[n]) throw new Error('Karte fehlt: ' + n); return ev('newCard')({...T[n], img:null, ...x}); };
const N = (n, type, o = '', x = {}) => ev('newCard')({n, type, o, img:null, ...x});
const open = () => !$('#modal').hidden;
const click = async t => { const b = [...d.querySelectorAll('#modalBox button')].find(b => b.textContent.trim().startsWith(t)); if(b){ b.click(); await wait(40); } return !!b; };
const clickCard = async t => { const el = [...d.querySelectorAll('#modalBox .card')].find(e => e.textContent.includes(t)); if(el){ el.click(); await wait(40); } return !!el; };
const cardsShown = () => [...d.querySelectorAll('#modalBox .card')].map(e => e.textContent);
const AUTO = ["Shamanic Revelation", "Silver-Fur Master", "Sephara, Sky's Blade", "Silhana Ledgewalker", "Serra the Benevolent", "Silumgar, the Drifting Death", "Screeching Scorchbeast", "Sleep of the Dead", "Sphinx of False Conclusions", "Sozin's Comet", "Soulstone Sanctuary", "Shared Animosity", "Selfless Safewright", "Second Harvest", "Scute Swarm", "Sheoldred, Whispering One", "Solphim, Mayhem Dominus", "Shadow of Mortality", "Sigarda's Aid", "Soul of Windgrace", "Selvala, Explorer Returned", "Scouring Swarm", "Spider-Man, Web-Slinger", "Spider-Sense", "Scion of the Ur-Dragon", "Sephiroth, Fallen Hero"];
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
  const spell = async (n, x = {}) => { w.__sp = C(n, x); const pr = ev('abilSpellResolve')(w.__sp); await wait(200); return pr; };

  for(const n of AUTO){ w.__c = T[n]; const st = ev('cardCheck(window.__c).status'); check(st === 'auto', `${n}: automatisch (${st})`); }
  const steps = async (src, st, ctx = {}) => { w.__src = src; w.__st = st; w.__ctx = ctx; const pr = ev('runSteps(window.__st, window.__src, window.__ctx)'); await wait(150); return pr; };

  // Shamanic Revelation: Karten pro Kreatur, 4 Leben pro Kreatur mit Stärke 4+
  await reset(); { const sr = C('Shamanic Revelation'); put(N('Gross', 'Creature — Giant', '', {pw:5, tg:5}), N('Bär', 'Creature — Bear', '', {pw:2, tg:2}));
    await spell('Shamanic Revelation'); await drain(); check(S().life === 24, `Shamanic Revelation: +4 Leben für eine Kreatur mit Stärke 4+ (${S().life})`); }
  // Silver-Fur Master: andere Ninjas und Schurken +1/+1
  await reset(); { const sf = C('Silver-Fur Master', {pw:2, tg:2}), n = N('Ninja', 'Creature — Human Ninja', '', {pw:1, tg:1}), r = N('Schurke', 'Creature — Elf Rogue', '', {pw:1, tg:1}), b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(sf, n, r, b);
    check(pt(n) === '2/2' && pt(r) === '2/2' && pt(b) === '2/2' && pt(sf) === '2/2', `Silver-Fur Master: Ninja und Schurke 2/2, Bär und er selbst unverändert (${pt(n)}, ${pt(r)}, ${pt(b)}, ${pt(sf)})`); }
  // Sephara: andere Flieger unzerstörbar
  await reset(); { const sp = C("Sephara, Sky's Blade", {pw:7, tg:7, kw:['Flying', 'Lifelink']}), f = N('Vogel', 'Creature — Bird', 'Flying', {pw:1, tg:1, kw:['Flying']}), b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(sp, f, b);
    check(kw(f, 'indestructible') && !kw(b, 'indestructible') && !kw(sp, 'indestructible'), 'Sephara: Vogel unzerstörbar, Bär und Sephara nicht'); }
  // Silhana: nur Flieger blocken
  await reset(); { const sl = C('Silhana Ledgewalker', {pw:1, tg:1}); put(sl); const o = opp('Boden', {pw:2, tg:2}), f = opp('Flieger', {pw:1, tg:1, kw:['Flying']});
    check(!ev('canBlock')(o, sl) && ev('canBlock')(f, sl), 'Silhana Ledgewalker: nur Flieger blocken'); }
  // Serra +2: Flieger +1/+1
  await reset(); { const se = C('Serra the Benevolent'), f = N('Vogel', 'Creature — Bird', 'Flying', {pw:1, tg:1, kw:['Flying']}), b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(se, f, b);
    await steps(se, ev('parseSteps')('Creatures you control with flying get +1/+1 until end of turn.', se)); await drain();
    check(pt(f) === '2/2' && pt(b) === '2/2', `Serra: Vogel 2/2, Bär bleibt (${pt(f)}, ${pt(b)})`); }
  // Silumgar: Kreaturen des Verteidigers -1/-1
  await reset(); { const sg = C('Silumgar, the Drifting Death', {pw:3, tg:7}); put(sg); const o = opp('KI-Bär', {pw:2, tg:2}), o1 = opp('KI-Wicht', {pw:1, tg:1}); ev('S.atkTo = {}'); ev('S.atkTo[S.bf[0].u] = "bot"');
    const pr = ev('runTrigger')(sg, abil(sg, /defending player controls get/), {kind:"attack", c:sg}); await wait(300); await drain(); await pr;
    check(ev('BOT.gy.some(c => c.n === "KI-Wicht")') && ev('BOT.bf.some(c => c.n === "KI-Bär")'), `Silumgar: KI-Wicht stirbt, KI-Bär überlebt (${ev('BOT.gy.map(c => c.n).join()')})`); }
  // Screeching Scorchbeast: jeder Spieler 2 Strahlungsmarken
  await reset(); { const sb = C('Screeching Scorchbeast', {pw:5, tg:5}); put(sb); const r0 = ev('marksOf().RAD') || 0;
    const pr = ev('runTrigger')(sb, abil(sb, /rad counters/), {kind:"attack", c:sb}); await wait(300); await drain(); await pr;
    check((ev('marksOf().RAD') || 0) - r0 === 2, `Screeching Scorchbeast: ich habe 2 Strahlungsmarken mehr (${ev('marksOf().RAD')})`); }
  // Sleep of the Dead: getappt, nächster Enttappschritt lässt sie getappt
  await reset(); { const b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(b);
    const pr = spell('Sleep of the Dead'); await wait(200); await clickCard('Bär'); await wait(300); await drain(); await pr;
    check(b.tap && b.frz, 'Sleep of the Dead: eigener Bär getappt und markiert');
    const o = opp('KI-Bär', {pw:2, tg:2}); const pr2 = spell('Sleep of the Dead'); await wait(200); await clickCard('KI-Bär'); await wait(300); await drain(); await pr2;
    check(o.tap && o.frz, `Sleep of the Dead: KI-Bär getappt und markiert (${o.tap}, ${o.frz})`);
    const c2 = N('Zweiter', 'Creature — Bear', '', {pw:2, tg:2}); put(c2); c2.tap = true; ev('onMyTurnStart()'); await wait(300); await drain();
    check(b.tap && !b.frz && !c2.tap, `Sleep of the Dead: Bär bleibt im Enttappschritt getappt, anderer enttappt (${b.tap}, ${c2.tap})`);
    ev('onMyTurnStart()'); await wait(300); await drain(); check(!b.tap, 'Sleep of the Dead: im übernächsten Enttappschritt enttappt'); }
  // Sphinx of False Conclusions: nur echte Karte macht eine Kopie
  await reset(); { const sx = C('Sphinx of False Conclusions', {pw:3, tg:3}); put(sx); w.__sx = sx;
    check(ev('interveningIf')("if it isn't a token, create a token that's a copy of it", sx).ok === true, 'Sphinx: echte Karte – Bedingung erfüllt');
    sx.tok = true; check(ev('interveningIf')("if it isn't a token, create a token that's a copy of it", sx).ok === false, 'Sphinx: Token – Bedingung nicht erfüllt'); }
  // Sozin's Comet: alle eigenen Kreaturen Firebending 5
  await reset(); { const a = N('A', 'Creature — Bear', '', {pw:2, tg:2}), b = N('B', 'Creature — Bear', '', {pw:2, tg:2}); put(a, b); await spell("Sozin's Comet"); await drain();
    check(a.fireb && a.fireb.n === 5 && b.fireb && b.fireb.n === 5, "Sozin's Comet: beide Kreaturen Firebending 5"); }
  // Soulstone Sanctuary: dauerhaft 3/3 mit Wachsamkeit und allen Typen
  await reset(); { const ss = C('Soulstone Sanctuary'); put(ss); await steps(ss, [{t:"animate", perm:true, p:3, tg:3, kw:"vigilance", all:true}]); ev('clearPumps()');
    check(ev('isCreature')(ss) && pt(ss) === '3/3' && kw(ss, 'vigilance') && /\bLand\b/.test(ss.type) && ev('typeMatch')(ss, 'Goblin'), `Soulstone Sanctuary: nach Zugende noch 3/3-Land-Kreatur (${ss.type})`);
    ev('moveCard')(ss.u, 'hand'); await wait(50); check(!ev('isCreature')(ss) && !(ss.kw || []).includes('Vigilance'), 'Soulstone Sanctuary: auf der Hand wieder nur Land');
    w.__ss = T['Soulstone Sanctuary']; const ab = ev('parseAbilities')(C('Soulstone Sanctuary')).find(a => /becomes a 3\/3/.test((a.line || '') + (a.text || ''))); check(ab && JSON.stringify(ev('parseSteps')(ab.text || ab.line, C('Soulstone Sanctuary'))).includes('"perm":true'), 'Soulstone Sanctuary: Fähigkeit wird als dauerhaft erkannt'); }
  // Shared Animosity: +1/+0 pro anderem Angreifer mit gemeinsamem Typ
  await reset(); { const sa = C('Shared Animosity'), g1 = N('Goblin1', 'Creature — Goblin', '', {pw:1, tg:1}), g2 = N('Goblin2', 'Creature — Goblin Warrior', '', {pw:1, tg:1}), g3 = N('Goblin3', 'Creature — Goblin', '', {pw:1, tg:1}), e = N('Elf', 'Creature — Elf', '', {pw:1, tg:1}); put(sa, g1, g2, g3, e);
    ev('S.attacking = S.bf.slice(1).map(c => c.u)'); const pr = ev('runTrigger')(sa, abil(sa, /shares a creature type/), {kind:"attack", c:g1}); await wait(300); await drain(); await pr;
    check(pt(g1) === '3/1', `Shared Animosity: Goblin1 +2/+0 (${pt(g1)})`); }
  // Selfless Safewright: andere Elfen fluchsicher und unzerstörbar
  await reset(); { const sw = C('Selfless Safewright', {pw:4, tg:2}), e = N('Elf', 'Creature — Elf', '', {pw:1, tg:1}), b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(sw, e, b);
    await steps(sw, [{t:"chosenTypeKw", kw:"hexproof and indestructible"}], {chosen:'Elf'});
    check(kw(e, 'hexproof') && kw(e, 'indestructible') && !kw(b, 'indestructible') && !kw(sw, 'hexproof'), 'Selfless Safewright: Elf geschützt, Bär und Safewright nicht'); }
  // Second Harvest: jedes Token kopieren
  await reset(); { const t1 = N('Soldat', 'Token Creature — Soldier', '', {pw:1, tg:1, tok:true}), t2 = N('Schatz', 'Token Artifact — Treasure', '', {tok:true}); put(t1, t2, N('Bär', 'Creature — Bear', '', {pw:2, tg:2}));
    await spell('Second Harvest'); await drain();
    check(S().bf.filter(c => c.n === 'Soldat').length === 2 && S().bf.filter(c => c.n === 'Schatz').length === 2 && S().bf.filter(c => c.n === 'Bär').length === 1, `Second Harvest: zwei Soldaten, zwei Schätze, ein Bär (${S().bf.map(c => c.n).join()})`); }
  // Scute Swarm: Insekt oder Kopie ab sechs Ländern
  await reset(); { const sc = C('Scute Swarm', {pw:1, tg:1}); put(sc, ...Array(5).fill(0).map(() => N('Wald', 'Basic Land — Forest', '')));
    let pr = ev('runTrigger')(sc, abil(sc, /Insect creature token/), {kind:"enter", c:S().bf[1]}); await wait(300); await drain(); await pr;
    check(S().bf.some(c => c.tok && /Insect/.test(c.type) && c.n !== 'Scute Swarm'), 'Scute Swarm: fünf Länder – 1/1 Insekt');
    put(N('Wald', 'Basic Land — Forest', '')); pr = ev('runTrigger')(sc, abil(sc, /Insect creature token/), {kind:"enter", c:S().bf[1]}); await wait(300); await drain(); await pr;
    check(S().bf.some(c => c.tok && c.n === 'Scute Swarm'), 'Scute Swarm: sechs Länder – Token-Kopie'); }
  // Sheoldred, Whispering One: KI opfert in ihrer Versorgung eine Kreatur
  await reset(); { const sh = C('Sheoldred, Whispering One', {pw:6, tg:6}); put(sh); opp('KI-Bär', {pw:2, tg:2}); ev('TURN.active = "bot"');
    const pr = ev('runTrigger')(sh, abil(sh, /that player sacrifices/), {kind:"phase", phase:"upkeep", mine:false}); await wait(400); await drain(); await pr; ev('TURN.active = me.id');
    check(ev('BOT.gy.some(c => c.n === "KI-Bär")'), 'Sheoldred: KI opfert ihren Bären'); }
  // Solphim: Nichtkampfschaden an die KI doppelt
  await reset(); { const so = C('Solphim, Mayhem Dominus', {pw:5, tg:4}); put(so); ev('hitOpponent')('bot', {kind:"damage", amount:3, src:"Blitz"}); await wait(200);
    check(ev('BOT.life') === 14, `Solphim: 3 Schaden werden 6 (${ev('BOT.life')})`);
    ev('hitOpponent')('bot', {kind:"damage", amount:3, src:"Kampf", combat:true}); await wait(200); check(ev('BOT.life') === 11, `Solphim: Kampfschaden nicht verdoppelt (${ev('BOT.life')})`); }
  // Shadow of Mortality: kostet um die Differenz weniger
  await reset(); { w.__sm = C('Shadow of Mortality', {pw:7, tg:7}); S().life = 12; ev('S.startLife = 20');
    check(ev('costMods(window.__sm).less') === 8, `Shadow of Mortality: 12 Leben – 8 weniger (${ev('costMods(window.__sm).less')})`);
    S().life = 25; check(ev('costMods(window.__sm).less') === 0, 'Shadow of Mortality: mehr Leben als zu Beginn – keine Senkung'); }
  // Sigarda's Aid: neue Ausrüstung anlegen
  await reset(); { const sa = C("Sigarda's Aid"), b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}), eq = N('Schwert', 'Artifact — Equipment', 'Equipped creature gets +2/+0.\nEquip {2}'); put(sa, b, eq);
    const pr = ev('runTrigger')(sa, abil(sa, /attach it to target creature/), {kind:"enter", c:eq}); await wait(200); await click('Ja'); await wait(200); await clickCard('Bär'); await wait(300); await drain(); await pr;
    check(eq.eq === b.u, `Sigarda's Aid: Schwert am Bären (${eq.eq})`); }
  // Soul of Windgrace: Land aus dem KI-Friedhof getappt unter meiner Kontrolle
  await reset(); { const sw = C('Soul of Windgrace', {pw:5, tg:4}); put(sw); w.__l = N('KI-Wüste', 'Land — Desert', ''); ev('BOT.gy.push(window.__l); botChanged(); commit()');
    const pr = ev('runTrigger')(sw, abil(sw, /land card from a graveyard/), {kind:"enter", c:sw}); await wait(300); await clickCard('KI-Wüste'); await wait(400); await drain(); await pr;
    const l = S().bf.find(c => c.n === 'KI-Wüste'); check(l && l.tap && !ev('BOT.gy.length'), `Soul of Windgrace: KI-Wüste getappt bei mir (${l && l.tap})`); }
  // Selvala: eine Nichtland-Karte oben → {G} und 1 Leben, alle ziehen
  await reset(); { const sv = C('Selvala, Explorer Returned', {pw:2, tg:4}); put(sv); ev('S.library.unshift(newCard({n:"Oben", type:"Instant", o:""}))'); const h0 = S().hand.length, b0 = ev('BOT.hand.length');
    const pr = run(sv, /Each player reveals/); await wait(400); await drain(); await pr;
    check(ev('S.pool.G') === 1 && S().life === 21 && S().hand.length - h0 === 1 && ev('BOT.hand.length') - b0 === 1, `Selvala: {G}, 21 Leben, beide ziehen (${ev('S.pool.G')}, ${S().life}, ${ev('BOT.hand.length') - b0})`); }
  // Scouring Swarm: Insekt mit Flugfähigkeit, ab sieben Ländern im Friedhof Kopie
  await reset(); { const ss = C('Scouring Swarm', {pw:1, tg:1}); put(ss);
    let pr = ev('runTrigger')(ss, abil(ss, /Otherwise, create a tapped/), {kind:"sac", c:N('L', 'Land', '')}); await wait(300); await drain(); await pr;
    const t = S().bf.find(c => c.tok && c.n !== 'Scouring Swarm'); check(t && t.tap && kw(t, 'flying'), 'Scouring Swarm: getapptes 1/1-Insekt mit Flugfähigkeit');
    S().gy.push(...Array(7).fill(0).map(() => N('Sumpf', 'Basic Land — Swamp', ''))); pr = ev('runTrigger')(ss, abil(ss, /Otherwise, create a tapped/), {kind:"sac", c:N('L', 'Land', '')}); await wait(300); await drain(); await pr;
    const k = S().bf.find(c => c.tok && c.n === 'Scouring Swarm'); check(k && k.tap, 'Scouring Swarm: sieben Länder – getappte Kopie'); }

  // Web-slinging: für {W} wirken, getappte Kreatur zurück auf die Hand
  await reset(); { const b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(b); b.tap = true; w.__sm = C('Spider-Man, Web-Slinger', {pw:3, tg:3}); S().hand.push(w.__sm);
    const pr = ev('castCosts(window.__sm)'); await wait(200); await click('Mit Web-slinging'); await wait(200); await clickCard('Bär'); await wait(200); const r = await pr; await drain();
    check(r !== false && w.__sm.payMc === '{W}' && S().hand.includes(b), `Web-slinging: kostet {W}, Bär auf der Hand (${w.__sm.payMc})`); }
  await reset(); { w.__sm = C('Spider-Sense'); S().hand.push(w.__sm); const pr = ev('castCosts(window.__sm)'); await wait(200); const asked = open() && [...d.querySelectorAll('#modalBox button')].some(b => /Web-slinging/.test(b.textContent)); await drain(); await pr;
    check(!asked, 'Web-slinging: ohne getappte Kreatur keine Frage'); }

  // Scion of the Ur-Dragon: Drachen in den Friedhof, bis Zugende eine Kopie davon
  await reset(); { const sc = C('Scion of the Ur-Dragon', {pw:4, tg:4}); put(sc); ev('S.library.push(newCard({n:"Grosser Drache", type:"Creature — Dragon", o:"Flying\\nTrample", pw:8, tg:8, kw:["Flying", "Trample"]}))');
    const pr = run(sc, /Search your library for a Dragon/); await wait(300); await clickCard('Grosser Drache'); await wait(300); await drain(); await pr;
    check(S().gy.some(c => c.n === 'Grosser Drache') && sc.n === 'Grosser Drache' && pt(sc) === '8/8', `Scion: Drache im Friedhof, Scion ist eine 8/8-Kopie (${sc.n}, ${pt(sc)})`);
    ev('clearPumps()'); check(sc.n === 'Scion of the Ur-Dragon', `Scion: nach Zugende wieder Scion (${sc.n})`); }
  // Sephiroth: Zellmarke, modifizierte Kreaturen 7/5
  await reset(); { const sp = C('Sephiroth, Fallen Hero', {pw:5, tg:5}), b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}), e = N('Elf', 'Creature — Elf', '', {pw:1, tg:1}); put(sp, b, e);
    const pr = ev('runTrigger')(sp, abil(sp, /cell counter/), {kind:"attack", c:sp}); await wait(200); await click('Ja'); await wait(200); await clickCard('Bär'); await wait(400); await drain(); await pr;
    check(b.cell === 1 && pt(b) === '7/5' && pt(e) === '1/1', `Sephiroth: Bär mit Zellmarke 7/5, Elf bleibt 1/1 (${pt(b)}, ${pt(e)})`); }

  // Aus früheren Prüfdateien: Coat of Arms (22.11.), Chain Lightning (21.11.)
  const OLD = Object.fromEntries(['night20261121_cards.json', 'night20261122_cards.json', 'night20261124_cards.json'].flatMap(f => JSON.parse(fs.readFileSync(require('path').join(__dirname, f), 'utf8'))).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
  for(const n of ['Coat of Arms', 'Chain Lightning', 'Genji Glove']){ w.__c = OLD[n]; const st = ev('cardCheck(window.__c).status'); check(st === 'auto', `${n}: automatisch (${st})`); }
  await reset(); { const ca = ev('newCard')({...OLD['Coat of Arms'], img:null}), g1 = N('Goblin1', 'Creature — Goblin Warrior', '', {pw:1, tg:1}), g2 = N('Goblin2', 'Creature — Goblin Shaman', '', {pw:1, tg:1}), e = N('Elf', 'Creature — Elf Warrior', '', {pw:1, tg:1}); put(ca, g1, g2, e);
    const o = opp('KI-Goblin', {pw:2, tg:2, type:'Creature — Goblin'}); ev('botChanged(); commit()');
    check(pt(g1) === '4/4' && pt(g2) === '3/3' && pt(e) === '2/2', `Coat of Arms: Goblin Warrior +3, Goblin Shaman +2, Elf Warrior +1 (${pt(g1)}, ${pt(g2)}, ${pt(e)})`);
    check(pt(o) === '4/4', `Coat of Arms: KI-Goblin +2 (${pt(o)})`); }
  await reset(); { opp('KI-Bär', {pw:2, tg:2}); w.__sp = ev('newCard')({...OLD['Chain Lightning'], img:null}); const pr = ev('abilSpellResolve')(w.__sp); await wait(200); await clickCard('KI-Bär'); await wait(300); await drain(); await pr;
    check(ev('BOT.gy.some(c => c.n === "KI-Bär")') && ev('BOT.life') === 20, `Chain Lightning: KI-Bär tot, KI zahlt nicht (${ev('BOT.life')})`); }

  // Genji Glove (24.11.): nur im ersten Kampf enttappen und zusätzliche Kampfphase
  await reset(); { const gg = ev('newCard')({...OLD['Genji Glove'], img:null}), b = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(gg, b); gg.eq = b.u; ev('S.xCombat = null; S.atkN = 0; S.atkNKey = null');
    b.tap = true; w.__b = b; ev('markOnAttack([window.__b])'); await wait(500); await drain(); await wait(200);
    check(!b.tap && ev('S.xCombat && S.xCombat.n') === 1, `Genji Glove: erster Kampf – enttappt, zusätzliche Kampfphase (${b.tap}, ${ev('S.xCombat && S.xCombat.n')})`);
    b.tap = true; ev('markOnAttack([window.__b])'); await wait(500); await drain(); await wait(200);
    check(b.tap && ev('S.xCombat.n') === 1, `Genji Glove: zweiter Kampf – nichts (${b.tap}, ${ev('S.xCombat.n')})`); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
