// Nacht 04.12.2026: Karten aus den Top-Decks – Text aus night20261204_cards.json (Scryfall)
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
  const AUTO = ["Winding Constrictor", "Wellwisher", "Wakening Sun's Avatar", "Wedding Ring", "Yawgmoth, Thran Physician", "Witch-king of Angmar", "Whitemane Lion", "Wolverine, Fierce Fighter", "Warmaker Gunship", "Wheel and Deal", "Waste Not", "Winding Way", "Worldsoul's Rage", "Wear Down", "Wayward Swordtooth", "Wingcrafter", "Wizard's Staff", "Zack Fair", "Yuffie, Materia Hunter", "Yuriko, the Tiger's Shadow", "Windcrag Siege", "Vraska, Betrayal's Sting"];
  for(const n of AUTO){ w.__c = T[n]; const st = ev('cardCheck(window.__c).status'); check(st === 'auto', `${n}: automatisch (${st})`); }
  const BID = ev('BOT_ID');
  const ss = async (src, text, ctx = {}) => { w.__src = src; w.__t = text; w.__ctx = ctx; const pr = ev('runSteps(parseSteps(window.__t, window.__src), window.__src, window.__ctx)'); await wait(150); return pr; };

  // Winding Constrictor: +1/+1-Marken +1 auf Kreaturen und Artefakte, Spielermarken +1
  await reset(); { const wc = C('Winding Constrictor', {pw:2, tg:3}); const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}), ar = N('Stein', 'Artifact', ''), en = N('Zauber', 'Enchantment', ''); put(wc, be, ar, en);
    w.__b = be; w.__a = ar; w.__e = en; check(ev('plusCtrN(window.__b, 1)') === 2 && ev('plusCtrN(window.__a, 2)') === 3 && ev('plusCtrN(window.__e, 1)') === 1, 'Winding Constrictor: Bär 2, Artefakt 3, Verzauberung 1');
    const e0 = ev('marksOf().E'); w.__wc = wc; await ev('gainMarks([{k:"E", n:2, src:window.__wc}])'); check(ev('marksOf().E') === e0 + 3, `Winding Constrictor: 2 Energie → 3 (${ev('marksOf().E') - e0})`);
    S().poison = 0; ev('receiveHit ? 0 : 0'); }
  // Wellwisher: 1 Leben je Elf im Spiel (auch beim Gegner)
  await reset(); { const ww = C('Wellwisher', {pw:1, tg:1}); put(ww, N('Elfe', 'Creature — Elf Druid', '', {pw:1, tg:1})); opp('KI-Elf', {type:'Creature — Elf Warrior'}); opp('KI-Bär');
    const l0 = S().life; await run(ww, /gain 1 life for each Elf/); await drain(); check(S().life === l0 + 3, `Wellwisher: 3 Elfen → +3 Leben (${S().life - l0})`); }
  // Wakening Sun's Avatar / Wedding Ring: Bedingungen «you cast it from your hand», «it was cast»
  await reset(); { const wa = C("Wakening Sun's Avatar", {pw:7, tg:7}); put(wa); const t = 'if you cast it from your hand, destroy all non-Dinosaur creatures.';
    check(ev('interveningIf')(t, wa).ok === false, 'Wakening Sun\'s Avatar: nicht gewirkt → keine Wirkung');
    wa.wasCast = true; wa.castHand = true; check(ev('interveningIf')(t, wa).ok === true, 'Wakening Sun\'s Avatar: aus der Hand gewirkt → Wirkung');
    wa.castHand = false; check(ev('interveningIf')(t, wa).ok === false, 'Wakening Sun\'s Avatar: aus dem Friedhof gewirkt → keine Wirkung');
    const wr = C('Wedding Ring'); check(ev('interveningIf')('if it was cast, target opponent creates a token that\'s a copy of it.', wr).ok === false, 'Wedding Ring: nicht gewirkt → keine Kopie');
    wr.wasCast = true; check(ev('interveningIf')('if it was cast, target opponent creates a token that\'s a copy of it.', wr).ok === true, 'Wedding Ring: gewirkt → Kopie');
    // echtes Wirken aus der Hand setzt castHand
    const bear = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(bear); const av = C("Wakening Sun's Avatar", {pw:7, tg:7, mc:'', cmc:0}); S().hand.push(av); ev('commit()'); const pr = ev('play')(av.u); await wait(300); await drain();
    check(av.castHand === true && S().bf.includes(av) && S().bf.includes(wa) && !S().bf.includes(bear), `Wakening Sun's Avatar: aus der Hand gespielt, Bär zerstört, Dinosaurier bleiben (${av.castHand}, ${S().bf.map(c => c.n)})`); }
  // Yawgmoth: -1/-1-Marke auf bis zu eine Zielkreatur, eine Karte ziehen
  await reset(); { const ya = C('Yawgmoth, Thran Physician', {pw:2, tg:4}); put(ya); const o = opp('KI-Bär', {pw:2, tg:1}); const h0 = S().hand.length;
    const pr = ss(ya, 'Put a -1/-1 counter on up to one target creature and draw a card.'); await wait(200); await clickCard('KI-Bär'); await wait(200); await drain(); await pr;
    check(!ev('BOT.bf').some(c => c.n === 'KI-Bär') && S().hand.length === h0 + 1, `Yawgmoth: KI-Bär (x/1) stirbt, eine Karte gezogen (${ev('BOT.bf').map(c => c.n)}, ${S().hand.length - h0})`); }
  // Witch-king: «Tap him.»
  await reset(); { const wk = C('Witch-king of Angmar', {pw:5, tg:3}); put(wk); await ss(wk, 'Tap him.'); check(!!wk.tap, 'Witch-king: getappt'); }
  // Whitemane Lion: allein im Spiel → geht selbst auf die Hand
  await reset(); { const wl = C('Whitemane Lion', {pw:2, tg:2}); put(wl); await ss(wl, "return a creature you control to its owner's hand."); await drain();
    check(S().hand.includes(wl) && !S().bf.includes(wl), 'Whitemane Lion: allein → selbst auf die Hand');
    const wl2 = C('Whitemane Lion', {pw:2, tg:2}), be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(wl2, be); const pr = ss(wl2, "return a creature you control to its owner's hand."); await wait(200); await click('Bär'); await wait(100); await pr;
    check(S().hand.includes(be) && S().bf.includes(wl2), 'Whitemane Lion: wählt den Bären'); }
  // Wolverine: kämpft gegen bis zu eine andere Kreatur (Gegner oder eigene)
  await reset(); { const wo = C('Wolverine, Fierce Fighter', {pw:4, tg:4}); put(wo); const o = opp('KI-Bär', {pw:2, tg:2});
    const pr = ss(wo, 'he fights up to one other target creature.'); await wait(200); await clickCard('KI-Bär'); await wait(200); await drain(); await pr;
    check(!ev('BOT.bf').some(c => c.n === 'KI-Bär') && S().bf.includes(wo), 'Wolverine: KI-Bär stirbt, Wolverine überlebt');
    const be = N('Eigener', 'Creature — Bear', '', {pw:1, tg:1}); put(be); const pr2 = ss(wo, 'he fights up to one other target creature.'); await wait(200); await clickCard('Eigener'); await wait(200); await drain(); await pr2;
    check(!S().bf.includes(be) && S().bf.includes(wo), 'Wolverine: kämpft auch gegen eigene Kreatur'); }
  // Warmaker Gunship: Schaden = Zahl meiner Artefakte
  await reset(); { const wg = C('Warmaker Gunship'); put(wg, N('A1', 'Artifact', ''), N('A2', 'Artifact', '')); const o = opp('KI-Riese', {pw:3, tg:3});
    const pr = ss(wg, 'it deals damage equal to the number of artifacts you control to target creature an opponent controls.'); await wait(200); await clickCard('KI-Riese'); await wait(200); await drain(); await pr;
    check(!ev('BOT.bf').some(c => c.n === 'KI-Riese'), 'Warmaker Gunship: 3 Artefakte → 3 Schaden, KI-Riese stirbt'); }
  // Wheel and Deal: KI wirft die Hand ab und zieht sieben, ich ziehe eine
  await reset(); { ev('BOT.hand = [newCard({n:"Alt1", type:"Instant", o:""}), newCard({n:"Alt2", type:"Instant", o:""})]; botChanged()'); const h0 = S().hand.length;
    const pr = spell('Wheel and Deal'); await wait(400); await drain(); await pr; await wait(200);
    check(ev('BOT.hand.length') === 7 && ev('BOT.gy').some(c => c.n === 'Alt1') && S().hand.length === h0 + 1, `Wheel and Deal: KI 7 Handkarten, Alt1 im Friedhof, ich +1 (${ev('BOT.hand.length')}, ${S().hand.length - h0})`); }
  // Waste Not: KI wirft Kreatur, Land, Spontanzauber ab → Zombie, {B}{B}, Karte
  await reset(); { const wn = C('Waste Not'); put(wn); ev('BOT.hand = [newCard({n:"KI-Kreatur", type:"Creature — Bear", o:"", pw:2, tg:2}), newCard({n:"KI-Land", type:"Basic Land — Island", o:""}), newCard({n:"KI-Spruch", type:"Instant", o:""})]; botChanged()');
    const h0 = S().hand.length; await ev(`requestOpp("${BID}", {kind:"discard", n:3, src:"Test"})`); await wait(400); await drain();
    check(S().bf.some(c => /Zombie/.test(c.type || '') && c.tok) && ev('S.pool.B') >= 2 && S().hand.length === h0 + 1, `Waste Not: Zombie, {B}{B}, eine Karte (${S().bf.map(c => c.n)}, B=${ev('S.pool.B')}, ${S().hand.length - h0})`); }
  // Winding Way: Kreaturen von den obersten vier auf die Hand, Rest in den Friedhof
  await reset(); { ev('S.library = [newCard({n:"K1", type:"Creature — Elf", o:""}), newCard({n:"L1", type:"Basic Land — Forest", o:""}), newCard({n:"K2", type:"Creature — Bear", o:""}), newCard({n:"S1", type:"Sorcery", o:""}), newCard({n:"Rest", type:"Sorcery", o:""})]; commit()');
    const pr = spell('Winding Way'); await wait(300); await click('Creature'); await wait(200); await drain(); await pr;
    check(S().hand.some(c => c.n === 'K1') && S().hand.some(c => c.n === 'K2') && S().gy.some(c => c.n === 'L1') && S().gy.some(c => c.n === 'S1') && S().library.length === 1, `Winding Way: K1, K2 auf die Hand, L1, S1 in den Friedhof (Hand ${S().hand.map(c => c.n)})`); }
  // Worldsoul's Rage: bis zu X Länder aus Hand/Friedhof getappt
  await reset(); { S().hand.push(N('Wald', 'Basic Land — Forest', '')); S().gy.push(N('Berg', 'Basic Land — Mountain', '')); ev('commit()'); const src = C("Worldsoul's Rage");
    const pr = ss(src, 'Put up to X land cards from your hand and/or graveyard onto the battlefield tapped.', {X:2}); await wait(300); await clickCard('Wald'); await clickCard('Berg'); await click('Fertig') || await click('OK') || await click('Weiter'); await wait(200); await drain(); await pr;
    const wa = S().bf.find(c => c.n === 'Wald'), be = S().bf.find(c => c.n === 'Berg'); check(!!wa && !!be && wa.tap && be.tap, `Worldsoul's Rage: Wald und Berg getappt im Spiel (${S().bf.map(c => c.n)})`); }
  // Wear Down: zwei Ziele mit Geschenk, sonst eines
  await reset(); { const st = ev('parseSteps')(T['Wear Down'].o.split('\n')[1], C('Wear Down')); check(st.length === 3 && st[0].ifNoGift && st[1].ifGift && st[2].ifGift && st[1].act === 'destroy', `Wear Down: ein Ziel ohne, zwei mit Geschenk (${JSON.stringify(st.map(x => [x.t, !!x.ifGift, !!x.ifNoGift]))})`); }
  // Wayward Swordtooth: kann ohne Segen der Stadt nicht angreifen oder blocken
  await reset(); { const ws = C('Wayward Swordtooth', {pw:5, tg:5}); put(ws); S().blessing = false;
    check(ev('auraNoAttack')(ws) && ev('auraNoBlock')(ws), 'Wayward Swordtooth: ohne Segen gesperrt'); S().blessing = true; check(!ev('auraNoAttack')(ws) && !ev('auraNoBlock')(ws), 'Wayward Swordtooth: mit Segen frei'); S().blessing = false; }
  // Wingcrafter: gepaart → beide fliegen
  await reset(); { const wf = C('Wingcrafter', {pw:1, tg:1}), be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); put(wf, be);
    check(!kw(be, 'flying') && !kw(wf, 'flying'), 'Wingcrafter: ungepaart kein Fliegen'); wf.pair = be.u; be.pair = wf.u; check(kw(be, 'flying') && kw(wf, 'flying'), 'Wingcrafter: gepaart fliegen beide'); }
  // Wizard's Staff: Auslöser der ausgerüsteten Kreatur doppelt
  await reset(); { const ho = N('Seher', 'Creature — Human Wizard', 'Whenever you cast an instant or sorcery spell, you gain 1 life.', {pw:1, tg:1}); put(ho); w.__i = N('Blitz', 'Instant', '', {cmc:1});
    ev('abilEvent({kind:"cast", c:window.__i})'); await wait(400); await drain(); const l1 = S().life; check(l1 === 21, `Wizard's Staff: ohne Stab einfach (${l1})`);
    const st = C("Wizard's Staff"); st.eq = ho.u; put(st); const l0 = S().life; ev('abilEvent({kind:"cast", c:window.__i})'); await wait(400); await drain();
    check(S().life === l0 + 2, `Wizard's Staff: Auslöser doppelt (+${S().life - l0})`); }
  // Zack Fair: Marken und Ausrüstung weitergeben
  await reset(); { const zf = C('Zack Fair', {pw:0, tg:1}); const be = N('Bär', 'Creature — Bear', '', {pw:2, tg:2}); const eq = N('Schwert', 'Artifact — Equipment', 'Equipped creature gets +1/+1.'); eq.eq = zf.u; zf.c = 2; put(zf, be, eq);
    ev('moveCard')(zf.u, 'gy'); await wait(50); check(!eq.eq && zf.lastC === 2, 'Zack Fair: geopfert, Schwert lose');
    const pr = ss(zf, "Target creature you control gains indestructible until end of turn. Put Zack Fair's counters on that creature and attach an Equipment that was attached to Zack Fair to that creature."); await wait(200); await clickCard('Bär'); await wait(200); await drain(); await pr;
    check(be.c === 2 && eq.eq === be.u && kw(be, 'indestructible'), `Zack Fair: Bär hat 2 Marken, Schwert, unzerstörbar (${be.c}, ${eq.eq === be.u})`); }
  // Vraska: −2 Schatz, −9 Gift auf neun
  await reset(); { const vr = C("Vraska, Betrayal's Sting"); put(vr); const o = opp('KI-Drache', {pw:5, tg:5});
    const pr = ss(vr, T["Vraska, Betrayal's Sting"].o.split('\n')[2].replace(/^−2: /, '')); await wait(200); await clickCard('KI-Drache'); await wait(200); await drain(); await pr;
    const d2 = ev('BOT.bf').find(c => c.n === 'KI-Drache'); check(!!d2 && /Treasure/.test(d2.type) && !ev('isCreature')(d2), `Vraska −2: KI-Drache ist ein Schatz (${d2 && d2.type})`);
    ev('BOT.poison = 3; botChanged()'); const pr2 = ss(vr, T["Vraska, Betrayal's Sting"].o.split('\n')[3].replace(/^−9: /, '')); await wait(200); await click("Test") || await click("KI"); await wait(200); await drain(); await pr2;
    check(ev('BOT.poison') === 9, `Vraska −9: KI hat 9 Giftmarken (${ev('BOT.poison')})`); ev('BOT.poison = 0'); }

  // Wedding Ring: Kopie für die KI; Ziehen/Lebensgewinn der KI in ihrem Zug spiegeln
  await reset(); { const wr = C('Wedding Ring'); put(wr); wr.wasCast = true; const ab = abil(wr, /creates a token that's a copy/);
    const pr = ev('runTrigger')(wr, ab, {kind:'enter', c:wr}); await wait(300); await click('KI'); await wait(200); await drain(); await pr;
    check(ev('BOT.bf').some(c => c.n === 'Wedding Ring' && c.tok), `Wedding Ring: KI erschafft eine Token-Kopie (${ev('BOT.bf').map(c => c.n)})`);
    const h0 = S().hand.length, l0 = S().life;
    ev(`TURN = {active:"${BID}", n:21, starter:me.id, phase:2}`); ev(`abilEvent({kind:"oppDraw", opp:true, pid:"${BID}", first:false})`); ev(`abilEvent({kind:"oppGain", opp:true, pid:"${BID}", much:3})`); await wait(400); await drain();
    check(S().hand.length === h0 + 1 && S().life === l0 + 3, `Wedding Ring: KI zieht/gewinnt in ihrem Zug → ich ziehe 1, +3 Leben (${S().hand.length - h0}, ${S().life - l0})`);
    ev(`TURN = {active:me.id, n:22, starter:me.id, phase:2}`); ev(`abilEvent({kind:"oppDraw", opp:true, pid:"${BID}", first:false})`); await wait(300); await drain();
    check(S().hand.length === h0 + 1, 'Wedding Ring: nicht in ihrem Zug → nichts');
    ev('BOT.bf = BOT.bf.filter(c => c.n !== "Wedding Ring"); botChanged()'); ev(`TURN = {active:"${BID}", n:23, starter:me.id, phase:2}`); ev(`abilEvent({kind:"oppDraw", opp:true, pid:"${BID}", first:false})`); await wait(300); await drain();
    check(S().hand.length === h0 + 1, 'Wedding Ring: KI ohne Ring → nichts'); }

  // Yuffie: übernimmt ein Nichtkreatur-Artefakt, solange sie im Spiel ist; legt eine Ausrüstung an
  await reset(); { const yu = C('Yuffie, Materia Hunter', {pw:3, tg:3}); const sw = N('Schwert', 'Artifact — Equipment', 'Equipped creature gets +1/+1.'); put(yu, sw);
    w.__ka = N('KI-Stein', 'Artifact', '{T}: Add {C}.'); ev('BOT.bf.push(window.__ka); botChanged(); commit()');
    const pr = ss(yu, T['Yuffie, Materia Hunter'].o.split('\n')[1].replace(/^When Yuffie enters, /, '')); await wait(300); await clickCard('KI-Stein'); await wait(400); await clickCard('Schwert'); await click('Fertig') || await click('OK'); await wait(200); await drain(); await pr;
    check(S().bf.some(c => c.n === 'KI-Stein') && !ev('BOT.bf').some(c => c.n === 'KI-Stein'), `Yuffie: KI-Stein übernommen (${S().bf.map(c => c.n)})`);
    check(sw.eq === yu.u, 'Yuffie: Schwert angelegt');
    ev('moveCard')(yu.u, 'gy'); await wait(300); await drain();
    check(!S().bf.some(c => c.n === 'KI-Stein') && ev('BOT.bf').some(c => c.n === 'KI-Stein'), `Yuffie weg: KI-Stein zurück bei der KI (${ev('BOT.bf').map(c => c.n)})`); }

  // Windcrag Siege: Modus beim Eintreten wählen; Jeskai → Goblin im Versorgungsschritt, Mardu → Angriffs-Auslöser doppelt
  await reset(); { const wc = C('Windcrag Siege'); S().hand.push(wc); ev('commit()'); ev('moveCard')(wc.u, 'bf'); await wait(300);
    check(open() && $('#modalBox').textContent.includes('Jeskai'), 'Windcrag Siege: fragt nach dem Modus'); await click('Jeskai'); await wait(200);
    check(wc.chosen === 'Jeskai', `Windcrag Siege: Jeskai gewählt (${wc.chosen})`);
    const ab = ev('parseAbilities')(wc); check(ab.length === 1 && ab[0].kind === 'trig' && /upkeep/.test(ab[0].cond), `Windcrag Siege (Jeskai): nur der Versorgungs-Auslöser (${ab.map(a => a.kind + ':' + a.cond)})`);
    const pr = ev('runTrigger')(wc, ab[0], {kind:'phase', phase:'upkeep', mine:true}); await wait(300); await drain(); await pr;
    const gob = S().bf.find(c => c.tok && /Goblin/.test(c.type || '')); check(!!gob && kw(gob, 'haste') && kw(gob, 'lifelink'), 'Windcrag Siege (Jeskai): Goblin mit Eile und Lebensverknüpfung');
    wc.chosen = 'Mardu'; delete wc._ab; delete wc._abO; check(ev('parseAbilities')(wc).length === 0, 'Windcrag Siege (Mardu): kein Versorgungs-Auslöser');
    const at = N('Angreifer', 'Creature — Human', 'Whenever this creature attacks, you gain 1 life.', {pw:2, tg:2}); put(at); const l0 = S().life; w.__at = at;
    ev('abilEvent({kind:"attack", c:window.__at, attackers:[window.__at]})'); await wait(400); await drain();
    check(S().life === l0 + 2, `Windcrag Siege (Mardu): Angriffs-Auslöser doppelt (+${S().life - l0})`); }

  // Vraska: Compleated – mit Leben bezahlt → zwei Loyalität weniger
  await reset(); { const v1 = C("Vraska, Betrayal's Sting", {loy:6}); put(v1); v1.phyLifeN = 1; await ev('pwEnter')(v1); const v2 = C("Vraska, Betrayal's Sting", {loy:6}); put(v2); await ev('pwEnter')(v2);
    check(v1.c === 4 && v2.c === 6, `Vraska Compleated: mit Leben 4, mit Mana 6 Loyalität (${v1.c}, ${v2.c})`);
    ev('S.pool.B = 1; S.pool.C = 4');
    const v3 = C("Vraska, Betrayal's Sting"); w.__v3 = v3; const plan = ev('playerPayPlan(window.__v3)'); check(plan.ok && plan.life === 2, `Vraska: {B} + 4 farblos im Pool → {B/P} mit 2 Leben (${plan.ok}, ${plan.life})`); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
