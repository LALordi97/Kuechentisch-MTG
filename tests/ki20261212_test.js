// KI verbessern (12.12.2026): Toxic Deluge (X Leben, -X/-X) u. a. Kartentext aus oracle_decks.json (Scryfall).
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


  // 1: Toxic Deluge – meine drei 2/2 und 3/3 sterben, KI-5/5 überlebt; X = 3, 3 Leben bezahlt
  reset(); { lands(3, 'Basic Land — Swamp'); real('Toxic Deluge');
    mine('Bär A', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Bär B', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Troll', 'Creature — Troll', '', '{2}{G}', 3, 3, 3);
    w.__b = ev('newCard')({n:'KI-Riese', type:'Creature — Giant', o:'', mc:'{4}{B}', cmc:5, pw:5, tg:5, img:null}); ev('BOT.bf.push(window.__b); botChanged()');
    check(ev('withBot("bot", () => botDelugeX(window.__h))') === 3, `Toxic Deluge: X = 3 (${ev('withBot("bot", () => botDelugeX(window.__h))')})`);
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('BOT.gy.some(c => c.n === "Toxic Deluge")'), 'Toxic Deluge: gewirkt');
    check(ev('S.gy.filter(c => /Bär|Troll/.test(c.n)).length') === 3, `Toxic Deluge: alle drei meiner Kreaturen tot (${ev('S.gy.map(c => c.n).join(",")')})`);
    check(ev('BOT.bf.some(c => c.n === "KI-Riese")'), 'Toxic Deluge: KI-Riese überlebt');
    check(ev('BOT.life') === 17, `Toxic Deluge: KI zahlt 3 Leben (${ev('BOT.life')})`); }

  // 2: nur eine kleine Kreatur – kein Brettwischer
  reset(); { lands(3, 'Basic Land — Swamp'); real('Toxic Deluge'); mine('Bär A', 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    ev('withBot("bot", () => botWrath())'); await wait(30);
    check(ev('BOT.hand.some(c => c.n === "Toxic Deluge")') && ev('S.bf.length') === 1, 'Toxic Deluge: nicht gegen eine einzelne kleine Kreatur'); }

  // 3: wenig Leben – X höchstens Leben − 3
  reset(); { lands(3, 'Basic Land — Swamp'); real('Toxic Deluge'); ev('BOT.life = 5');
    mine('Riese A', 'Creature — Giant', '', '{4}{G}', 5, 5, 5); mine('Riese B', 'Creature — Giant', '', '{4}{G}', 5, 5, 5);
    check(ev('withBot("bot", () => botDelugeX(window.__h))') === 0, 'Toxic Deluge: bei 5 Leben kein X = 5');
    mine('Bär A', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Bär B', 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    check(ev('withBot("bot", () => botDelugeX(window.__h))') === 2, `Toxic Deluge: bei 5 Leben X = 2 für die Bären (${ev('withBot("bot", () => botDelugeX(window.__h))')})`); }

  // 4: Dark Ritual macht eine 4-Mana-Kreatur mit 2 Sümpfen bezahlbar
  const cre = (n, mc, cmc, pw, tg) => { w.__h2 = ev('newCard')({n, type:'Creature — Horror', o:'', mc, cmc, pw, tg, img:null}); ev('BOT.hand.push(window.__h2); botChanged()'); return w.__h2; };
  reset(); { lands(2, 'Basic Land — Swamp'); real('Dark Ritual'); cre('Schrecken', '{2}{B}{B}', 4, 4, 4);
    check(!!ev('withBot("bot", () => { const p = castPlan(BOT.hand[1]); return p && p.ritual && p.ritual.r.n; })'), 'Dark Ritual: castPlan nutzt das Ritual');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.bf.some(c => c.n === "Schrecken")'), `Dark Ritual: Schrecken im Spiel (${ev('BOT.bf.map(c => c.n).join(",")')})`);
    check(ev('BOT.gy.some(c => c.n === "Dark Ritual")'), 'Dark Ritual: im Friedhof');
    check(ev('BOT.bf.filter(c => /^Land/.test(c.n) && c.tap).length') === 2, 'Dark Ritual: beide Sümpfe getappt'); }

  // 5: Dark Ritual allein (nichts zu bezahlen) bleibt auf der Hand
  reset(); { lands(2, 'Basic Land — Swamp'); real('Dark Ritual');
    ev('withBot("bot", () => { heurPrecombat(); heurMain2(); })'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Dark Ritual")'), 'Dark Ritual: ohne Zweck nicht gewirkt'); }
  // ... und auch nicht, wenn die Kreatur ohnehin bezahlbar ist
  reset(); { lands(2, 'Basic Land — Swamp'); real('Dark Ritual'); cre('Bär', '{1}{B}', 2, 2, 2);
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.bf.some(c => c.n === "Bär")') && ev('BOT.hand.some(c => c.n === "Dark Ritual")'), 'Dark Ritual: bleibt, wenn das Mana ohnehin reicht'); }

  // 6: Simian Spirit Guide – verbannt aus der Hand für {R}
  reset(); { lands(2, 'Basic Land — Mountain'); real('Simian Spirit Guide'); cre('Ogre', '{2}{R}', 3, 3, 3);
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.bf.some(c => c.n === "Ogre")') && ev('BOT.ex.some(c => c.n === "Simian Spirit Guide")'), `Simian Spirit Guide: verbannt, Ogre im Spiel (${ev('BOT.bf.map(c => c.n).join(",")')})`); }

  // 7: Rite of Flame zählt Rite of Flame in den Friedhöfen; Cabal Ritual mit Threshold
  reset(); { real('Rite of Flame'); w.__g = ev('newCard')({...OD['Rite of Flame'], img:null}); ev('S.gy.push(window.__g)');
    check(ev('withBot("bot", () => ritualOf(window.__h).add.join(""))') === 'RRR', `Rite of Flame: RRR mit einer im Friedhof (${ev('withBot("bot", () => ritualOf(window.__h).add.join(""))')})`);
    real('Cabal Ritual'); check(ev('withBot("bot", () => ritualOf(window.__h).add.join(""))') === 'BBB', 'Cabal Ritual: BBB ohne Threshold');
    ev('for(let i = 0; i < 7; i++) BOT.gy.push(newCard({n:"X" + i, type:"Instant", o:"", img:null}))');
    check(ev('withBot("bot", () => ritualOf(window.__h).add.join(""))') === 'BBBBB', 'Cabal Ritual: BBBBB mit Threshold');
    real('Culling the Weak'); check(!ev('withBot("bot", () => ritualOf(window.__h))'), 'Culling the Weak: (Opfer als Zusatzkosten) nicht als Ritual'); }

  // 8: Wrath of the Skies – X = 3 bezahlbar, E = 2: meine Bären und mein Manastein weg, KI-3er und mein Riese bleiben
  reset(); { lands(5, 'Basic Land — Plains'); real('Wrath of the Skies');
    mine('Bär A', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Bär B', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Stein', 'Artifact', '{T}: Add {C}{C}.', '{2}', 2); mine('Riese', 'Creature — Giant', '', '{4}{G}', 5, 5, 5);
    w.__b = ev('newCard')({n:'KI-Ritter', type:'Creature — Knight', o:'', mc:'{2}{W}', cmc:3, pw:3, tg:3, img:null}); ev('BOT.bf.push(window.__b); botChanged()');
    const wq = ev('withBot("bot", () => { const w = wipeOf(window.__h); return w && w.n; })');
    check(wq === 2, `Wrath of the Skies: E = 2 (${wq})`);
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('BOT.gy.some(c => c.n === "Wrath of the Skies")'), 'Wrath of the Skies: gewirkt');
    check(ev('S.gy.filter(c => /Bär|Stein/.test(c.n)).length') === 3, `Wrath of the Skies: Bären und Stein zerstört (${ev('S.gy.map(c => c.n).join(",")')})`);
    check(ev('S.bf.some(c => c.n === "Riese")') && ev('BOT.bf.some(c => c.n === "KI-Ritter")'), 'Wrath of the Skies: Riese (Manawert 5) und KI-Ritter bleiben'); }

  // --- Paket 2: weitere Brettwischer mit Wahl ---
  const kiCr = (n, type, mc, cmc, pw, tg) => { w.__b = ev('newCard')({n, type, o:'', mc, cmc, pw, tg, img:null}); ev('BOT.bf.push(window.__b); botChanged()'); return w.__b; };
  // 9: Vicious Rivalry – X = 2 Leben: meine Bären und mein Stein weg, KI-4er bleibt
  reset(); { lands(2, 'Basic Land — Swamp'); lands(2, 'Basic Land — Forest'); real('Vicious Rivalry');
    mine('Bär A', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Bär B', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Stein', 'Artifact', '{T}: Add {C}{C}.', '{2}', 2);
    kiCr('KI-Troll', 'Creature — Troll', '{2}{B}{G}', 4, 4, 4);
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('S.gy.filter(c => /Bär|Stein/.test(c.n)).length') === 3 && ev('BOT.bf.some(c => c.n === "KI-Troll")'), `Vicious Rivalry: Bären und Stein zerstört, KI-Troll bleibt (${ev('S.gy.map(c => c.n).join(",")')})`);
    check(ev('BOT.life') === 18, `Vicious Rivalry: X = 2, 2 Leben bezahlt (${ev('BOT.life')})`); }
  // 10: Day of Black Sun – X = 3 statt des grössten X (6): KI-5er bleibt; trifft auch Unzerstörbare
  reset(); { lands(8, 'Basic Land — Swamp'); real('Day of Black Sun');
    mine('Bär A', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Gott', 'Legendary Creature — God', 'Indestructible', '{2}{G}', 3, 4, 4); mine('Bär B', 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    kiCr('KI-Dämon', 'Creature — Demon', '{3}{B}{B}', 5, 5, 5);
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('S.gy.length') === 3 && ev('BOT.bf.some(c => c.n === "KI-Dämon")'), `Day of Black Sun: meine drei weg (auch der Unzerstörbare), KI-Dämon bleibt (${ev('S.gy.map(c => c.n).join(",")')})`);
    check(ev('BOT.bf.filter(c => /^Land/.test(c.n) && c.tap).length') === 5, `Day of Black Sun: X = 3 bezahlt (5 Länder getappt: ${ev('BOT.bf.filter(c => /^Land/.test(c.n) && c.tap).length')})`); }
  // 11: Ruinous Ultimatum – nur meine Seite
  reset(); { lands(2, 'Basic Land — Mountain'); lands(3, 'Basic Land — Plains'); lands(2, 'Basic Land — Swamp'); real('Ruinous Ultimatum');
    mine('Bär A', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Kranz', 'Enchantment', '', '{2}{G}', 3); mine('Wald', 'Basic Land — Forest', '', '', 0);
    kiCr('KI-Ritter', 'Creature — Knight', '{2}{W}', 3, 3, 3);
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('S.gy.length') === 2 && ev('S.bf.some(c => c.n === "Wald")') && ev('BOT.bf.some(c => c.n === "KI-Ritter")'), `Ruinous Ultimatum: Bär und Kranz zerstört, Land und KI-Ritter bleiben (${ev('S.gy.map(c => c.n).join(",")')})`); }
  // 12: Farewell – Kreaturen und Verzauberungen verbannen, nicht die eigenen Artefakte
  reset(); { lands(6, 'Basic Land — Plains'); real('Farewell');
    mine('Bär A', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Bär B', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Kranz', 'Enchantment', '', '{2}{G}', 3);
    w.__b = ev('newCard')({n:'KI-Stein', type:'Artifact', o:'{T}: Add {C}.', mc:'{1}', cmc:1, img:null}); ev('BOT.bf.push(window.__b)');
    check(ev('withBot("bot", () => JSON.stringify(wipeOf(window.__h).sel))') === '[1,2]', `Farewell: Modi Kreaturen + Verzauberungen (${ev('withBot("bot", () => JSON.stringify(wipeOf(window.__h).sel))')})`);
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('S.ex.length') === 3 && ev('BOT.bf.some(c => c.n === "KI-Stein")'), `Farewell: drei verbannt, KI-Stein bleibt (${ev('S.ex.map(c => c.n).join(",")')})`); }
  // 13: Austere Command – genau zwei Modi: kleine Kreaturen + Artefakte (KI hat einen 5er)
  reset(); { lands(6, 'Basic Land — Plains'); real('Austere Command');
    mine('Bär A', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Bär B', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Stein', 'Artifact', '{T}: Add {C}{C}.', '{2}', 2);
    kiCr('KI-Engel', 'Creature — Angel', '{3}{W}{W}', 5, 5, 5);
    check(ev('withBot("bot", () => JSON.stringify(wipeOf(window.__h).sel))') === '[0,2]', `Austere Command: Artefakte + Manawert ≤ 3 (${ev('withBot("bot", () => JSON.stringify(wipeOf(window.__h).sel))')})`);
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('S.gy.length') === 3 && ev('BOT.bf.some(c => c.n === "KI-Engel")'), `Austere Command: Bären und Stein zerstört, KI-Engel bleibt (${ev('S.gy.map(c => c.n).join(",")')})`); }
  // 14: Kindred Dominance – Typ der eigenen Kreaturen; Olivia's Wrath
  reset(); { lands(7, 'Basic Land — Swamp'); real('Kindred Dominance');
    mine('Bär A', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Bär B', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); kiCr('KI-Zombie', 'Creature — Zombie', '{2}{B}', 3, 3, 3);
    check(ev('withBot("bot", () => wipeOf(window.__h).sel)') === 'Zombie', `Kindred Dominance: wählt Zombie (${ev('withBot("bot", () => wipeOf(window.__h).sel)')})`);
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('S.gy.length') === 2 && ev('BOT.bf.some(c => c.n === "KI-Zombie")'), 'Kindred Dominance: Bären tot, KI-Zombie lebt'); }
  reset(); { real('Olivia\'s Wrath'); check(!ev('withBot("bot", () => wipeOf(window.__h))'), 'Olivia\'s Wrath: ohne Vampire kein Brettwischer');
    kiCr('KI-Vampir', 'Creature — Vampire', '{1}{B}', 2, 2, 2); kiCr('KI-Vampir 2', 'Creature — Vampire', '{1}{B}', 2, 2, 2);
    check(ev('withBot("bot", () => wipeOf(window.__h).n)') === 2, 'Olivia\'s Wrath: -2/-2 mit zwei Vampiren'); }

  // --- Paket 3: Ziehen mit Haken, Zusatzkosten ---
  const handC = (n, type, mc, cmc) => { w.__x = ev('newCard')({n, type, o:'', mc, cmc, img:null}); ev('BOT.hand.push(window.__x)'); return w.__x; };
  // 15: Brainstorm – zieht 3, legt 2 zurück (überzählige Länder zuerst)
  reset(); { lands(5, 'Basic Land — Island'); real('Brainstorm'); handC('Insel A', 'Basic Land — Island', '', 0); handC('Insel B', 'Basic Land — Island', '', 0); handC('Zauber', 'Sorcery', '{3}{U}', 4);
    ev('BOT.library = ["Oben 1", "Oben 2", "Oben 3", "Rest"].map(n => newCard({n, type:"Instant", o:"", mc:"{1}", cmc:1, img:null}))');
    ev('withBot("bot", () => botCastHeur(BOT.hand.find(c => c.n === "Brainstorm"), "Test"))'); await wait(30);
    check(ev('BOT.hand.length') === 4, `Brainstorm: 3 + 3 − 2 = 4 Karten auf der Hand (${ev('BOT.hand.map(c => c.n).join(",")')})`);
    check(ev('BOT.library.slice(0, 2).every(c => /^Insel/.test(c.n))') && ev('BOT.library.length') === 3, `Brainstorm: beide Inseln oben auf der Bibliothek (${ev('BOT.library.map(c => c.n).join(",")')})`); }
  // 16: Faithless Looting – zieht 2, wirft 2 ab; Night's Whisper kostet 2 Leben
  reset(); { lands(1, 'Basic Land — Mountain'); real('Faithless Looting'); handC('Teuer', 'Sorcery', '{6}{R}', 7); handC('Billig', 'Instant', '{R}', 1);
    ev('BOT.library = ["A", "B", "C"].map(n => newCard({n, type:"Instant", o:"", mc:"{1}", cmc:1, img:null}))');
    ev('withBot("bot", () => botCastHeur(BOT.hand.find(c => c.n === "Faithless Looting"), "Test"))'); await wait(30);
    check(ev('BOT.hand.length') === 2 && ev('BOT.gy.some(c => c.n === "Teuer")'), `Faithless Looting: 2 Karten auf der Hand, «Teuer» abgeworfen (${ev('BOT.hand.map(c => c.n).join(",")')} / ${ev('BOT.gy.map(c => c.n).join(",")')})`); }
  reset(); { lands(2, 'Basic Land — Swamp'); real('Night\'s Whisper'); ev('BOT.library = ["A", "B", "C"].map(n => newCard({n, type:"Instant", o:"", mc:"{1}", cmc:1, img:null}))');
    ev('withBot("bot", () => botCastHeur(BOT.hand[0], "Test"))'); await wait(30);
    check(ev('BOT.life') === 18 && ev('BOT.hand.length') === 2, `Night's Whisper: 2 Karten, 2 Leben (${ev('BOT.life')}, Hand ${ev('BOT.hand.length')})`); }
  // 17: Village Rites – ohne Futter nicht wirkbar, mit Token: opfert ihn; einen grossen Drachen opfert sie nicht
  reset(); { lands(1, 'Basic Land — Swamp'); real('Village Rites');
    check(!ev('withBot("bot", () => castPlan(window.__h))'), 'Village Rites: ohne Kreatur nicht wirkbar');
    kiCr('Drache', 'Creature — Dragon', '{4}{R}{R}', 6, 6, 6); w.__b.o = 'Flying';
    check(!ev('withBot("bot", () => castPlan(window.__h))'), 'Village Rites: opfert keinen Drachen');
    kiCr('Diener', 'Creature — Servo', '', 0, 1, 1); w.__b.tok = true;
    ev('BOT.library = ["A", "B", "C"].map(n => newCard({n, type:"Instant", o:"", mc:"{1}", cmc:1, img:null}))');
    ev('withBot("bot", () => botCastHeur(window.__h, "Test"))'); await wait(30);
    check(!ev('BOT.bf.some(c => c.n === "Diener")') && ev('BOT.bf.some(c => c.n === "Drache")') && ev('BOT.hand.length') === 2, `Village Rites: Token geopfert, 2 Karten (${ev('BOT.hand.length')})`); }
  // 18: Big Score – wirft eine Karte als Zusatzkosten ab
  reset(); { lands(4, 'Basic Land — Mountain'); real('Big Score');
    check(!ev('withBot("bot", () => castPlan(window.__h))'), 'Big Score: ohne andere Handkarte nicht wirkbar');
    handC('Teuer', 'Sorcery', '{6}{R}', 7); ev('BOT.library = ["A", "B", "C"].map(n => newCard({n, type:"Instant", o:"", mc:"{1}", cmc:1, img:null}))');
    ev('withBot("bot", () => botCastHeur(window.__h, "Test"))'); await wait(30);
    check(ev('BOT.gy.some(c => c.n === "Teuer")') && ev('BOT.hand.length') === 2, `Big Score: «Teuer» abgeworfen, 2 gezogen (${ev('BOT.hand.map(c => c.n).join(",")')})`); }

  // Karte ohne Text stört ritualOf nicht (Fehler aus draft_test)
  reset(); { w.__x = ev('newCard')({n:'Leer', type:'Instant', o:'', img:null}); check(ev('withBot("bot", () => ritualOf(window.__x))') === null, 'ritualOf: Spontanzauber ohne Text → kein Ritual, kein Absturz'); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK');
  process.exit(0);
})();
