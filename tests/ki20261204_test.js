// KI verbessern (04.12.2026): Brettwischer – Wrath of God, Damnation, Pyroclasm, «All creatures get -N/-N» (wipeOf, botWrath); Rampen-Zauber (rampOf, botRamp); Artefakt-/Verzauberungs-Removal (aeRemOf, botAeRemoval); Wiederbelebung (reanOf, botReanimate); Tutoren (tutorOf, botTutor)
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  const reset = () => { ev('BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.life = 20; S.bf = []; S.hand = []; S.life = 20; botChanged(); commit()'); };
  const lands = (k, tap = false) => { for(let i = 0; i < k; i++){ w.__l = ev('newCard')({n:'Insel' + i, type:'Basic Land — Island', o:'', img:null, tap}); ev('BOT.bf.push(window.__l)'); } };
  const hand = (n, type, o, mc, cmc, x = {}) => { w.__h = ev('newCard')({n, type, o, mc, cmc, img:null, ...x}); ev('BOT.hand.push(window.__h); botChanged()'); return w.__h; };
  const mine = (n, pw, tg, x = {}) => { w.__b = ev('newCard')({n, type:'Creature — Beast', o:'', pw, tg, cmc:3, img:null, ...x}); ev('S.bf.push(window.__b); commit()'); return w.__b; };
  const own = (n, pw, tg, x = {}) => { w.__b = ev('newCard')({n, type:'Creature — Bear', o:'', pw, tg, cmc:2, img:null, ...x}); ev('BOT.bf.push(window.__b); botChanged()'); return w.__b; };
  const pre = () => ev('withBot("bot", () => heurPrecombat())');
  const myN = () => ev('S.bf.filter(c => isCreature(c)).length'), ownN = () => ev('BOT.bf.filter(c => isCreature(c)).length');

  // 1: drei Kreaturen bei mir, keine bei der KI → Wrath of God
  reset(); lands(4); mine('A', 3, 3); mine('B', 4, 4); mine('C', 2, 2); hand('Zorn', 'Sorcery', "Destroy all creatures. They can't be regenerated.", '{2}{U}{U}', 4);
  pre(); check(myN() === 0 && ev('BOT.gy.some(c => c.n === "Zorn")'), `Wrath: meine drei Kreaturen zerstört (${myN()})`);
  // 2: ausgeglichen → kein Wrath
  reset(); lands(4); mine('A', 3, 3); mine('B', 3, 3); own('X', 3, 3); own('Y', 3, 3); hand('Zorn', 'Sorcery', 'Destroy all creatures.', '{2}{U}{U}', 4);
  pre(); check(myN() === 2 && ownN() === 2 && ev('BOT.hand.length') === 1, 'ausgeglichen: kein Brettwischer');
  // 3: eine einzelne grosse Kreatur, KI nicht unter Druck → nicht verschwenden
  reset(); lands(4); mine('Riese', 5, 5); hand('Zorn', 'Sorcery', 'Destroy all creatures.', '{2}{U}{U}', 4);
  pre(); check(myN() === 1 && ev('BOT.hand.length') === 1, 'eine Kreatur, kein Druck: kein Wrath');
  // 4: unter tödlichem Druck → auch gegen eine Kreatur
  reset(); lands(4); ev('BOT.life = 5'); mine('Riese', 6, 6); hand('Zorn', 'Sorcery', 'Destroy all creatures.', '{2}{U}{U}', 4);
  pre(); check(myN() === 0, 'tödlicher Druck: Wrath gegen einen Riesen');
  // 5: Pyroclasm – nur Kreaturen mit Widerstand 2 oder weniger sterben; Unzerstörbare bleiben
  reset(); lands(2); mine('A', 2, 2); mine('B', 1, 1); mine('C', 2, 2, {kw:['Indestructible']}); mine('D', 4, 4); own('X', 5, 5); hand('Feuersturm', 'Sorcery', 'Feuersturm deals 2 damage to each creature.', '{1}{U}', 2);
  pre(); check(ev('S.bf.map(c => c.n).sort().join()') === 'C,D' && ownN() === 1, `Pyroclasm: A und B tot, C (unzerstörbar) und D bleiben (${ev('S.bf.map(c => c.n).join()')})`);
  // 6: Damnation-Variante «Destroy all non-Elf creatures»: eigene Elfen bleiben
  reset(); lands(4); mine('A', 3, 3); mine('B', 3, 3); own('Elfe', 2, 2, {type:'Creature — Elf'}); hand('Elfenzorn', 'Sorcery', 'Destroy all non-Elf creatures.', '{2}{U}{U}', 4);
  pre(); check(myN() === 0 && ownN() === 1, `non-Elf: meine weg, KI-Elfe bleibt (${myN()}, ${ownN()})`);
  // 7: -N/-N trifft auch Unzerstörbare
  reset(); lands(3); mine('A', 2, 2, {kw:['Indestructible']}); mine('B', 2, 2); hand('Fäulnis', 'Sorcery', 'All creatures get -2/-2 until end of turn.', '{2}{U}', 3);
  pre(); check(myN() === 0, `-2/-2: auch die Unzerstörbare stirbt (${myN()})`);
  // 8: zu wenig Mana → nichts
  reset(); lands(2); mine('A', 3, 3); mine('B', 4, 4); mine('C', 2, 2); hand('Zorn', 'Sorcery', 'Destroy all creatures.', '{2}{U}{U}', 4);
  pre(); check(myN() === 3, 'zu wenig Mana: kein Wrath');
  // 9: wipeOf erkennt keine einzelnen Ziele und keine Spontanzauber
  check(!ev('wipeOf(newCard({n:"M", type:"Sorcery", o:"Destroy target creature."}))') && !ev('wipeOf(newCard({n:"S", type:"Instant", o:"Destroy all creatures."}))'), 'wipeOf: kein Einzelziel, kein Spontanzauber');

  // Rampen-Zauber (Kartentext aus oracle_decks.json)
  const O = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_decks.json'), 'utf8')).map(r => [r[0], r[2]]));
  const lib = (...names) => { w.__lib = names.map(n => ev('newCard')({n, type:`Basic Land — ${n}`, o:'', img:null})); ev('BOT.library = window.__lib; botChanged()'); };
  const m2 = () => ev('withBot("bot", () => heurMain2())');
  const bfL = () => ev('BOT.bf.filter(c => isLand(c)).map(c => c.n + (c.tap ? "*" : "")).join()');
  // R1: Rampant Growth – ein Standardland getappt ins Spiel, nach Farbbedarf (Wald für grüne Handkarte)
  reset(); lands(3); lib('Island', 'Forest', 'Mountain'); hand('Rampant Growth', 'Sorcery', O['Rampant Growth'], '{1}{U}', 2); hand('Grünzeug', 'Creature — Elf', '', '{G}{G}{G}{G}{G}{G}', 6, {pw:1, tg:1});
  m2(); check(/Forest\*/.test(bfL()) && ev('BOT.gy.some(c => c.n === "Rampant Growth")') && ev('BOT.library.length') === 2, `Rampant Growth: Wald getappt ins Spiel (${bfL()})`);
  // R2: Cultivate – eines getappt ins Spiel, eines auf die Hand
  reset(); lands(3); lib('Forest', 'Forest', 'Plains'); hand('Cultivate', 'Sorcery', O['Cultivate'], '{2}{U}', 3);
  m2(); check(ev('BOT.bf.filter(c => isLand(c) && !/Insel/.test(c.n)).length') === 1 && ev('BOT.hand.filter(c => isLand(c)).length') === 1 && ev('BOT.library.length') === 1, `Cultivate: eines ins Spiel, eines auf die Hand (${bfL()}; Hand ${ev('BOT.hand.map(c => c.n).join()')})`);
  // R3: Farseek – nur Plains/Island/Swamp/Mountain, kein Wald
  reset(); lands(3); lib('Forest', 'Mountain'); hand('Farseek', 'Sorcery', O['Farseek'], '{1}{U}', 2);
  m2(); check(/Mountain\*/.test(bfL()) && !/Forest/.test(bfL()), `Farseek: Berg statt Wald (${bfL()})`);
  // R4: Sylvan Scrying – mit Land auf der Hand nicht, ohne schon (auf die Hand)
  reset(); lands(3); lib('Forest'); hand('Sylvan Scrying', 'Sorcery', O['Sylvan Scrying'], '{1}{U}', 2); hand('Ebene', 'Basic Land — Plains', '', '', 0);
  m2(); check(ev('BOT.hand.some(c => c.n === "Sylvan Scrying")'), 'Sylvan Scrying: Land auf der Hand → wartet');
  reset(); lands(3); lib('Forest'); hand('Sylvan Scrying', 'Sorcery', O['Sylvan Scrying'], '{1}{U}', 2);
  m2(); check(ev('BOT.hand.some(c => c.n === "Forest")') && !ev('BOT.library.length'), 'Sylvan Scrying: Wald auf die Hand');
  // R5: genug Länder oder keine passenden Länder → nichts
  reset(); lands(8); lib('Forest'); hand('Rampant Growth', 'Sorcery', O['Rampant Growth'], '{1}{U}', 2);
  m2(); check(ev('BOT.hand.some(c => c.n === "Rampant Growth")'), '8 Länder: keine Rampe');
  reset(); lands(3); ev('BOT.library = [newCard({n:"Bär", type:"Creature — Bear", o:""})]'); hand('Rampant Growth', 'Sorcery', O['Rampant Growth'], '{1}{U}', 2);
  m2(); check(ev('BOT.hand.some(c => c.n === "Rampant Growth")'), 'kein Standardland in der Bibliothek: keine Rampe');
  // R6: rampOf erkennt Zauber mit Zusatzkosten (Harrow) und seit 13.12.2026 auch Many Partings (Food danach)
  check(!!ev(`rampOf(newCard({n:"H", type:"Instant", o:${JSON.stringify(O['Harrow'])}}))`) && !!ev(`rampOf(newCard({n:"M", type:"Sorcery", o:${JSON.stringify(O['Many Partings'])}}))`), 'rampOf: Harrow ja (Landopfer zahlt castPlan, 12.12.2026), Many Partings ja (13.12.2026)');

  // Artefakt-/Verzauberungs-Removal (Kartentext aus oracle_decks.json)
  const myP = (n, type, o, x = {}) => { w.__p = ev('newCard')({n, type, o, img:null, cmc:2, ...x}); ev('S.bf.push(window.__p); commit()'); return w.__p; };
  // A1: Revoke Existence gegen meinen Manastein
  reset(); lands(3); myP('Stein', 'Artifact', '{T}: Add {C}{C}.', {cmc:1}); hand('Revoke Existence', 'Sorcery', O['Revoke Existence'], '{1}{U}', 2);
  m2(); check(!ev('S.bf.some(c => c.n === "Stein")') && ev('S.ex.some(c => c.n === "Stein")'), 'Revoke Existence: Manastein verbannt');
  // A2: nur ein Schatz-Token → kein Zauber
  reset(); lands(3); myP('Treasure', 'Token Artifact — Treasure', '{T}, Sacrifice this artifact: Add one mana of any color.', {tok:true, cmc:0}); hand('Revoke Existence', 'Sorcery', O['Revoke Existence'], '{1}{U}', 2);
  m2(); check(ev('BOT.hand.some(c => c.n === "Revoke Existence")') && ev('S.bf.some(c => c.n === "Treasure")'), 'Schatz-Token allein: kein Artefakt-Removal');
  // A3: Nature's Claim – meine Aura auf einer KI-Kreatur (Pacifism) zuerst; ich erhalte 4 Leben
  reset(); lands(3); const kk = own('KI-Riese', 5, 5); myP('Fessel', 'Enchantment — Aura', "Enchant creature\nEnchanted creature can't attack or block.", {eq:kk.u}); myP('Hymne', 'Enchantment', 'Creatures you control get +1/+1.', {cmc:3});
  hand("Nature's Claim", 'Instant', O["Nature's Claim"], '{U}', 1); const l0 = ev('S.life');
  m2(); check(!ev('S.bf.some(c => c.n === "Fessel")') && ev('S.bf.some(c => c.n === "Hymne")') && ev('S.life') === l0 + 4, `Nature's Claim: Fessel von der KI-Kreatur weg, ich +4 Leben (${ev('S.bf.map(c => c.n).join()')})`);
  // A4: Smash to Smithereens – 3 Schaden an mich
  reset(); lands(3); myP('Schwert', 'Artifact — Equipment', 'Equipped creature gets +2/+2.', {cmc:3}); hand('Smash to Smithereens', 'Instant', O['Smash to Smithereens'], '{1}{U}', 2); const l1 = ev('S.life');
  m2(); check(!ev('S.bf.some(c => c.n === "Schwert")') && ev('S.life') === l1 - 3, `Smash to Smithereens: Schwert zerstört, 3 Schaden (${l1 - ev('S.life')})`);
  // A5: Erkennung
  const ae = n => !!ev(`aeRemOf(newCard({n:"x", type:"Instant", o:${JSON.stringify(O[n])}}))`);
  check(ae('Ancient Grudge') && ae('Vandalblast') && ae('Mogg Salvage') && ae('Tear Asunder') && ae('Return to Dust') && !ae('Putrefy'), 'aeRemOf: Ancient Grudge, Vandalblast, Mogg Salvage, Tear Asunder (ungekickt), Return to Dust (seit 13.12.2026) ja; Putrefy nein'); // seit 11.12.2026: aeRemOf liest xo() – Abrade modal (siehe ki20261211_test.js), Tear Asunder ohne Kicker nur «Exile target artifact or enchantment»
  // A6: unzerstörbares Artefakt wird nicht zerstört
  reset(); lands(3); myP('Panzer', 'Artifact', '{T}: Add {C}{C}.', {kw:['Indestructible']}); hand('Ancient Grudge', 'Instant', O['Ancient Grudge'], '{1}{U}', 2);
  m2(); check(ev('S.bf.some(c => c.n === "Panzer")') && ev('BOT.hand.some(c => c.n === "Ancient Grudge")'), 'Ancient Grudge: unzerstörbares Artefakt ist kein Ziel, Zauber bleibt auf der Hand');

  // Wiederbelebung (Kartentext aus oracle_decks.json)
  const gyC = (n, pw, tg, cmc, x = {}) => { w.__g = ev('newCard')({n, type:'Creature — Dragon', o:'Flying', pw, tg, cmc, img:null, kw:['Flying'], ...x}); ev('BOT.gy.push(window.__g); botChanged()'); return w.__g; };
  // W1: Dread Return holt den Drachen
  reset(); lands(3); gyC('Drache', 6, 6, 6); gyC('Wicht', 1, 1, 1); hand('Dread Return', 'Sorcery', O['Dread Return'], '{2}{U}', 3);
  m2(); check(ev('BOT.bf.some(c => c.n === "Drache")') && !ev('BOT.gy.some(c => c.n === "Drache")') && ev('BOT.gy.some(c => c.n === "Dread Return")'), 'Dread Return: Drache zurück ins Spiel');
  // W2: nur ein schwacher 1/1 im Friedhof → nichts
  reset(); lands(3); gyC('Wicht', 1, 1, 1); hand('Dread Return', 'Sorcery', O['Dread Return'], '{2}{U}', 3);
  m2(); check(ev('BOT.hand.some(c => c.n === "Dread Return")'), 'Dread Return: kein lohnendes Ziel → bleibt auf der Hand');
  // W3: Reanimate – Leben weg; bei wenig Leben nicht
  reset(); lands(1); gyC('Drache', 6, 6, 6); hand('Reanimate', 'Sorcery', O['Reanimate'], '{U}', 1);
  m2(); check(ev('BOT.bf.some(c => c.n === "Drache")') && ev('BOT.life') === 14, `Reanimate: Drache, 6 Leben weg (${ev('BOT.life')})`);
  reset(); lands(1); ev('BOT.life = 10'); gyC('Drache', 6, 6, 6); hand('Reanimate', 'Sorcery', O['Reanimate'], '{U}', 1);
  m2(); check(ev('BOT.hand.some(c => c.n === "Reanimate")'), 'Reanimate bei 10 Leben und Manawert 6: nicht');
  // W4: Persist – nichtlegendär, mit -1/-1-Marke
  reset(); lands(2); gyC('Legende', 7, 7, 7, {type:'Legendary Creature — Dragon'}); gyC('Drache', 5, 5, 5); hand('Persist', 'Sorcery', O['Persist'], '{1}{U}', 2);
  m2(); const pe = ev('BOT.bf').find(c => c.n === 'Drache'); check(!!pe && pe.c === -1 && ev('BOT.gy.some(c => c.n === "Legende")'), `Persist: nichtlegendärer Drache mit -1/-1-Marke (${pe && pe.c})`);
  // W5: Erkennung
  const re = n => !!ev(`reanOf(newCard({n:"x", type:"Sorcery", o:${JSON.stringify(O[n])}}))`);
  check(re('Dread Return') && re('Persist') && re('Reanimate') && re('Late to Dinner') && !re('Too Greedily, Too Deep'), 'reanOf: Dread Return, Persist, Reanimate, Late to Dinner (seit 13.12.2026) ja; Too Greedily nein');

  // Tutoren (Kartentext aus oracle_decks.json)
  const libC = (...cs) => { w.__lib = cs.map(([n, type, o, cmc, x]) => ev('newCard')({n, type, o, cmc, mc:`{${cmc}}`, img:null, ...(x || {})})); ev('BOT.library = window.__lib; botChanged()'); };
  // T1: Demonic Tutor holt die bezahlbare Bombe auf die Hand
  reset(); lands(4); libC(['Insel', 'Basic Land — Island', '', 0], ['Drache', 'Creature — Dragon', 'Flying', 5, {pw:5, tg:5, kw:['Flying']}], ['Bär', 'Creature — Bear', '', 2, {pw:2, tg:2}], ['Riesending', 'Creature — Eldrazi', '', 12, {pw:12, tg:12}]);
  hand('Demonic Tutor', 'Sorcery', O['Demonic Tutor'], '{1}{U}', 2);
  m2(); check(ev('BOT.hand.some(c => c.n === "Drache")') && ev('BOT.gy.some(c => c.n === "Demonic Tutor")'), `Demonic Tutor: Drache auf die Hand (Hand ${ev('BOT.hand.map(c => c.n).join()')})`);
  // T2: Vampiric Tutor – oben auf die Bibliothek, 2 Leben; bei wenig Leben nicht
  reset(); lands(3); libC(['Bär', 'Creature — Bear', '', 2, {pw:2, tg:2}], ['Drache', 'Creature — Dragon', 'Flying', 4, {pw:5, tg:5, kw:['Flying']}]);
  hand('Vampiric Tutor', 'Instant', O['Vampiric Tutor'], '{U}', 1);
  m2(); check(ev('BOT.library[0].n') === 'Drache' && ev('BOT.life') === 18, `Vampiric Tutor: Drache oben, 18 Leben (${ev('BOT.library[0].n')}, ${ev('BOT.life')})`);
  reset(); lands(1); ev('BOT.life = 6'); libC(['Drache', 'Creature — Dragon', 'Flying', 4, {pw:5, tg:5}]); hand('Vampiric Tutor', 'Instant', O['Vampiric Tutor'], '{U}', 1);
  m2(); check(ev('BOT.hand.some(c => c.n === "Vampiric Tutor")'), 'Vampiric Tutor bei 6 Leben: nicht');
  // T3: Fabricate – nur Artefakte
  reset(); lands(3); libC(['Drache', 'Creature — Dragon', 'Flying', 4, {pw:5, tg:5}], ['Stein', 'Artifact', '{T}: Add {C}{C}.', 2]);
  hand('Fabricate', 'Sorcery', O['Fabricate'], '{2}{U}', 3);
  m2(); check(ev('BOT.hand.some(c => c.n === "Stein")') || ev('BOT.bf.some(c => c.n === "Stein")'), 'Fabricate: holt das Artefakt, nicht den Drachen');
  // T4: Removal zählt mehr, wenn ich eine Bedrohung habe
  reset(); lands(4); mine('Riese', 6, 6); libC(['Bär', 'Creature — Bear', '', 3, {pw:3, tg:3}], ['Mord', 'Instant', 'Destroy target creature.', 2]);
  hand('Demonic Tutor', 'Sorcery', O['Demonic Tutor'], '{1}{U}', 2);
  m2(); check(ev('BOT.hand.some(c => c.n === "Mord")') || ev('BOT.gy.some(c => c.n === "Mord")'), 'Demonic Tutor: Removal gegen meinen Riesen');
  // T4b: mit nur einem Land lieber den bezahlbaren Bären
  reset(); lands(1); libC(['Bär', 'Creature — Bear', '', 2, {pw:2, tg:2}], ['Drache', 'Creature — Dragon', 'Flying', 4, {pw:5, tg:5, kw:['Flying']}]); hand('Vampiric Tutor', 'Instant', O['Vampiric Tutor'], '{U}', 1);
  m2(); check(ev('BOT.library[0].n') === 'Bär', `Vampiric Tutor mit einem Land: Bär oben (${ev('BOT.library[0].n')})`);
  // T5: Erkennung
  const tu = n => !!ev(`tutorOf(newCard({n:"x", type:"Sorcery", o:${JSON.stringify(O[n])}}))`);
  check(tu('Demonic Tutor') && tu('Vampiric Tutor') && tu('Imperial Seal') && tu('Worldly Tutor') && tu('Solve the Equation') && tu('Diabolic Intent') && tu('Gamble') && !tu('Entomb') && !tu('Mystical Teachings'), 'tutorOf: einfache Tutoren, Diabolic Intent (Zusatzkosten über castPlan) und Gamble (12.12.2026) ja; Entomb, Mystical Teachings nein');

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
