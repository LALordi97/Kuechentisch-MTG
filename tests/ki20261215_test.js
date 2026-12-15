// KI verbessern (15.12.2026): Sheoldred's Edict (Edikte mit «nontoken creature», «creature token», «planeswalker»), Thraben Charm («twice the number»), Cast into the Fire (zwei Ziele), Brotherhood's End (Schaden an Kreaturen und Planeswalkern), End the Festivities (einseitig, Schaden an Gegnern). Kartentext aus oracle_decks.json (Scryfall).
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


  const kiCre = (n, pw, tg, extra = {}) => { w.__b = ev('newCard')({n, type:'Creature — Giant', o:'', mc:'{4}{B}', cmc:5, pw, tg, img:null, ...extra}); ev('BOT.bf.push(window.__b); botChanged()'); return w.__b; };
  const lib = k => ev(`BOT.library = Array(${k}).fill(0).map((_, i) => newCard({n:"Island" + i, type:"Basic Land — Island", o:"", img:null}))`);

  const pw = (n, loy) => { w.__pw = ev('newCard')({n, type:'Legendary Planeswalker — Test', o:'+1: Draw a card.', mc:'{2}{U}{U}', cmc:4, loy, img:null}); w.__pw.c = loy; w.__pw.cn = 'loyalty'; ev('S.bf.push(window.__pw); commit()'); return w.__pw; };
  const tok = (n, p, t) => { const x = mine(n, 'Token Creature — Soldier', '', '', 0, p, t); x.tok = true; return x; };
  const eot = async () => { ev('TURN = {active:me.id, n:30, starter:BOT_ID, phase:4}'); ev('withBot("bot", () => botEotPlays())'); await wait(50); };
  const onBf = n => ev(`S.bf.some(c => c.n === ${JSON.stringify(n)})`), inGy = n => ev(`S.gy.some(c => c.n === ${JSON.stringify(n)})`);

  // 1: Sheoldred's Edict – nichtspielstein-Kreatur: ich opfere den Drachen, nicht den Spielstein
  reset(); { lands(2, 'Basic Land — Swamp'); real("Sheoldred's Edict"); mine('Drache', 'Creature — Dragon', 'Flying', '{4}{R}{R}', 6, 6, 6); tok('Soldat', 1, 1);
    await eot();
    check(ev('BOT.gy.some(c => c.n === "Sheoldred\'s Edict")'), "Sheoldred's Edict: am Ende meines Zuges gewirkt");
    check(inGy('Drache') && onBf('Soldat'), `Sheoldred's Edict: Drache geopfert, Spielstein bleibt (Friedhof ${ev('S.gy.map(c => c.n).join(",")')})`); }
  // 2: nur ein Planeswalker – Modus Planeswalker
  reset(); { lands(2, 'Basic Land — Swamp'); real("Sheoldred's Edict"); pw('Test-Walker', 5);
    await eot();
    check(inGy('Test-Walker'), `Sheoldred's Edict: Planeswalker geopfert (${ev('S.gy.map(c => c.n).join(",")')})`); }
  // 3: Erkennung der einzelnen Modi
  reset(); { real("Sheoldred's Edict"); tok('Soldat', 1, 1); mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    const r = t => JSON.stringify(ev(`withBot("bot", () => removalOf({...BOT.hand[0], o:${JSON.stringify(t)}}))`));
    check(r('Each opponent sacrifices a creature token of their choice.') === '{"kind":"edict","tokOnly":true}', 'Modus «creature token» nur Spielsteine: ' + r('Each opponent sacrifices a creature token of their choice.'));
    check(r('Each opponent sacrifices a nontoken creature of their choice.') === '{"kind":"edict","nontoken":true}', 'Modus «nontoken creature»');
    check(ev('withBot("bot", () => edictPick({kind:"edict", tokOnly:true}).n)') === 'Soldat' && ev('withBot("bot", () => edictPick({kind:"edict", nontoken:true}).n)') === 'Bär', 'edictPick beachtet Spielstein/Nicht-Spielstein');
    check(r('Target opponent sacrifices a creature.') === '{"kind":"edict"}', 'gewöhnliches Edikt unverändert'); }

  // 4: Thraben Charm – Schaden = 2 × Kreaturen der KI
  reset(); { lands(2, 'Basic Land — Plains'); real('Thraben Charm'); kiCre('A', 1, 1); kiCre('B', 1, 1); kiCre('C', 1, 1); mine('Riese', 'Creature — Giant', 'Trample', '{4}{G}{G}', 6, 6, 6);
    check(ev('withBot("bot", () => removalOf(BOT.hand[0]).amount)') === 6, 'Thraben Charm: 6 Schaden bei drei KI-Kreaturen');
    await eot();
    check(inGy('Riese'), `Thraben Charm: Riese stirbt (${ev('S.gy.map(c => c.n).join(",")')})`); }
  reset(); { lands(2, 'Basic Land — Plains'); real('Thraben Charm'); kiCre('A', 1, 1); mine('Riese', 'Creature — Giant', 'Trample', '{4}{G}{G}', 6, 6, 6);
    await eot();
    check(onBf('Riese') && ev('BOT.hand.some(c => c.n === "Thraben Charm")'), 'Thraben Charm: mit einer KI-Kreatur (2 Schaden) nicht gegen den 6/6'); }

  // 5: Cast into the Fire – je 1 Schaden an zwei Kreaturen
  reset(); { lands(2, 'Basic Land — Mountain'); real('Cast into the Fire'); mine('Elf', 'Creature — Elf Druid', '{T}: Add {G}.', '{G}', 1, 1, 1); mine('Vogel', 'Creature — Bird', 'Flying', '{W}', 1, 1, 1); mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    check(ev('withBot("bot", () => removalOf(BOT.hand[0]).n)') === 2, 'Cast into the Fire: Modus Schaden mit zwei Zielen');
    w.__s = ev('BOT.hand[0]'); ev('BOT.hand = []'); ev('withBot("bot", () => heurResolve(window.__s))'); await wait(30);
    check(inGy('Elf') && inGy('Vogel') && onBf('Bär'), `Cast into the Fire: Elf und Vogel sterben, Bär bleibt (${ev('S.gy.map(c => c.n).join(",")')})`); }
  reset(); { real('Cast into the Fire'); mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Ring', 'Artifact', '{T}: Add {C}{C}.', '{1}', 1);
    check(!ev('withBot("bot", () => removalOf(BOT.hand[0]))') && !!ev('withBot("bot", () => aeRemOf(BOT.hand[0]))'), 'Cast into the Fire: ohne 1-Widerstand-Ziele Modus Artefakt verbannen'); }

  // 5b: Prismari Charm – 1 Schaden an einen oder zwei Ziele (zwei 1/1 von mir)
  reset(); { real('Prismari Charm'); mine('Elf', 'Creature — Elf Druid', '{T}: Add {G}.', '{G}', 1, 1, 1); mine('Vogel', 'Creature — Bird', 'Flying', '{W}', 1, 1, 1);
    const r = ev('withBot("bot", () => removalOf({...BOT.hand[0], o:"Prismari Charm deals 1 damage to each of one or two targets."}))');
    check(r && r.n === 2 && r.face, 'Prismari Charm: Modus Schaden an einen oder zwei Ziele erkannt');
    w.__s = ev('BOT.hand[0]'); w.__s._mode = 'Prismari Charm deals 1 damage to each of one or two targets.'; ev('BOT.hand = []'); ev('withBot("bot", () => heurResolve(window.__s))'); await wait(30);
    check(inGy('Elf') && inGy('Vogel'), `Prismari Charm: Elf und Vogel sterben (${ev('S.gy.map(c => c.n).join(",")')})`); }

  // 6: Brotherhood's End – Kreaturen und Planeswalker
  reset(); { lands(3, 'Basic Land — Mountain'); real("Brotherhood's End"); mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Troll', 'Creature — Troll', 'Trample', '{2}{G}', 3, 3, 3); mine('Elf', 'Creature — Elf Druid', '{T}: Add {G}.', '{G}', 1, 1, 1); pw('Test-Walker', 3); mine('Riese', 'Creature — Giant', '', '{4}{G}', 5, 5, 5);
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('BOT.gy.some(c => c.n === "Brotherhood\'s End")'), "Brotherhood's End: gewirkt");
    check(['Bär', 'Troll', 'Elf', 'Test-Walker'].every(inGy) && onBf('Riese'), `Brotherhood's End: 3 Schaden an Kreaturen und Planeswalker (Friedhof ${ev('S.gy.map(c => c.n).join(",")')})`); }

  // 7: End the Festivities – einseitig, tödlich bei 1 Leben
  reset(); { lands(1, 'Basic Land — Mountain'); real('End the Festivities'); kiCre('Wicht', 1, 1, {type:'Creature — Spirit', mc:'{B}', cmc:1}); mine('Elf', 'Creature — Elf Druid', '{T}: Add {G}.', '{G}', 1, 1, 1); ev('S.life = 1');
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('S.life') <= 0 && inGy('Elf') && ev('BOT.bf.some(c => c.n === "Wicht")'), `End the Festivities: ich sterbe, mein Elf stirbt, KI-Wicht bleibt (Leben ${ev('S.life')})`); }
  reset(); { lands(1, 'Basic Land — Mountain'); real('End the Festivities'); mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "End the Festivities")') && ev('S.life') === 20, 'End the Festivities: gegen einen 2/2 bei 20 Leben nicht'); }

  // 8: modale Kampftricks – Boros Charm (Doppelschlag), Stingerquill Charm (Erstschlag und Todesberührung) beim Blocken
  reset(); { lands(1, 'Basic Land — Mountain'); lands(1, 'Basic Land — Plains'); const bc = real('Boros Charm'); const a = mine('Angreifer', 'Creature — Ogre', '', '{2}{R}', 3, 3, 3); a.sick = false; const b = kiCre('Blocker', 3, 2);
    check(JSON.stringify(ev('withBot("bot", () => pumpOf(BOT.hand[0]))')) === '{"p":0,"t":0,"kw":["double strike"],"mode":"Target creature gains double strike until end of turn."}', 'pumpOf: Boros Charm Modus Doppelschlag');
    w.__a = [a]; w.__m = new w.Map([[a.u, b]]); const r = ev('withBot("bot", () => botCombatTrick(window.__a, window.__m))');
    check(!!r && ev('BOT.gy.some(c => c.n === "Boros Charm")') && ev('kwHas')(b, 'double strike'), 'Boros Charm: Doppelschlag auf den Blocker (3/2 gegen 3/3)'); }
  reset(); { lands(1, 'Basic Land — Swamp'); lands(1, 'Basic Land — Mountain'); real('Stingerquill Charm'); const a = mine('Drache', 'Creature — Dragon', '', '{4}{R}{R}', 6, 6, 6); a.sick = false; const b = kiCre('Wicht', 1, 1);
    w.__a = [a]; w.__m = new w.Map([[a.u, b]]); const r = ev('withBot("bot", () => botCombatTrick(window.__a, window.__m))');
    check(!!r && ev('kwHas')(b, 'deathtouch') && ev('kwHas')(b, 'first strike'), `Stingerquill Charm: Erstschlag und Todesberührung auf den 1/1 gegen den 6/6 (${r ? r.c.n : '-'})`); }
  reset(); { const g = ev('newCard')({n:'Flugtrick', type:'Instant', o:'Target creature gains flying until end of turn.', mc:'{U}', cmc:1, img:null});
    check(ev('pumpOf')(g) === null, 'pumpOf: «gains flying» allein ist kein Kampftrick'); }

  // 9: Show and Tell – KI bringt Emrakul ins Spiel, ich wähle meine Karte im Dialog
  const clickBtn = async t => { await wait(80); const b = [...d.querySelectorAll('#modalBox button')].find(x => x.textContent === t); if(b) b.click(); await wait(80); return !!b; };
  reset(); { lands(3, 'Basic Land — Island'); real('Show and Tell'); real('Emrakul, the Aeons Torn'); lib(10);
    ev('S.hand = [newCard({n:"Riese", type:"Creature — Giant", o:"", mc:"{5}{G}", cmc:6, pw:6, tg:6, img:null}), newCard({n:"Schock", type:"Instant", o:"Shock deals 2 damage to any target.", mc:"{R}", cmc:1, img:null})]; commit()');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.gy.some(c => c.n === "Show and Tell")') && ev('BOT.bf.some(c => c.n === "Emrakul, the Aeons Torn")'), `Show and Tell: KI wirkt ihn und bringt Emrakul ins Spiel (${ev('BOT.bf.filter(c => !isLand(c)).map(c => c.n).join(",")')})`);
    const hasSchock = [...d.querySelectorAll('#modalBox button')].some(x => x.textContent === 'Schock');
    check(await clickBtn('Riese') && !hasSchock, 'Show and Tell: Dialog bietet nur passende Karten (Riese, nicht Schock)');
    check(onBf('Riese') && ev('S.hand.some(c => c.n === "Schock")'), 'Show and Tell: mein Riese kommt ins Spiel'); }
  reset(); { lands(3, 'Basic Land — Island'); real('Show and Tell'); real('Emrakul, the Aeons Torn'); lib(10);
    ev('S.hand = [newCard({n:"Riese", type:"Creature — Giant", o:"", mc:"{5}{G}", cmc:6, pw:6, tg:6, img:null})]; commit()');
    ev('withBot("bot", () => heurMain2())'); await wait(50); await clickBtn('Keine');
    check(ev('S.hand.some(c => c.n === "Riese")') && !onBf('Riese'), 'Show and Tell: «Keine» – Riese bleibt auf der Hand'); }
  reset(); { lands(3, 'Basic Land — Island'); real('Show and Tell'); w.__k = ev('newCard')({n:'Kleiner', type:'Creature — Elf', o:'', mc:'{1}{G}', cmc:2, pw:2, tg:2, img:null}); ev('BOT.hand.push(window.__k)'); lib(10);
    ev('withBot("bot", () => botShowTell())');
    check(ev('BOT.hand.some(c => c.n === "Show and Tell")'), 'Show and Tell: nicht für eine kleine Kreatur'); }

  // 10: Deflecting Swat – mein Swords to Plowshares auf die KI-Kreatur wird auf meine eigene umgelenkt (gratis mit Commander)
  reset(); { ev('LOOK.autoPay = false'); real('Deflecting Swat'); const g = kiCre('Kommandant', 5, 5, {type:'Legendary Creature — Dragon', cmdr:true}); mine('Mein Drache', 'Creature — Dragon', 'Flying', '{4}{R}{R}', 6, 6, 6); mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    w.__x = ev('newCard')({n:'Swords to Plowshares', type:'Instant', o:'Exile target creature. Its controller gains life equal to its power.', mc:'{W}', cmc:1, img:null}); ev('S.hand.push(window.__x); commit()');
    const ps = ev('castSpell')(w.__x.u); await wait(60); const el = [...d.querySelectorAll('#modalBox .card')].find(e => e.textContent.includes('Kommandant')); if(el) el.click(); await ps; await wait(60);
    check(ev('BOT.gy.some(c => c.n === "Deflecting Swat")'), 'Deflecting Swat: KI wirkt ihn gratis (Commander im Spiel)');
    check(ev('S.ex.some(c => c.n === "Mein Drache")') && ev('BOT.bf.some(c => c.n === "Kommandant")'), `Deflecting Swat: mein Drache statt des Kommandanten verbannt (Exil ${ev('S.ex.map(c => c.n).join(",")')})`); }
  reset(); { real('Deflecting Swat'); kiCre('Kommandant', 5, 5, {type:'Legendary Creature — Dragon'}); mine('Mein Drache', 'Creature — Dragon', 'Flying', '{4}{R}{R}', 6, 6, 6);
    w.__x = ev('newCard')({n:'Swords to Plowshares', type:'Instant', o:'Exile target creature. Its controller gains life equal to its power.', mc:'{W}', cmc:1, img:null}); ev('S.hand.push(window.__x); commit()');
    const ps = ev('castSpell')(w.__x.u); await wait(60); const el = [...d.querySelectorAll('#modalBox .card')].find(e => e.textContent.includes('Kommandant')); if(el) el.click(); await ps; await wait(60);
    check(ev('BOT.hand.some(c => c.n === "Deflecting Swat")') && ev('BOT.ex.some(c => c.n === "Kommandant")'), 'Deflecting Swat: ohne Commander und ohne Mana nicht'); }

  // 11: Eintritts-Auslöser der KI – Surveil-Land, Bojuka Bog, Mahlen, Eternal Witness, Thought-Knot Seer, Rest in Peace, Food
  const kiLand = n => { w.__l = ev('newCard')({...OD[n], img:null}); ev('BOT.hand.push(window.__l); BOT.landPlayed = false'); ev('withBot("bot", () => botPlayLand())'); return w.__l; };
  reset(); { lands(5, 'Basic Land — Island'); ev('BOT.library = [newCard({n:"Insel X", type:"Basic Land — Island", o:"", img:null}), newCard({n:"Brainstorm", type:"Instant", o:"Draw three cards.", mc:"{U}", cmc:1, img:null})]');
    kiLand('Undercity Sewers');
    check(ev('BOT.gy.some(c => c.n === "Insel X")') && ev('BOT.library[0].n') === 'Brainstorm', `Undercity Sewers: Surveil 1 legt das sechste Land in den Friedhof (Friedhof ${ev('BOT.gy.map(c => c.n).join(",")')})`); }
  reset(); { lands(1, 'Basic Land — Island'); ev('BOT.library = [newCard({n:"Insel X", type:"Basic Land — Island", o:"", img:null})]');
    kiLand('Undercity Sewers');
    check(ev('BOT.library[0] && BOT.library[0].n') === 'Insel X', 'Undercity Sewers: mit wenigen Ländern bleibt das Land oben'); }
  reset(); { ev('S.gy = [newCard({n:"Grab A", type:"Creature — Zombie", o:"", img:null}), newCard({n:"Grab B", type:"Sorcery", o:"", img:null})]; commit()'); kiLand('Bojuka Bog');
    check(ev('S.gy.length') === 0 && ev('S.ex.filter(c => /^Grab/.test(c.n)).length') === 2, 'Bojuka Bog: mein Friedhof ins Exil'); }
  reset(); { lib(5); lands(2, 'Basic Land — Swamp'); real("Stitcher's Supplier");
    ev('withBot("bot", () => heurMain2())'); await wait(30);
    check(ev('BOT.gy.length') === 3 && ev('BOT.library.length') === 2, `Stitcher's Supplier: mahlt drei (Friedhof ${ev('BOT.gy.length')})`); }
  reset(); { lands(3, 'Basic Land — Forest'); ev('BOT.gy = [newCard({n:"Wald", type:"Basic Land — Forest", o:"", img:null}), newCard({n:"Grosser Wurm", type:"Creature — Wurm", o:"Trample", mc:"{4}{G}{G}", cmc:6, pw:7, tg:7, img:null})]'); real('Eternal Witness');
    ev('withBot("bot", () => heurMain2())'); await wait(30);
    check(ev('BOT.hand.some(c => c.n === "Grosser Wurm")'), `Eternal Witness: holt den Wurm zurück (Hand ${ev('BOT.hand.map(c => c.n).join(",")')})`); }
  reset(); { lands(4, 'Land — Wastes'); real('Thought-Knot Seer'); ev('S.hand = [newCard({n:"Wald", type:"Basic Land — Forest", o:"", img:null}), newCard({n:"Grosser Wurm", type:"Creature — Wurm", o:"Trample", mc:"{4}{G}{G}", cmc:6, pw:7, tg:7, img:null}), newCard({n:"Schock", type:"Instant", o:"Shock deals 2 damage to any target.", mc:"{R}", cmc:1, img:null})]; commit()');
    ev('BOT.bf.forEach(c => { if(isLand(c)) c.o = "{T}: Add {C}."; })');
    ev('withBot("bot", () => heurMain2())'); await wait(30);
    check(ev('S.ex.some(c => c.n === "Grosser Wurm")') && ev('S.hand.length') === 2, `Thought-Knot Seer: verbannt den Wurm aus meiner Hand (Exil ${ev('S.ex.map(c => c.n).join(",")')})`); }
  reset(); { lands(2, 'Basic Land — Plains'); ev('S.gy = [newCard({n:"Grab A", type:"Creature — Zombie", o:"", img:null})]; BOT.gy = [newCard({n:"Grab K", type:"Creature — Zombie", o:"", img:null})]; commit()'); real('Rest in Peace');
    ev('withBot("bot", () => heurMain2())'); await wait(30);
    check(ev('BOT.bf.some(c => c.n === "Rest in Peace")') && ev('S.gy.length') === 0 && ev('BOT.gy.length') === 0, 'Rest in Peace: alle Friedhöfe ins Exil'); }
  reset(); { lands(6, 'Basic Land — Forest'); real('Generous Ent');
    ev('withBot("bot", () => heurMain2())'); await wait(30);
    check(ev('BOT.bf.some(c => /Food/.test(c.n))'), `Generous Ent: Food-Token (${ev('BOT.bf.filter(c => !isLand(c)).map(c => c.n).join(",")')})`); }

  // 12: weitere Eintritts-Auslöser der KI – Fury (geteilter Schaden), Obsidian Charmaw, Soul-Guide Lantern, Accursed Marauder, Archon of Cruelty, Atraxa, Ranger-Captain of Eos, Formidable Speaker
  const resolveKi = async n => { w.__r = ev('newCard')({...OD[n], img:null}); ev('BOT.hand.push(window.__r)'); ev('withBot("bot", () => { castFromHand(window.__r, {srcs:[], life:0}); heurResolve(window.__r); })'); await wait(30); return w.__r; };
  reset(); { mine('Elf', 'Creature — Elf Druid', '{T}: Add {G}.', '{G}', 1, 1, 1); mine('Troll', 'Creature — Troll', '', '{2}{G}', 3, 3, 3); mine('Riese', 'Creature — Giant', '', '{4}{G}', 5, 5, 5);
    await resolveKi('Fury');
    check(inGy('Elf') && inGy('Troll') && onBf('Riese'), `Fury: 4 Schaden verteilt – Elf und Troll sterben (Friedhof ${ev('S.gy.map(c => c.n).join(",")')})`); }
  reset(); { mine('Island', 'Basic Land — Island', '({T}: Add {U}.)', '', 0); mine('Ancient Tomb', 'Land', '{T}: Add {C}{C}. This land deals 2 damage to you.', '', 0);
    await resolveKi('Obsidian Charmaw');
    check(inGy('Ancient Tomb') && onBf('Island'), 'Obsidian Charmaw: zerstört mein Ancient Tomb, nicht die Grundinsel'); }
  reset(); { ev('S.gy = [newCard({n:"Wald", type:"Basic Land — Forest", o:"", img:null}), newCard({n:"Grosser Wurm", type:"Creature — Wurm", o:"Trample", mc:"{4}{G}{G}", cmc:6, pw:7, tg:7, img:null})]; commit()');
    await resolveKi('Soul-Guide Lantern');
    check(ev('S.ex.some(c => c.n === "Grosser Wurm")') && inGy('Wald'), 'Soul-Guide Lantern: verbannt den Wurm aus meinem Friedhof'); }
  reset(); { mine('Drache', 'Creature — Dragon', 'Flying', '{4}{R}{R}', 6, 6, 6); tok('Soldat', 1, 1); kiCre('Klotz', 4, 4);
    await resolveKi('Accursed Marauder');
    check(inGy('Drache') && onBf('Soldat'), 'Accursed Marauder: ich opfere den Drachen (kein Spielstein)');
    check(ev('BOT.bf.some(c => c.n === "Klotz")') && ev('BOT.gy.some(c => c.n === "Accursed Marauder")'), 'Accursed Marauder: die KI opfert den Marauder selbst'); }
  reset(); { lib(5); mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); ev('S.hand = [newCard({n:"Wald", type:"Basic Land — Forest", o:"", img:null}), newCard({n:"Grosser Wurm", type:"Creature — Wurm", o:"Trample", mc:"{4}{G}{G}", cmc:6, pw:7, tg:7, img:null})]; commit()');
    await resolveKi('Archon of Cruelty');
    check(inGy('Bär') && inGy('Wald') && ev('S.life') === 17 && ev('BOT.life') === 23 && ev('BOT.hand.length') === 1, `Archon of Cruelty: ich opfere, werfe das Land ab, verliere 3; KI zieht und erhält 3 (Leben ${ev('S.life')}/${ev('BOT.life')})`); }
  reset(); { lands(4, 'Basic Land — Plains'); ev('BOT.library = [newCard({n:"Wald", type:"Basic Land — Forest", o:"", img:null}), newCard({n:"Sphinx", type:"Creature — Sphinx", o:"Flying", mc:"{3}{U}{U}", cmc:5, pw:5, tg:5, img:null}), newCard({n:"Schock", type:"Instant", o:"Shock deals 2 damage to any target.", mc:"{R}", cmc:1, img:null}), newCard({n:"Bär", type:"Creature — Bear", o:"", mc:"{1}{G}", cmc:2, pw:2, tg:2, img:null}), ...Array(10).fill(0).map((_, i) => newCard({n:"Insel" + i, type:"Basic Land — Island", o:"", img:null}))]');
    await resolveKi('Atraxa, Grand Unifier');
    const h = ev('BOT.hand.map(c => c.n).join(",")');
    check(/Sphinx/.test(h) && /Schock/.test(h) && /Wald/.test(h) && !/Bär/.test(h) && ev('BOT.hand.length') === 3 && ev('BOT.library.length') === 11, `Atraxa: je Kartentyp die beste (Hand ${h})`); }
  reset(); { ev('BOT.library = [newCard({n:"Grosser Wurm", type:"Creature — Wurm", o:"Trample", mc:"{4}{G}{G}", cmc:6, pw:7, tg:7, img:null}), newCard({n:"Mana-Elf", type:"Creature — Elf", o:"{T}: Add {G}.", mc:"{G}", cmc:1, pw:1, tg:1, img:null}), newCard({n:"Insel", type:"Basic Land — Island", o:"", img:null})]');
    await resolveKi('Ranger-Captain of Eos');
    check(ev('BOT.hand.some(c => c.n === "Mana-Elf")') && !ev('BOT.hand.some(c => c.n === "Grosser Wurm")'), 'Ranger-Captain of Eos: sucht eine Kreatur mit Manawert ≤ 1'); }
  reset(); { lands(6, 'Basic Land — Forest'); ev('BOT.hand = [newCard({n:"Wald X", type:"Basic Land — Forest", o:"", img:null})]; BOT.library = [newCard({n:"Grosser Wurm", type:"Creature — Wurm", o:"Trample", mc:"{4}{G}{G}", cmc:6, pw:7, tg:7, img:null}), newCard({n:"Insel", type:"Basic Land — Island", o:"", img:null})]');
    await resolveKi('Formidable Speaker');
    check(ev('BOT.gy.some(c => c.n === "Wald X")') && ev('BOT.hand.some(c => c.n === "Grosser Wurm")'), `Formidable Speaker: wirft das überzählige Land ab und sucht den Wurm (Hand ${ev('BOT.hand.map(c => c.n).join(",")')})`); }

  // 13: Tutor-Auslöser allgemein, Edikte für alle, Rückholung, investigate, mehrere Sätze, Skyclave Apparition
  reset(); { ev('BOT.library = [newCard({n:"Grosser Wurm", type:"Creature — Wurm", o:"Trample", mc:"{4}{G}{G}", cmc:6, pw:7, tg:7, img:null}), newCard({n:"Kleiner Magier", type:"Creature — Human Wizard", o:"When this creature enters, draw a card.", mc:"{2}{U}", cmc:3, pw:2, tg:1, img:null})]');
    await resolveKi('Imperial Recruiter');
    check(ev('BOT.hand.some(c => c.n === "Kleiner Magier")') && !ev('BOT.hand.some(c => c.n === "Grosser Wurm")'), 'Imperial Recruiter: Kreatur mit Stärke ≤ 2'); }
  reset(); { ev('BOT.library = [newCard({n:"Batterskull", type:"Artifact — Equipment", o:"Equip {5}", mc:"{5}", cmc:5, img:null}), newCard({n:"Grosser Wurm", type:"Creature — Wurm", o:"Trample", mc:"{4}{G}{G}", cmc:6, pw:7, tg:7, img:null})]');
    await resolveKi('Stoneforge Mystic');
    check(ev('BOT.hand.some(c => c.n === "Batterskull")'), 'Stoneforge Mystic: sucht die Ausrüstung'); }
  reset(); { ev('BOT.library = [newCard({n:"Grosser Wurm", type:"Creature — Wurm", o:"Trample", mc:"{4}{G}{G}", cmc:6, pw:7, tg:7, img:null}), newCard({n:"Swords", type:"Instant", o:"Exile target creature. Its controller gains life equal to its power.", mc:"{W}", cmc:1, img:null})]');
    await resolveKi('Spellseeker');
    check(ev('BOT.hand.some(c => c.n === "Swords")'), 'Spellseeker: Spontanzauber mit Manawert ≤ 2'); }
  reset(); { mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Drache', 'Creature — Dragon', 'Flying', '{4}{R}{R}', 6, 6, 6); kiCre('Klotz', 4, 4);
    await resolveKi('Fleshbag Marauder');
    check(inGy('Bär') && onBf('Drache') && ev('BOT.gy.some(c => c.n === "Fleshbag Marauder")') && ev('BOT.bf.some(c => c.n === "Klotz")'), 'Fleshbag Marauder: ich opfere den Bären, die KI den Marauder'); }
  reset(); { ev('S.hand = [newCard({n:"Schock", type:"Instant", o:"Shock deals 2 damage to any target.", mc:"{R}", cmc:1, img:null})]; commit()');
    await resolveKi('Plaguecrafter');
    check(ev('S.gy.some(c => c.n === "Schock")'), 'Plaguecrafter: ohne Kreatur werfe ich ab'); }
  reset(); { ev('BOT.gy = [newCard({n:"Swords", type:"Instant", o:"Exile target creature. Its controller gains life equal to its power.", mc:"{W}", cmc:1, img:null}), newCard({n:"Grosser Wurm", type:"Creature — Wurm", o:"Trample", mc:"{4}{G}{G}", cmc:6, pw:7, tg:7, img:null})]');
    await resolveKi('Archaeomancer');
    check(ev('BOT.hand.some(c => c.n === "Swords")') && ev('BOT.gy.some(c => c.n === "Grosser Wurm")'), 'Archaeomancer: holt den Spontanzauber zurück'); }
  reset(); { await resolveKi('Novice Inspector'); check(ev('BOT.bf.some(c => /Clue/.test(c.n))'), 'Novice Inspector: Clue-Token'); }
  reset(); { await resolveKi('Voldaren Epicure'); check(ev('S.life') === 19 && ev('BOT.bf.some(c => /Blood/.test(c.n))'), `Voldaren Epicure: 1 Schaden an mich und Blood-Token (Leben ${ev('S.life')})`); }
  reset(); { mine('Ring', 'Artifact', '{T}: Add {C}{C}.', '{1}', 1); mine('Planet', 'Legendary Artifact', '{T}: Add {C}.', '{4}', 4); mine('Grosser Wurm', 'Creature — Wurm', 'Trample', '{4}{G}{G}', 6, 7, 7);
    const t = tok('Soldat', 1, 1); t.cmc = 0;
    await resolveKi('Skyclave Apparition');
    check(ev('S.ex.some(c => c.n === "Planet" || c.n === "Ring")') && onBf('Grosser Wurm') && onBf('Soldat'), `Skyclave Apparition: verbannt eine Karte mit Manawert ≤ 4, kein Spielstein (Exil ${ev('S.ex.map(c => c.n).join(",")')})`); }

  // 14: Animate Dead der KI
  reset(); { lands(2, 'Basic Land — Swamp'); real('Animate Dead'); ev('BOT.gy = [newCard({n:"Griselbrand", type:"Legendary Creature — Demon", o:"Flying, lifelink", mc:"{4}{B}{B}{B}{B}", cmc:8, pw:7, tg:7, img:null})]');
    ev('withBot("bot", () => heurMain2())'); await wait(30);
    const g = ev('BOT.bf.find(c => c.n === "Griselbrand")'), a = ev('BOT.bf.find(c => c.n === "Animate Dead")');
    check(!!g && !!a && a.eq === g.u, 'Animate Dead: Griselbrand kommt zurück, Aura angelegt');
    check(g && ev('power')(g) === 6, `Animate Dead: -1/-0 (Stärke ${g && ev('power')(g)})`); }
  reset(); { lands(2, 'Basic Land — Swamp'); real('Animate Dead');
    ev('withBot("bot", () => heurMain2())'); await wait(30);
    check(ev('BOT.hand.some(c => c.n === "Animate Dead")'), 'Animate Dead: ohne Ziel im Friedhof bleibt er auf der Hand'); }

  // 15: Craterhoof Behemoth, Gray Merchant, Malakir Bloodwitch, Champion of Dusk
  reset(); { kiCre('A', 1, 1); kiCre('B', 2, 2); await resolveKi('Craterhoof Behemoth');
    const a = ev('BOT.bf.find(c => c.n === "A")'), h = ev('BOT.bf.find(c => c.n === "Craterhoof Behemoth")');
    check(ev('power')(a) === 4 && ev('kwHas')(a, 'trample') && ev('kwHas')(h, 'trample'), `Craterhoof: +3/+3 und Trampelschaden für alle (A ${ev('power')(a)})`);
    ev('withBot("bot", () => botClearEot())');
    check(ev('power')(a) === 1, `Craterhoof: am Zugende wieder weg (${ev('power')(a)})`); }
  reset(); { kiCre('Schwarz', 2, 2, {mc:'{1}{B}{B}', cmc:3}); await resolveKi('Gray Merchant of Asphodel');
    check(ev('S.life') === 16 && ev('BOT.life') === 24, `Gray Merchant: Hingabe 4 (Leben ${ev('S.life')}/${ev('BOT.life')})`); }
  reset(); { kiCre('Vampir', 2, 2, {type:'Creature — Vampire'}); await resolveKi('Malakir Bloodwitch');
    check(ev('S.life') === 18 && ev('BOT.life') === 22, `Malakir Bloodwitch: zwei Vampire (Leben ${ev('S.life')}/${ev('BOT.life')})`); }
  reset(); { lib(5); kiCre('Vampir', 2, 2, {type:'Creature — Vampire'}); await resolveKi('Champion of Dusk');
    check(ev('BOT.hand.length') === 2 && ev('BOT.life') === 18, `Champion of Dusk: zieht 2, verliert 2 (Hand ${ev('BOT.hand.length')}, Leben ${ev('BOT.life')})`); }

  // 16: Angriffs-Auslöser der KI (nur, wenn sie mich angreift)
  reset(); { lib(5); mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); ev('S.hand = [newCard({n:"Wald", type:"Basic Land — Forest", o:"", img:null})]; commit()');
    w.__a = ev('newCard')({...OD['Archon of Cruelty'], pw:6, tg:6, img:null}); ev('BOT.bf.push(window.__a)');
    w.__h = ev('newCard')({n:'Herold', type:'Creature — Human Knight', o:'Whenever this creature attacks, put a +1/+1 counter on it.', mc:'{2}{W}', cmc:3, pw:3, tg:2, img:null}); ev('BOT.bf.push(window.__h)');
    w.__k = ev('newCard')({...OD['Two-Headed Hellkite'], pw:4, tg:4, img:null}); ev('BOT.bf.push(window.__k)');
    ev('withBot("bot", () => botAtkTriggers([window.__a, window.__h, window.__k]))');
    check(inGy('Bär') && inGy('Wald') && ev('S.life') === 17, `Angriff Archon of Cruelty: opfern, abwerfen, 3 Leben (Leben ${ev('S.life')})`);
    check(ev('window.__h.c') === 1, 'Angriff Herold: +1/+1-Marke');
    check(ev('BOT.hand.length') === 3, `Angriff: Archon zieht 1, Two-Headed Hellkite zieht 2 (Hand ${ev('BOT.hand.length')})`); }

  // 17: Overlord of the Balemurk, Teval, Six, Phlage
  reset(); { ev('BOT.library = [newCard({n:"Insel", type:"Basic Land — Island", o:"", img:null}), newCard({n:"Grosser Wurm", type:"Creature — Wurm", o:"Trample", mc:"{4}{G}{G}", cmc:6, pw:7, tg:7, img:null}), newCard({n:"Avatar X", type:"Creature — Avatar", o:"", mc:"{9}", cmc:9, pw:9, tg:9, img:null}), newCard({n:"Insel 2", type:"Basic Land — Island", o:"", img:null}), newCard({n:"Insel 3", type:"Basic Land — Island", o:"", img:null})]');
    await resolveKi('Overlord of the Balemurk');
    check(ev('BOT.hand.some(c => c.n === "Grosser Wurm")') && ev('BOT.gy.some(c => c.n === "Avatar X")') && ev('BOT.library.length') === 1, `Overlord: mahlt 4, Wurm zurück, kein Avatar (Hand ${ev('BOT.hand.map(c => c.n).join(",")')})`); }
  reset(); { ev('BOT.library = [newCard({n:"Wald", type:"Basic Land — Forest", o:"", img:null}), newCard({n:"Bär", type:"Creature — Bear", o:"", mc:"{1}{G}", cmc:2, pw:2, tg:2, img:null}), newCard({n:"Bär 2", type:"Creature — Bear", o:"", mc:"{1}{G}", cmc:2, pw:2, tg:2, img:null})]');
    w.__t = ev('newCard')({...OD['Teval, the Balanced Scale'], pw:4, tg:4, img:null}); ev('BOT.bf.push(window.__t)'); ev('withBot("bot", () => botAtkTriggers([window.__t]))');
    check(ev('BOT.bf.some(c => c.n === "Wald" && c.tap)'), 'Teval: mahlt 3, Wald getappt ins Spiel'); }
  reset(); { mine('Troll', 'Creature — Troll', 'Trample', '{2}{G}', 3, 3, 3); await resolveKi("Phlage, Titan of Fire's Fury");
    check(inGy('Troll') && ev('BOT.life') === 23 && ev('BOT.gy.some(c => /^Phlage/.test(c.n))'), `Phlage: tötet den Troll, KI +3 Leben, Phlage geopfert (Leben ${ev('BOT.life')})`); }
  reset(); { await resolveKi("Phlage, Titan of Fire's Fury"); check(ev('S.life') === 17, `Phlage: ohne Ziel 3 Schaden an mich (Leben ${ev('S.life')})`); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK');
  process.exit(0);
})();
