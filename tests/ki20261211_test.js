// KI verbessern (11.12.2026): modale Zauber «Choose one —» – die KI wählt den besten Modus (botModes, botModeVal, botModeText über xo) und führt nur diesen aus. Kartentext aus oracle_decks.json (Scryfall).
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const OD = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_decks.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  const reset = () => { ev('BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.life = 20; S.bf = []; S.hand = []; S.gy = []; S.life = 20; TURN = {active:BOT_ID, n:30, starter:BOT_ID, phase:2}; botChanged(); commit()'); };
  const lands = (k, type) => { for(let i = 0; i < k; i++){ w.__l = ev('newCard')({n:'Land' + i, type, o:'', img:null}); ev('BOT.bf.push(window.__l)'); } };
  const real = n => { w.__h = ev('newCard')({...OD[n], img:null}); ev('BOT.hand.push(window.__h); botChanged()'); return w.__h; };
  const mine = (n, type, o, mc, cmc, pw, tg) => { w.__m = ev('newCard')({n, type, o, mc, cmc, pw, tg, img:null}); ev('S.bf.push(window.__m); commit()'); return w.__m; };

  // 1: Abrade ohne Kreatur, aber mit Manastein – Artefakt-Modus
  reset(); { lands(2, 'Basic Land — Mountain'); real('Abrade'); const st = mine('Test-Stein', 'Artifact', '{T}: Add {C}{C}.', '{3}', 3);
    check(ev('withBot("bot", () => xo(window.__h))') === 'Destroy target artifact.', `Abrade: Modus «Destroy target artifact.» (${ev('withBot("bot", () => xo(window.__h))')})`);
    check(!!ev('withBot("bot", () => aeRemOf(window.__h))') && !ev('withBot("bot", () => removalOf(window.__h))'), 'Abrade: als Artefakt-Removal erkannt, nicht als Kreaturen-Removal');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('S.gy.some(c => c.n === "Test-Stein")') && ev('BOT.gy.some(c => c.n === "Abrade")'), 'Abrade: zerstört meinen Manastein'); }

  // 2: Abrade gegen eine Kreatur – Schadens-Modus, das Artefakt bleibt
  reset(); { lands(2, 'Basic Land — Mountain'); real('Abrade'); mine('Riese', 'Creature — Giant', '', '{2}{G}', 3, 3, 3); mine('Schatz', 'Artifact — Treasure', '{T}, Sacrifice this artifact: Add one mana of any color.', '', 0); w.__m.tok = true;
    check(/deals 3 damage to target creature/.test(ev('withBot("bot", () => xo(window.__h))')), 'Abrade: Modus Schaden gegen den Riesen');
    ev('withBot("bot", () => botEotPlays())'); await wait(50);
    check(ev('S.gy.some(c => c.n === "Riese")') && ev('S.bf.some(c => c.n === "Schatz")'), 'Abrade: Riese stirbt, Schatz bleibt');
    const a = ev('BOT.gy.find(c => c.n === "Abrade")'); check(a && /damage/.test(a._mode || ''), 'Abrade: Modus beim Wirken festgehalten'); }

  // 3: Witherbloom Charm – nur Zerstören, kein Leben, kein Ziehen
  reset(); { lands(1, 'Basic Land — Swamp'); lands(1, 'Basic Land — Forest'); real('Witherbloom Charm'); mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    const hand0 = ev('BOT.hand.length');
    check(/^Destroy target nonland permanent with mana value 2 or less/.test(ev('withBot("bot", () => xo(window.__h))')), 'Witherbloom Charm: Modus Zerstören (nicht «sacrifice … draw two»)');
    ev('withBot("bot", () => botEotPlays())'); await wait(50);
    check(ev('S.gy.some(c => c.n === "Bär")'), 'Witherbloom Charm: Bär zerstört');
    check(ev('BOT.life') === 20 && ev('BOT.hand.length') === hand0 - 1, `Witherbloom Charm: weder 5 Leben noch Karten (${ev('BOT.life')}, Hand ${ev('BOT.hand.length')})`); }
  // Witherbloom Charm gegen Manawert 4: Zerstören passt nicht
  reset(); { lands(1, 'Basic Land — Swamp'); lands(1, 'Basic Land — Forest'); real('Witherbloom Charm'); mine('Riese', 'Creature — Giant', '', '{3}{G}', 4, 4, 4);
    check(!ev('withBot("bot", () => removalOf(window.__h))') || ev('withBot("bot", () => xo(window.__h))') === 'You gain 5 life.', `Witherbloom Charm gegen Manawert 4: kein Zerstören-Modus (${ev('withBot("bot", () => xo(window.__h))')})`); }

  // 4: Prismari Charm ohne Ziele – Ziehen, kein Zurückschicken
  reset(); { lands(1, 'Basic Land — Island'); lands(1, 'Basic Land — Mountain'); real('Prismari Charm');
    check(ev('withBot("bot", () => xo(window.__h))') === 'Surveil 2, then draw a card.', `Prismari Charm: Modus Ziehen (${ev('withBot("bot", () => xo(window.__h))')})`);
    check(ev('withBot("bot", () => drawCount(window.__h))') === 1 && !ev('withBot("bot", () => removalOf(window.__h))'), 'Prismari Charm: 1 Karte, kein Removal'); }
  // Prismari Charm gegen einen gefährlichen Token – Zurückschicken
  reset(); { lands(1, 'Basic Land — Island'); lands(1, 'Basic Land — Mountain'); real('Prismari Charm'); mine('Drache', 'Creature — Dragon', 'Flying', '', 0, 5, 5); w.__m.tok = true;
    check(/^Return target nonland permanent/.test(ev('withBot("bot", () => xo(window.__h))')), 'Prismari Charm: 5/5-Token zurückschicken statt ziehen'); }

  // 5: Slagstorm – Brettwischer-Modus gegen drei Kreaturen
  reset(); { lands(3, 'Basic Land — Mountain'); real('Slagstorm'); for(let i = 0; i < 3; i++) mine('Bär' + i, 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    const wo = ev('withBot("bot", () => wipeOf(window.__h))'); check(wo && wo.kind === 'damage' && wo.n === 3, `Slagstorm: Brettwischer mit 3 Schaden erkannt (${JSON.stringify(wo && {k:wo.kind, n:wo.n})})`);
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('S.bf.filter(c => /^Bär/.test(c.n)).length') === 0 && ev('BOT.gy.some(c => c.n === "Slagstorm")'), `Slagstorm: alle drei Bären tot (${ev('S.bf.filter(c => /^Bär/.test(c.n)).length')})`);
    check(ev('S.life') === 20, 'Slagstorm: kein Schaden an Spielern'); }

  // 6: nicht modale Karten bleiben unverändert
  reset(); { real('Lightning Bolt'); check(ev('withBot("bot", () => xo(window.__h))') === OD['Lightning Bolt'].o, 'Lightning Bolt: Text unverändert'); }

  // Selektionszauber (digOf, botDigResolve)
  const lib = list => { w.__lib = list.map(([n, type, cmc, pw, tg, mc]) => ev('newCard')({n, type, o:'', mc:mc || '', cmc:cmc || 0, pw, tg, img:null})); ev('BOT.library = window.__lib.concat(BOT.library.slice(0, 5))'); };
  // 7: Stock Up – zwei beste Karten, Rest unter die Bibliothek; die KI wirkt die Hexerei im zweiten Hauptsegment
  reset(); { lands(3, 'Basic Land — Island'); lands(2, 'Basic Land — Plains'); real('Stock Up');
    lib([['Klein', 'Creature — Elf', 1, 1, 1, '{G}'], ['Gross', 'Creature — Giant', 4, 5, 5, '{3}{G}'], ['Mittel', 'Creature — Bear', 2, 2, 2, '{1}{G}'], ['Insel', 'Basic Land — Island'], ['Viel zu teuer', 'Creature — Eldrazi', 12, 15, 15, '{12}']]);
    const r = ev('digOf(window.__h)'); check(r && r.n === 5 && r.k === 2 && !r.gy, `Stock Up: erkannt (5 ansehen, 2 nehmen) (${JSON.stringify(r && {n:r.n, k:r.k})})`);
    const libN = ev('BOT.library.length');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.gy.some(c => c.n === "Stock Up")'), 'Stock Up: gewirkt');
    check(ev('BOT.hand.some(c => c.n === "Gross")') || ev('BOT.bf.some(c => c.n === "Gross")'), 'Stock Up: nimmt den Riesen');
    check(!ev('BOT.hand.some(c => c.n === "Viel zu teuer")') && ev('BOT.library.slice(-3).some(c => c.n === "Viel zu teuer")'), 'Stock Up: zu teure Karte geht unter die Bibliothek');
    check(ev('BOT.library.length') === libN - 2, `Stock Up: Bibliothek 2 Karten kleiner (${libN} → ${ev('BOT.library.length')})`); }
  // 8: Sleight of Hand braucht ein Land: nimmt die Insel
  reset(); { lands(1, 'Basic Land — Island'); real('Sleight of Hand'); lib([['Gross', 'Creature — Giant', 4, 5, 5, '{3}{G}'], ['Insel', 'Basic Land — Island']]);
    ev('withBot("bot", () => botCastHeur(window.__h, ""))'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Insel")') && ev('BOT.library[BOT.library.length - 1].n') === 'Gross', 'Sleight of Hand: mit einem Land nimmt die KI das Land, der Riese geht unter die Bibliothek'); }
  // 9: Ancient Stirrings nur farblos; Malevolent Rumble: bleibende Karte, Rest in den Friedhof, Spawn-Token
  reset(); { lands(4, 'Basic Land — Forest'); real('Ancient Stirrings'); lib([['Gross', 'Creature — Giant', 4, 5, 5, '{3}{G}'], ['Golem', 'Artifact Creature — Golem', 3, 3, 3, '{3}'], ['Elf', 'Creature — Elf', 1, 1, 1, '{G}'], ['Bär', 'Creature — Bear', 2, 2, 2, '{1}{G}'], ['Wolf', 'Creature — Wolf', 2, 2, 2, '{1}{G}']]);
    ev('withBot("bot", () => botCastHeur(window.__h, ""))'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Golem")') && !ev('BOT.hand.some(c => c.n === "Gross")'), 'Ancient Stirrings: nimmt nur die farblose Karte (Golem)'); }
  reset(); { lands(4, 'Basic Land — Forest'); real('Malevolent Rumble'); lib([['Schock', 'Instant', 1, null, null, '{R}'], ['Bär', 'Creature — Bear', 2, 2, 2, '{1}{G}'], ['Elf', 'Creature — Elf', 1, 1, 1, '{G}'], ['Ritual', 'Sorcery', 1, null, null, '{B}']]);
    ev('withBot("bot", () => botCastHeur(window.__h, ""))'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Bär")') && ev('BOT.gy.filter(c => ["Schock", "Elf", "Ritual"].includes(c.n)).length') === 3, 'Malevolent Rumble: Bär auf die Hand, drei Karten in den Friedhof');
    check(ev('BOT.bf.filter(c => c.tok).length') === 1, 'Malevolent Rumble: ein Spawn-Token'); }
  // 10: Lead the Stampede, Dig Through Time, Flow State erkannt; normales Ziehen nicht
  reset(); { real('Lead the Stampede'); const r = ev('digOf(window.__h)'); check(r && r.k === 5, 'Lead the Stampede: alle Kreaturen unter den obersten fünf');
    real('Dig Through Time'); const r2 = ev('digOf(window.__h)'); check(r2 && r2.n === 7 && r2.k === 2, 'Dig Through Time: 7 ansehen, 2 nehmen (Delve-Zeile stört nicht)');
    real('Flow State'); const r3 = ev('digOf(window.__h)'); check(r3 && r3.flow, 'Flow State: erkannt (zwei mit Spontanzauber und Hexerei im Friedhof)');
    real('Lightning Bolt'); check(!ev('digOf(window.__h)'), 'Lightning Bolt: kein Selektionszauber'); }

  // 11: Snuff Out – «target nonblack creature»: nie auf schwarze Kreaturen
  reset(); { lands(4, 'Basic Land — Swamp'); real('Snuff Out'); const r = ev('withBot("bot", () => removalOf(window.__h))'); check(r && r.kind === 'destroy' && r.not === 'black', `Snuff Out: Removal «nonblack» erkannt (${JSON.stringify(r)})`);
    mine('Vampir', 'Creature — Vampire', 'Flying', '{2}{B}{B}', 4, 5, 5); mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    ev('withBot("bot", () => botEotPlays())'); await wait(50);
    check(ev('S.bf.some(c => c.n === "Vampir")') && ev('S.gy.some(c => c.n === "Bär")'), 'Snuff Out: zerstört den Bären, nicht den grösseren schwarzen Vampir'); }

  // 12: Blasphemous Act – kostet {1} weniger je Kreatur im Spiel; Brettwischer trotz Kostenzeile
  reset(); { lands(4, 'Basic Land — Mountain'); real('Blasphemous Act');
    check(!ev('withBot("bot", () => castPlan(window.__h))'), 'Blasphemous Act: ohne Kreaturen mit 4 Ländern nicht bezahlbar');
    for(let i = 0; i < 5; i++) mine('Bär' + i, 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    check(ev('withBot("bot", () => botCostLess(window.__h))') === 5, `Blasphemous Act: 5 Kreaturen – {5} weniger (${ev('withBot("bot", () => botCostLess(window.__h))')})`);
    const wo = ev('withBot("bot", () => wipeOf(window.__h))'); check(wo && wo.n === 13, 'Blasphemous Act: als Brettwischer mit 13 Schaden erkannt');
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('S.bf.filter(c => /^Bär/.test(c.n)).length') === 0 && ev('BOT.gy.some(c => c.n === "Blasphemous Act")') && ev('BOT.bf.filter(c => c.tap).length') === 4, `Blasphemous Act: für 4 Mana gewirkt, alle Bären tot (${ev('S.bf.filter(c => /^Bär/.test(c.n)).length')})`); }
  // 13: Breath Weapon – Drachen bleiben verschont
  reset(); { lands(3, 'Basic Land — Mountain'); real('Breath Weapon'); mine('Bär1', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Bär2', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Bär3', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Drache', 'Creature — Dragon', 'Flying', '{2}{R}', 3, 2, 2);
    const wo = ev('withBot("bot", () => wipeOf(window.__h))'); check(wo && wo.n === 2, 'Breath Weapon: Brettwischer mit 2 Schaden');
    check(ev('withBot("bot", () => wipeKills(wipeOf(window.__h), S.bf.find(c => c.n === "Drache")))') === false && ev('withBot("bot", () => wipeKills(wipeOf(window.__h), S.bf.find(c => c.n === "Bär1")))') === true, 'Breath Weapon: trifft Bären, nicht den Drachen'); }

  // 14: Pyroblast / Red Elemental Blast – Zerstören nur gegen blaue bleibende Karten
  reset(); { lands(1, 'Basic Land — Mountain'); real('Pyroblast'); mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    check(!ev('withBot("bot", () => removalOf(window.__h))'), 'Pyroblast: ohne blaue Karte kein Zerstören-Modus');
    ev('withBot("bot", () => botEotPlays())'); await wait(50);
    check(ev('S.bf.some(c => c.n === "Bär")') && ev('BOT.hand.some(c => c.n === "Pyroblast")'), 'Pyroblast: grüner Bär bleibt, Pyroblast bleibt auf der Hand');
    mine('Drache', 'Creature — Drake', 'Flying', '{3}{U}', 4, 3, 3);
    const r = ev('withBot("bot", () => removalOf(window.__h))'); check(r && r.col === 'U', `Pyroblast: Zerstören-Modus nur gegen Blau (${JSON.stringify(r)})`);
    ev('withBot("bot", () => botEotPlays())'); await wait(50);
    check(ev('S.gy.some(c => c.n === "Drache")') && ev('S.bf.some(c => c.n === "Bär")'), 'Pyroblast: zerstört den blauen Drachen, nicht den Bären');
    check(ev('counterMatch({o:' + JSON.stringify(OD['Pyroblast'].o) + '}, {mc:"{1}{U}", type:"Instant"})') && !ev('counterMatch({o:' + JSON.stringify(OD['Pyroblast'].o) + '}, {mc:"{1}{G}", type:"Instant"})'), 'Pyroblast: Konter weiterhin nur gegen blaue Zauber'); }
  reset(); { lands(1, 'Basic Land — Mountain'); real('Red Elemental Blast'); mine('Drache', 'Creature — Drake', 'Flying', '{3}{U}', 4, 3, 3);
    const r = ev('withBot("bot", () => removalOf(window.__h))'); check(r && r.col === 'U', 'Red Elemental Blast: «Destroy target blue permanent» erkannt'); }

  // 15: Reckless Impulse – zwei Karten bis zum Ende des nächsten KI-Zuges spielbar, danach Exil
  reset(); { lands(2, 'Basic Land — Mountain'); real('Reckless Impulse'); lib([['Bär', 'Creature — Bear', 2, 2, 2, '{1}{G}'], ['Insel', 'Basic Land — Island']]);
    const r = ev('impulseOf(window.__h)'); check(r && r.n === 2 && r.next, 'Reckless Impulse: erkannt (2 Karten, bis zum nächsten Zug)');
    check(ev('impulseOf(newCard(' + JSON.stringify({...OD["Rob the Archives"], img:null}) + '))') && !ev('impulseOf(newCard(' + JSON.stringify({...OD["Glimpse the Impossible"], img:null}) + '))'), 'Rob the Archives erkannt (Casualty-Zeile), Glimpse the Impossible nicht (Zusatztext)');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.gy.some(c => c.n === "Reckless Impulse")') && ev('BOT.hand.filter(c => c._imp === 2).length') === 2, `Reckless Impulse: gewirkt, Bär und Insel markiert auf der Hand (${ev('BOT.hand.map(c => c.n + ":" + c._imp).join()')})`);
    ev('withBot("bot", () => botImpEnd())'); check(ev('BOT.hand.filter(c => c._imp === 1).length') === 2, 'Reckless Impulse: überstehen das erste Zugende');
    ev('BOT.landPlayed = false; BOT.bf.forEach(c => c.tap = false)'); ev('withBot("bot", () => botPlayLand())');
    check(ev('BOT.bf.some(c => c.n === "Insel" && !c._imp)'), 'Reckless Impulse: Insel im nächsten Zug gespielt (Markierung weg)');
    ev('withBot("bot", () => botImpEnd())'); check(!ev('BOT.hand.some(c => c.n === "Bär")') && ev('BOT.ex.some(c => c.n === "Bär")'), 'Reckless Impulse: Bär verfällt am Ende des nächsten Zuges ins Exil'); }

  // 16: Konter mit Typenliste (Swan Song), Annul, Spell Snare
  { const cm = (n, sp) => ev(`counterMatch({o:${JSON.stringify(OD[n].o)}}, ${JSON.stringify(sp)})`);
    check(cm('Swan Song', {type:'Instant', mc:'{U}', cmc:1}) && cm('Swan Song', {type:'Sorcery', mc:'{B}', cmc:1}) && cm('Swan Song', {type:'Enchantment', mc:'{W}', cmc:1}), 'Swan Song: kontert Spontanzauber, Hexereien, Verzauberungen');
    check(!cm('Swan Song', {type:'Creature — Bear', mc:'{1}{G}', cmc:2}) && !cm('Swan Song', {type:'Artifact', mc:'{2}', cmc:2}), 'Swan Song: keine Kreaturen, keine Artefakte');
    check(cm('Annul', {type:'Artifact', mc:'{2}', cmc:2}) && !cm('Annul', {type:'Instant', mc:'{U}', cmc:1}), 'Annul: Artefakte ja, Spontanzauber nein');
    check(cm('Spell Snare', {type:'Instant', mc:'{1}{U}', cmc:2}) && !cm('Spell Snare', {type:'Instant', mc:'{U}', cmc:1}), 'Spell Snare: nur Manawert 2'); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
