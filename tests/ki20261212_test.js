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
    real('Culling the Weak'); check(ev('withBot("bot", () => { const r = ritualOf(window.__h); return !!(r && r.sac); })'), 'Culling the Weak: Ritual mit Opfer als Zusatzkosten (seit 13.12.2026)'); }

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

  // --- Paket 4: Schutz-Spontanzauber der KI gegen meine Brettwischer ---
  const open_ = () => !$('#modal').hidden;
  const clickB = async t => { const b = [...d.querySelectorAll('#modalBox button')].find(b => b.textContent.trim().startsWith(t)); if(b){ b.click(); await wait(40); } return !!b; };
  const drain = async () => { for(let i = 0; i < 6 && open_(); i++){ if(!(await clickB('Abbrechen')) && !(await clickB('Kein')) && !(await clickB('Nein')) && !(await clickB('Erledigt'))) break; await wait(40); } };
  const myCast = async n => { w.__mc = ev('newCard')({...OD[n], img:null}); ev('S.hand.push(window.__mc); S.pool = {W:9, U:9, B:9, R:9, G:9, C:9}; TURN = {active:me.id, n:31, starter:me.id, phase:2}; commit()'); ev('castSpell')(w.__mc.u); await wait(250); await drain(); };
  // 19: Heroic Intervention rettet die KI-Kreaturen vor meinem Wrath of God; meine sterben
  reset(); { ev('LOOK.autoPay = true'); lands(2, 'Basic Land — Forest'); real('Heroic Intervention');
    kiCr('KI-Riese', 'Creature — Giant', '{3}{G}', 4, 4, 4); kiCr('KI-Elf', 'Creature — Elf', '{1}{G}', 2, 2, 2); mine('Bär A', 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    await myCast('Wrath of God');
    check(ev('BOT.gy.some(c => c.n === "Heroic Intervention")'), `Heroic Intervention: als Antwort gewirkt (${ev('BOT.gy.map(c => c.n).join(",")')})`);
    check(ev('BOT.bf.filter(c => /^KI-/.test(c.n)).length') === 2, `Heroic Intervention: beide KI-Kreaturen überleben (${ev('BOT.bf.map(c => c.n).join(",")')})`);
    check(ev('S.gy.some(c => c.n === "Bär A")'), 'Heroic Intervention: mein Bär stirbt');
    check(ev('kwHas(BOT.bf.find(c => c.n === "KI-Riese"), "indestructible")'), 'Heroic Intervention: Unzerstörbar bis Zugende');
    ev("setTurn({active:BOT_ID, n:32, starter:me.id, phase:0})"); await wait(60);
    check(!ev('kwHas(BOT.bf.find(c => c.n === "KI-Riese"), "indestructible")') && !ev('(BOT.prot || []).length'), 'Heroic Intervention: im nächsten Zug weg'); }
  // 20: gegen eine einzelne kleine Kreatur kein Schutz
  reset(); { lands(2, 'Basic Land — Forest'); real('Heroic Intervention'); kiCr('KI-Elf', 'Creature — Elf', '{G}', 1, 1, 1);
    await myCast('Wrath of God');
    check(ev('BOT.hand.some(c => c.n === "Heroic Intervention")'), 'Heroic Intervention: nicht für einen 1/1-Elf'); }
  // 21: Flawless Maneuver; protOf erkennt Akroma's Will, nicht Boros Charm (modal)
  reset(); { check(!!ev('protOf(' + JSON.stringify({...OD["Akroma's Will"], type:"Instant"}) + ')') && !ev('protOf(' + JSON.stringify(OD['Boros Charm']) + ')'), 'protOf: Akroma\'s Will ja, Boros Charm (modal) nein');
    lands(3, 'Basic Land — Plains'); real('Flawless Maneuver'); kiCr('KI-Engel', 'Creature — Angel', '{3}{W}{W}', 5, 5, 5);
    await myCast('Wrath of God');
    check(ev('BOT.bf.some(c => c.n === "KI-Engel")') && ev('BOT.gy.some(c => c.n === "Flawless Maneuver")'), 'Flawless Maneuver: KI-Engel überlebt'); }

  // --- Paket 5: Tutoren mit Zusatzkosten, Gamble, Strategic Betrayal, Wheels ---
  const libB = (...ns) => ev(`BOT.library = ${JSON.stringify(ns)}.map(n => newCard({n, type: /Land/.test(n) ? "Basic Land — Swamp" : "Sorcery", o:"", mc:"{1}", cmc: /Bombe/.test(n) ? 5 : 1, img:null}))`);
  // 22: Diabolic Intent – opfert einen Token und sucht eine Karte
  reset(); { lands(2, 'Basic Land — Swamp'); real('Diabolic Intent'); kiCr('Diener', 'Creature — Servo', '', 0, 1, 1); w.__b.tok = true; libB('Klein A', 'Bombe', 'Klein B');
    check(!!ev('withBot("bot", () => tutorOf(window.__h))'), 'Diabolic Intent: als Tutor erkannt');
    ev('withBot("bot", () => botCastHeur(window.__h, "Test"))'); await wait(30);
    check(!ev('BOT.bf.some(c => c.n === "Diener")') && ev('BOT.hand.length') === 1, `Diabolic Intent: Token geopfert, eine Karte gesucht (${ev('BOT.hand.map(c => c.n).join(",")')})`); }
  // 23: Gamble – sucht und wirft zufällig ab (Hand bleibt gleich gross)
  reset(); { lands(1, 'Basic Land — Mountain'); real('Gamble'); handC('Andere', 'Instant', '{R}', 1); libB('Klein A', 'Bombe');
    ev('withBot("bot", () => botCastHeur(BOT.hand.find(c => c.n === "Gamble"), "Test"))'); await wait(30);
    check(ev('BOT.hand.length') === 1 && ev('BOT.gy.length') === 2, `Gamble: eine Karte gesucht, eine zufällig abgeworfen (Hand ${ev('BOT.hand.map(c => c.n).join(",")')}, Friedhof ${ev('BOT.gy.map(c => c.n).join(",")')})`); }
  // 24: Strategic Betrayal – ich verbanne eine Kreatur und meinen Friedhof
  reset(); { lands(2, 'Basic Land — Swamp'); real('Strategic Betrayal'); mine('Bär A', 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    w.__g = ev('newCard')({n:'Alt', type:'Instant', o:'', img:null}); ev('S.gy.push(window.__g); commit()');
    ev('withBot("bot", () => botCastHeur(window.__h, "Test"))'); await wait(30);
    check(ev('S.ex.some(c => c.n === "Bär A")') && ev('S.ex.some(c => c.n === "Alt")') && !ev('S.gy.length'), `Strategic Betrayal: Bär und Friedhof verbannt (${ev('S.ex.map(c => c.n).join(",")')})`); }
  // 25: Windfall mit leerer KI-Hand: alle werfen ab und ziehen 5 (meine Hand hatte 5)
  reset(); { lands(3, 'Basic Land — Island'); real('Windfall'); libB('A', 'B', 'C', 'D', 'E', 'F');
    ev('for(let i = 0; i < 5; i++) S.hand.push(newCard({n:"Meine" + i, type:"Instant", o:"", img:null})); S.library = []; for(let i = 0; i < 8; i++) S.library.push(newCard({n:"Neu" + i, type:"Instant", o:"", img:null})); commit()');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.gy.some(c => c.n === "Windfall")'), 'Windfall: gewirkt (KI-Hand leer)');
    check(ev('BOT.hand.length') === 5 && ev('S.hand.length') === 5 && ev('S.hand.every(c => /^Neu/.test(c.n))'), `Windfall: beide ziehen 5 (KI ${ev('BOT.hand.length')}, ich ${ev('S.hand.map(c => c.n).join(",")')})`); }
  // ... aber nicht mit voller KI-Hand
  reset(); { lands(3, 'Basic Land — Island'); real('Windfall'); handC('X1', 'Sorcery', '{9}', 9); handC('X2', 'Sorcery', '{9}', 9); handC('X3', 'Sorcery', '{9}', 9);
    ev('for(let i = 0; i < 5; i++) S.hand.push(newCard({n:"Meine" + i, type:"Instant", o:"", img:null})); commit()');
    ev('withBot("bot", () => botWheel())'); await wait(30);
    check(ev('BOT.hand.some(c => c.n === "Windfall")'), 'Windfall: nicht mit drei Karten auf der KI-Hand'); }
  // 26: Timetwister – Hand und Friedhof zurück, je 7
  reset(); { lands(3, 'Basic Land — Island'); real('Timetwister'); libB('A', 'B', 'C', 'D', 'E', 'F', 'G', 'H');
    ev('S.hand = []; S.library = []; for(let i = 0; i < 8; i++) S.library.push(newCard({n:"Neu" + i, type:"Instant", o:"", img:null})); commit()');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.hand.length') === 7 && ev('S.hand.length') === 7 && ev('BOT.gy.length') === 1, `Timetwister: beide 7 Karten (KI ${ev('BOT.hand.length')}, ich ${ev('S.hand.length')}, KI-Friedhof ${ev('BOT.gy.map(c => c.n).join(",")')})`); }

  // --- Paket 6: Removal-Varianten ---
  // 27: Deathmark – nur grün/weiss; Celestial Purge – schwarz/rot, auch Nichtkreaturen
  reset(); { lands(1, 'Basic Land — Swamp'); real('Deathmark'); mine('Roter Ogre', 'Creature — Ogre', '', '{2}{R}', 3, 3, 3); mine('Grüner Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('S.gy.some(c => c.n === "Grüner Bär")') && ev('S.bf.some(c => c.n === "Roter Ogre")'), `Deathmark: trifft den grünen Bären, nicht den roten Ogre (${ev('S.gy.map(c => c.n).join(",")')})`); }
  reset(); { real('Celestial Purge'); mine('Blauer', 'Creature — Merfolk', '', '{1}{U}', 2, 2, 2); const r = mine('Rotes Ding', 'Enchantment', '', '{1}{R}', 2);
    check(ev('withBot("bot", () => { const rem = removalOf(window.__h); return rem.any && remFits(rem)(S.bf[1]) && !remFits(rem)(S.bf[0]); })'), 'Celestial Purge: rote Verzauberung ja, blaue Kreatur nein'); }
  // 28: Infectious Bite – KI-4/4 beisst meinen 3/3, nicht meinen 5/5
  reset(); { real('Infectious Bite'); check(!ev('withBot("bot", () => removalOf(window.__h))'), 'Infectious Bite: ohne eigene Kreatur kein Removal');
    kiCr('KI-Wolf', 'Creature — Wolf', '{2}{G}{G}', 4, 4, 4);
    const rem = ev('withBot("bot", () => removalOf(window.__h))'); check(rem && rem.kind === 'damage' && rem.amount === 4, `Infectious Bite: 4 Schaden mit dem KI-Wolf (${JSON.stringify(rem)})`);
    lands(2, 'Basic Land — Forest'); mine('Riese', 'Creature — Giant', '', '{4}{G}', 5, 5, 5); mine('Troll', 'Creature — Troll', '', '{2}{G}', 3, 3, 3);
    ev('withBot("bot", () => botEotPlays())'); await wait(50);
    check(ev('S.gy.some(c => c.n === "Troll")') && ev('S.bf.some(c => c.n === "Riese")'), `Infectious Bite: Troll stirbt, Riese nicht (${ev('S.gy.map(c => c.n).join(",")')})`); }
  // 29: Innocent Blood – KI opfert ihren Token, ich meinen Bären; mit nur einem Drachen nicht
  reset(); { lands(1, 'Basic Land — Swamp'); real('Innocent Blood'); mine('Bär A', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); kiCr('Drache', 'Creature — Dragon', '{4}{R}{R}', 6, 6, 6);
    check(!ev('withBot("bot", () => removalOf(window.__h))'), 'Innocent Blood: nicht, wenn die KI dabei mehr verliert');
    kiCr('Diener', 'Creature — Servo', '', 0, 1, 1); w.__b.tok = true;
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('S.gy.some(c => c.n === "Bär A")') && !ev('BOT.bf.some(c => c.n === "Diener")') && ev('BOT.bf.some(c => c.n === "Drache")'), `Innocent Blood: Bär und Diener weg, Drache bleibt (${ev('BOT.bf.map(c => c.n).join(",")')})`); }

  // 30: Deadly Dispute gibt einen Treasure, Infectious Bite eine Giftmarke, Exsanguinate Leben
  reset(); { lands(2, 'Basic Land — Swamp'); real('Deadly Dispute'); kiCr('Diener', 'Creature — Servo', '', 0, 1, 1); w.__b.tok = true; libB('A', 'B', 'C');
    ev('withBot("bot", () => botCastHeur(window.__h, "Test"))'); await wait(30);
    check(ev('BOT.bf.some(c => c.n === "Treasure")') && ev('BOT.hand.length') === 2, `Deadly Dispute: Treasure und 2 Karten (${ev('BOT.bf.map(c => c.n).join(",")')})`); }
  reset(); { lands(2, 'Basic Land — Forest'); real('Infectious Bite'); kiCr('KI-Wolf', 'Creature — Wolf', '{2}{G}{G}', 4, 4, 4); mine('Troll', 'Creature — Troll', '', '{2}{G}', 3, 3, 3); ev('S.poison = 0');
    ev('withBot("bot", () => botCastHeur(window.__h, "Test"))'); await wait(30);
    check(ev('S.poison') === 1 && ev('S.gy.some(c => c.n === "Troll")'), `Infectious Bite: Troll tot und eine Giftmarke (${ev('S.poison')})`); }
  reset(); { lands(5, 'Basic Land — Swamp'); real('Exsanguinate');
    ev('withBot("bot", () => botCastHeur(window.__h, "Test"))'); await wait(30);
    check(ev('S.life') === 17 && ev('BOT.life') === 23, `Exsanguinate: X = 3, ich 17, KI 23 (${ev('S.life')}/${ev('BOT.life')})`); }

  // Karte ohne Text stört ritualOf nicht (Fehler aus draft_test)
  reset(); { w.__x = ev('newCard')({n:'Leer', type:'Instant', o:'', img:null}); check(ev('withBot("bot", () => ritualOf(window.__x))') === null, 'ritualOf: Spontanzauber ohne Text → kein Ritual, kein Absturz'); }

  // --- Paket 7: Harrow, Dust to Dust, Green Sun's Zenith, Living Death ---
  // 31: Harrow – opfert ein getapptes Land, holt zwei Standardländer ungetappt
  reset(); { lands(3, 'Basic Land — Forest'); real('Harrow'); ev('BOT.library = [1, 2, 3].map(i => newCard({n:"Wald " + i, type:"Basic Land — Forest", o:"", img:null}))');
    ev('withBot("bot", () => botCastHeur(window.__h, "Test"))'); await wait(30);
    check(ev('BOT.bf.filter(isLand).length') === 4 && ev('BOT.bf.filter(c => isLand(c) && !c.tap).length') === 2, `Harrow: 3 − 1 + 2 = 4 Länder, 2 ungetappt (${ev('BOT.bf.filter(isLand).length')}/${ev('BOT.bf.filter(c => isLand(c) && !c.tap).length')})`); }
  reset(); { lands(3, 'Basic Land — Forest'); real('Harrow'); ev('BOT.library = [newCard({n:"Wald", type:"Basic Land — Forest", o:"", img:null})]');
    check(!ev('withBot("bot", () => castPlan(window.__h))'), 'Harrow: nicht mit nur einem Standardland in der Bibliothek'); }
  // 32: Dust to Dust – zwei meiner Artefakte
  reset(); { lands(3, 'Basic Land — Plains'); real('Dust to Dust'); mine('Stein A', 'Artifact', '{T}: Add {C}{C}.', '{2}', 2); mine('Stein B', 'Artifact', '{T}: Add {C}{C}.', '{2}', 2); mine('Bär A', 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    ev('withBot("bot", () => botCastHeur(window.__h, "Test"))'); await wait(30);
    check(ev('S.ex.filter(c => /Stein/.test(c.n)).length') === 2 && ev('S.bf.some(c => c.n === "Bär A")'), `Dust to Dust: beide Steine verbannt (${ev('S.ex.map(c => c.n).join(",")')})`); }
  // 33: Green Sun's Zenith – holt die beste grüne Kreatur, X nur so gross wie nötig, kommt in die Bibliothek zurück
  reset(); { lands(6, 'Basic Land — Forest'); real('Green Sun\'s Zenith');
    ev('BOT.library = [newCard({n:"Grüner Riese", type:"Creature — Giant", o:"Trample", mc:"{3}{G}", cmc:4, pw:6, tg:6, img:null}), newCard({n:"Roter Drache", type:"Creature — Dragon", o:"Flying", mc:"{3}{R}", cmc:4, pw:5, tg:5, img:null}), newCard({n:"Elf", type:"Creature — Elf", o:"", mc:"{G}", cmc:1, pw:1, tg:1, img:null})]');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.bf.some(c => c.n === "Grüner Riese")'), `Green Sun's Zenith: Grüner Riese im Spiel (${ev('BOT.bf.map(c => c.n).join(",")')})`);
    check(ev('BOT.library.some(c => c.n === "Green Sun\'s Zenith")') && !ev('BOT.gy.some(c => c.n === "Green Sun\'s Zenith")'), 'Green Sun\'s Zenith: zurück in die Bibliothek');
    check(ev('BOT.bf.filter(c => isLand(c) && c.tap).length') === 5, `Green Sun's Zenith: X = 4 (5 Länder getappt: ${ev('BOT.bf.filter(c => isLand(c) && c.tap).length')})`); }
  // 34: Living Death – drei grosse KI-Kreaturen im Friedhof, meine zwei Bären im Spiel
  reset(); { lands(5, 'Basic Land — Swamp'); real('Living Death'); mine('Bär A', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Bär B', 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    ev('for(let i = 0; i < 3; i++) BOT.gy.push(newCard({n:"Toter Riese " + i, type:"Creature — Giant", o:"", mc:"{5}{B}", cmc:6, pw:6, tg:6, img:null}))');
    w.__g = ev('newCard')({n:'Mein Toter', type:'Creature — Elf', o:'', mc:'{G}', cmc:1, pw:1, tg:1, img:null}); ev('S.gy.push(window.__g); commit()');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.bf.filter(c => /^Toter Riese/.test(c.n)).length') === 3, `Living Death: drei Riesen der KI zurück (${ev('BOT.bf.map(c => c.n).join(",")')})`);
    check(ev('S.gy.filter(c => /^Bär/.test(c.n)).length') === 2 && ev('S.bf.some(c => c.n === "Mein Toter")'), `Living Death: meine Bären im Friedhof, mein Elf im Spiel (${ev('S.bf.map(c => c.n).join(",")')})`); }
  reset(); { lands(5, 'Basic Land — Swamp'); real('Living Death'); kiCr('KI-Riese', 'Creature — Giant', '{5}{G}', 6, 6, 6);
    ev('withBot("bot", () => botLivingDeath())'); await wait(30);
    check(ev('BOT.hand.some(c => c.n === "Living Death")'), 'Living Death: nicht, wenn die KI dabei verliert');
    ev('BOT.bf = BOT.bf.filter(c => c.n !== "KI-Riese")'); mine('Riese', 'Creature — Giant', '', '{5}{G}', 6, 6, 6);
    ev('withBot("bot", () => botLivingDeath())'); await wait(30);
    check(ev('S.gy.some(c => c.n === "Riese")'), 'Living Death: als einseitiger Brettwischer gegen meinen Riesen'); }

  // --- Paket 8: Flashfreeze, Force of Vigor, Fire Magic, Victimize ---
  // 35: Flashfreeze kontert rote und grüne Zauber, keine blauen
  reset(); { const cm = (o) => ev(`counterMatch(${JSON.stringify(OD['Flashfreeze'])}, ${JSON.stringify(o)})`);
    check(cm({type:'Creature', mc:'{1}{G}', cmc:2}) && cm({type:'Instant', mc:'{R}', cmc:1}) && !cm({type:'Instant', mc:'{U}', cmc:1}), 'Flashfreeze: grün und rot ja, blau nein'); }
  // 36: Force of Vigor – im fremden Zug gratis mit grüner Karte; zerstört zwei meiner Artefakte/Verzauberungen
  reset(); { real('Force of Vigor'); handC('Grün', 'Creature — Elf', '{G}', 1); mine('Stein', 'Artifact', '{T}: Add {C}{C}.', '{2}', 2); mine('Kranz', 'Enchantment', '', '{2}{G}', 3);
    const rem = ev('withBot("bot", () => aeRemOf(window.__h))'); check(rem && rem.n === 2, 'Force of Vigor: als Artefakt-/Verzauberungs-Removal mit zwei Zielen erkannt');
    check(!ev('withBot("bot", () => castPlan(window.__h))'), 'Force of Vigor: im eigenen Zug nicht gratis');
    ev('TURN = {active:me.id, n:31, starter:me.id, phase:2}'); const p = ev('withBot("bot", () => { const p = castPlan(window.__h); return p && p.pitch && p.pitch.n; })');
    check(p === 'Grün', `Force of Vigor: im fremden Zug gratis mit der grünen Karte (${p})`);
    lands(4, 'Basic Land — Forest'); // für einen 2-Mana-Stein wirft die KI keine Karte ab (Schwelle 4), bezahlt aber mit Mana
    ev('withBot("bot", () => botEotPlays())'); await wait(50);
    check(ev('S.gy.filter(c => /Stein|Kranz/.test(c.n)).length') === 2, `Force of Vigor: Stein und Kranz zerstört (${ev('S.gy.map(c => c.n).join(",")')})`); }
  // 37: Fire Magic – mit 3 Mana Stufe Fira (2 Schaden): meine 2/2 sterben, KI-3/3 lebt
  reset(); { lands(3, 'Basic Land — Mountain'); real('Fire Magic'); mine('Bär A', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Bär B', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); kiCr('KI-Ogre', 'Creature — Ogre', '{2}{R}', 3, 3, 3);
    const t = ev('withBot("bot", () => { const w = wipeOf(window.__h); return w && w.n + "/" + w.tierX; })'); check(t === '2/2', `Fire Magic: Stufe Fira (${t})`);
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('S.gy.filter(c => /^Bär/.test(c.n)).length') === 2 && ev('BOT.bf.some(c => c.n === "KI-Ogre")') && ev('BOT.bf.filter(c => isLand(c) && c.tap).length') === 3, `Fire Magic: beide Bären tot, KI-Ogre lebt, 3 Mana bezahlt (${ev('BOT.bf.filter(c => isLand(c) && c.tap).length')})`); }
  // 38: Victimize – opfert den Token, zwei Riesen kommen getappt zurück
  reset(); { lands(3, 'Basic Land — Swamp'); real('Victimize'); kiCr('Diener', 'Creature — Servo', '', 0, 1, 1); w.__b.tok = true;
    ev('for(let i = 0; i < 2; i++) BOT.gy.push(newCard({n:"Toter Riese " + i, type:"Creature — Giant", o:"Trample", mc:"{5}{B}", cmc:6, pw:6, tg:6, img:null}))');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.bf.filter(c => /^Toter Riese/.test(c.n) && c.tap).length') === 2 && !ev('BOT.bf.some(c => c.n === "Diener")'), `Victimize: zwei Riesen getappt im Spiel, Diener geopfert (${ev('BOT.bf.map(c => c.n + (c.tap ? "*" : "")).join(",")')})`); }

  // --- Paket 9: Prismatic Strands, Jeska's Will ---
  // 39: Prismatic Strands gegen tödlichen grünen Angriff: Farbe Grün, kein Schaden; der rote Angreifer trifft
  reset(); { ev('S.fogs = []; BOT.life = 6'); lands(3, 'Basic Land — Plains'); real('Prismatic Strands');
    const g = mine('Grüner Riese', 'Creature — Giant', '', '{4}{G}', 5, 7, 7), r = mine('Roter Goblin', 'Creature — Goblin', '', '{R}', 1, 1, 1); w.__g = g; w.__r = r;
    await ev('withBot("bot", () => botDefend([window.__g, window.__r], false))'); ev('resolveCombat([window.__g, window.__r], new Map(), false)'); await wait(30);
    check(ev('BOT.gy.some(c => c.n === "Prismatic Strands")') && ev('S.fogs.some(f => f.col === "G")'), `Prismatic Strands: gewirkt, Farbe Grün (${ev('JSON.stringify(S.fogs)')})`);
    check(ev('BOT.life') === 5, `Prismatic Strands: nur der rote Goblin trifft (Leben ${ev('BOT.life')})`); }
  // 40: Jeska's Will als Ritual: 6 Karten in meiner Hand → 6 rote Mana (3 Länder zahlen das Ritual) für einen 6er
  reset(); { lands(3, 'Basic Land — Mountain'); real('Jeska\'s Will'); cre('Drache', '{4}{R}{R}', 6, 6, 6);
    ev('for(let i = 0; i < 6; i++) S.hand.push(newCard({n:"Meine" + i, type:"Instant", o:"", img:null})); commit()');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.bf.some(c => c.n === "Drache")') && ev('BOT.gy.some(c => c.n === "Jeska\'s Will")'), `Jeska's Will: Drache mit dem Ritual gewirkt (${ev('BOT.bf.map(c => c.n).join(",")')})`); }

  // 41: Consult the Star Charts (X = Länder) und Expressive Iteration als Selektionszauber
  reset(); { lands(4, 'Basic Land — Island'); real('Consult the Star Charts'); const r = ev('withBot("bot", () => { const d = digOf(window.__h); return d && d.n + "/" + d.k; })');
    check(r === '4/1', `Consult the Star Charts: 4 ansehen, 1 nehmen (${r})`);
    real('Expressive Iteration'); const e = ev('withBot("bot", () => { const d = digOf(window.__h); return d && d.n + "/" + d.k; })'); check(e === '3/1', `Expressive Iteration: 3 ansehen, 1 nehmen (${e})`);
    libB('A', 'Bombe', 'C', 'D', 'E'); ev('withBot("bot", () => botCastHeur(BOT.hand.find(c => c.n === "Consult the Star Charts"), "Test"))'); await wait(30);
    check(ev('BOT.hand.filter(c => /^(A|Bombe|C|D)$/.test(c.n)).length') === 1 && ev('BOT.library[0].n') === 'E', `Consult the Star Charts: eine Karte genommen, Rest unten (${ev('BOT.hand.map(c => c.n).join(",")')} / oben ${ev('BOT.library[0].n')})`); }

  // --- Paket 10: Chaos Warp, Deem Inferior ---
  // 42: Chaos Warp – mein Drache wird eingemischt; oben liegt ein Spontanzauber → nichts kommt ins Spiel
  reset(); { lands(3, 'Basic Land — Mountain'); real('Chaos Warp'); mine('Drache', 'Creature — Dragon', 'Flying', '{4}{R}{R}', 6, 6, 6);
    ev('S.library = [newCard({n:"Blitz", type:"Instant", o:"", img:null})]; commit()'); ev('Math.__r = Math.random; Math.random = () => 0.99');
    ev('withBot("bot", () => botEotPlays())'); await wait(50); ev('Math.random = Math.__r');
    check(ev('S.library.some(c => c.n === "Drache")') && !ev('S.bf.some(c => c.n === "Drache")'), `Chaos Warp: Drache in meiner Bibliothek (${ev('S.library.map(c => c.n).join(",")')})`);
    check(ev('BOT.gy.some(c => c.n === "Chaos Warp")'), 'Chaos Warp: gewirkt'); }
  // 43: Deem Inferior – mein Drache als zweite Karte in die Bibliothek
  reset(); { lands(4, 'Basic Land — Island'); real('Deem Inferior'); mine('Drache', 'Creature — Dragon', 'Flying', '{4}{R}{R}', 6, 6, 6);
    ev('S.library = ["Oben", "Unten"].map(n => newCard({n, type:"Instant", o:"", img:null})); commit()');
    ev('withBot("bot", () => heurPrecombat())'); await wait(50); // Hexerei: im eigenen Zug
    check(ev('S.library.map(c => c.n).join(",")') === 'Oben,Drache,Unten', `Deem Inferior: Drache an zweiter Stelle (${ev('S.library.map(c => c.n).join(",")')})`); }

  // 44: Irenicus's Vile Duplication – Token-Kopie des KI-Drachen mit Fliegen, nicht legendär
  reset(); { lands(4, 'Basic Land — Island'); real('Irenicus\'s Vile Duplication'); kiCr('Grosser Drache', 'Legendary Creature — Dragon', '{4}{R}{R}', 6, 6, 6);
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    const k = ev('JSON.stringify(BOT.bf.filter(c => c.tok && c.n === "Grosser Drache").map(c => [c.type, kwHas(c, "flying")]))');
    check(k === '[["Creature — Dragon",true]]', `Irenicus's Vile Duplication: nicht legendäre Kopie mit Fliegen (${k})`); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK');
  process.exit(0);
})();
