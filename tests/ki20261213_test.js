// KI verbessern (13.12.2026): weitere Brettwischer, Removal, gezählter Brand u. a. Kartentext aus oracle_decks.json (Scryfall).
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
  const myGy = re => ev(`S.gy.filter(c => ${re}.test(c.n)).length`);

  // 1: Dusk – meine 3/3 und 4/4 sterben, mein 2/2 und der KI-1/1 bleiben
  reset(); { lands(4, 'Basic Land — Plains'); real('Dusk // Dawn');
    mine('Troll', 'Creature — Troll', '', '{2}{G}', 3, 3, 3); mine('Wurm', 'Creature — Wurm', '', '{3}{G}', 4, 4, 4); mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); kiCre('KI-Wicht', 1, 1);
    ev('withBot("bot", () => botWrath())'); await wait(50);
    check(myGy('/Troll|Wurm/') === 2 && ev('S.bf.some(c => c.n === "Bär")'), `Dusk: Kreaturen mit Stärke 3+ zerstört (${ev('S.gy.map(c => c.n).join(",")')})`);
    check(ev('BOT.bf.some(c => c.n === "KI-Wicht")'), 'Dusk: KI-1/1 bleibt'); }

  // 2: The Battle of Bywater – Food-Token für jede eigene Kreatur
  reset(); { lands(3, 'Basic Land — Plains'); real('The Battle of Bywater');
    mine('Troll', 'Creature — Troll', '', '{2}{G}', 3, 3, 3); mine('Wurm', 'Creature — Wurm', '', '{3}{G}', 4, 4, 4); kiCre('KI-Wicht', 1, 1); kiCre('KI-Wicht2', 2, 2);
    ev('withBot("bot", () => botWrath())'); await wait(50);
    check(myGy('/Troll|Wurm/') === 2, 'Battle of Bywater: beide meiner grossen Kreaturen zerstört');
    check(ev('BOT.bf.filter(c => /Food/.test(c.n)).length') === 2, `Battle of Bywater: 2 Food-Token (${ev('BOT.bf.map(c => c.n).join(",")')})`); }

  // 3: Arms of Hadar – nur meine Kreaturen, KI-2/2 überlebt
  reset(); { lands(4, 'Basic Land — Swamp'); real('Arms of Hadar');
    mine('Bär A', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Bär B', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Elf', 'Creature — Elf', '', '{G}', 1, 1, 1); kiCre('KI-Bär', 2, 2);
    ev('withBot("bot", () => botWrath())'); await wait(50);
    check(myGy('/Bär|Elf/') === 3, `Arms of Hadar: meine drei Kreaturen tot (${ev('S.gy.map(c => c.n).join(",")')})`);
    check(ev('BOT.bf.some(c => c.n === "KI-Bär")'), 'Arms of Hadar: KI-Bär überlebt'); }

  // 4: Whipflare – Artefaktkreatur überlebt
  reset(); { lands(2, 'Basic Land — Mountain'); real('Whipflare');
    mine('Bär A', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Bär B', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Golem', 'Artifact Creature — Golem', '', '{2}', 2, 2, 2); mine('Bär C', 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    ev('withBot("bot", () => botWrath())'); await wait(50);
    check(myGy('/Bär/') === 3 && ev('S.bf.some(c => c.n === "Golem")'), `Whipflare: Bären tot, Golem lebt (${ev('S.gy.map(c => c.n).join(",")')})`); }

  // 5: Glistening Deluge – grüne 3/3 sterben, schwarze 2/2 nicht
  reset(); { lands(3, 'Basic Land — Swamp'); real('Glistening Deluge');
    mine('Troll A', 'Creature — Troll', '', '{2}{G}', 3, 3, 3); mine('Troll B', 'Creature — Troll', '', '{2}{G}', 3, 3, 3); mine('Ritter', 'Creature — Knight', '', '{1}{B}', 2, 2, 2);
    ev('withBot("bot", () => botWrath())'); await wait(50);
    check(myGy('/Troll/') === 2 && ev('S.bf.some(c => c.n === "Ritter")'), `Glistening Deluge: grüne 3/3 tot, schwarzer 2/2 lebt (${ev('S.gy.map(c => c.n).join(",")')})`); }

  // 6: Swirling Sandstorm – nur mit Threshold, Flieger überleben
  reset(); { lands(4, 'Basic Land — Mountain'); real('Swirling Sandstorm');
    mine('Troll A', 'Creature — Troll', '', '{2}{G}', 3, 3, 3); mine('Troll B', 'Creature — Troll', '', '{2}{G}', 3, 3, 3); mine('Vogel', 'Creature — Bird', 'Flying', '{1}{W}', 2, 2, 2);
    check(!ev('withBot("bot", () => wipeOf(BOT.hand[0]))'), 'Swirling Sandstorm: ohne Threshold kein Brettwischer');
    for(let i = 0; i < 7; i++) ev('BOT.gy.push(newCard({n:"Staub", type:"Sorcery", o:"", img:null}))');
    ev('withBot("bot", () => botWrath())'); await wait(50);
    check(myGy('/Troll/') === 2 && ev('S.bf.some(c => c.n === "Vogel")'), `Swirling Sandstorm: Trolle tot, Vogel lebt (${ev('S.gy.map(c => c.n).join(",")')})`); }

  // 7: Massacre (alternative Kosten stören nicht) und Cave-In (auch Schaden an Spielern)
  reset(); { lands(4, 'Basic Land — Swamp'); real('Massacre');
    mine('Bär A', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Bär B', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Bär C', 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    ev('withBot("bot", () => botWrath())'); await wait(50);
    check(myGy('/Bär/') === 3, 'Massacre: alle Bären tot'); }
  reset(); { lands(5, 'Basic Land — Mountain'); real('Cave-In');
    mine('Bär A', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Bär B', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Bär C', 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    ev('withBot("bot", () => botWrath())'); await wait(50);
    check(myGy('/Bär/') === 3 && ev('S.life') === 18 && ev('BOT.life') === 18, `Cave-In: Bären tot, je 2 Schaden (ich ${ev('S.life')}, KI ${ev('BOT.life')})`); }
  reset(); { lands(5, 'Basic Land — Mountain'); real('Cave-In'); ev('BOT.life = 3');
    mine('Bär A', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Bär B', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Bär C', 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    ev('withBot("bot", () => botWrath())'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Cave-In")'), 'Cave-In: bei 3 Leben nicht gewirkt'); }

  // 8: Phyresis Outbreak – Giftmarke, dann -2/-2 bei schon einer Marke
  reset(); { lands(3, 'Basic Land — Swamp'); real('Phyresis Outbreak'); ev('S.poison = 1');
    mine('Bär A', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Bär B', 'Creature — Bear', '', '{1}{G}', 2, 2, 2); mine('Troll', 'Creature — Troll', '', '{2}{G}', 3, 3, 3);
    ev('withBot("bot", () => botWrath())'); await wait(50);
    check(myGy('/Bär/') === 2 && ev('S.bf.some(c => c.n === "Troll")') && ev('S.poison') === 2, `Phyresis Outbreak: 2 Giftmarken, Bären tot, Troll lebt (Gift ${ev('S.poison')})`); }

  // 9: Shoot the Sheriff trifft keinen Outlaw, Cast Down keinen legendären
  reset(); { lands(2, 'Basic Land — Swamp'); const c = real('Shoot the Sheriff');
    mine('Schurke', 'Creature — Human Rogue', '', '{3}{B}', 4, 5, 5); mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    check(ev('withBot("bot", () => removalOf(BOT.hand[0]).not)') === 'outlaw', 'Shoot the Sheriff: erkannt (non-outlaw)');
    ev('withBot("bot", () => heurResolve(BOT.hand[0]))'); await wait(30);
    check(ev('S.bf.some(c => c.n === "Schurke")') && myGy('/Bär/') === 1, `Shoot the Sheriff: Bär statt Schurke zerstört (${ev('S.gy.map(c => c.n).join(",")')})`); }
  reset(); { lands(2, 'Basic Land — Swamp'); real('Cast Down');
    mine('Held', 'Legendary Creature — Human', '', '{3}{W}', 4, 5, 5); mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    ev('withBot("bot", () => heurResolve(BOT.hand[0]))'); await wait(30);
    check(ev('S.bf.some(c => c.n === "Held")') && myGy('/Bär/') === 1, `Cast Down: Bär statt legendärem Held (${ev('S.gy.map(c => c.n).join(",")')})`); }

  // 10: Essence Burn nur gegen schwarz/grün; Soothing of Sméagol nicht auf Token
  reset(); { lands(2, 'Basic Land — Mountain'); real('Essence Burn');
    mine('Engel', 'Creature — Angel', '', '{3}{W}', 4, 4, 4); mine('Troll', 'Creature — Troll', '', '{2}{G}', 3, 3, 3);
    ev('withBot("bot", () => heurResolve(BOT.hand[0]))'); await wait(30);
    check(myGy('/Troll/') === 1 && ev('S.bf.some(c => c.n === "Engel")'), `Essence Burn: grüner Troll statt weissem Engel (${ev('S.gy.map(c => c.n).join(",")')})`); }
  reset(); { lands(2, 'Basic Land — Island'); real('Soothing of Sméagol');
    const r = ev('withBot("bot", () => JSON.stringify(removalOf(BOT.hand[0])))');
    check(r === '{"kind":"bounce","not":"token"}', `Soothing of Sméagol: Zurückschicken ohne Token (${r})`); }

  // 11: Massive Raid – Schaden = Zahl der KI-Kreaturen
  reset(); { lands(3, 'Basic Land — Mountain'); real('Massive Raid'); kiCre('A', 1, 1); kiCre('B', 1, 1); kiCre('C', 1, 1);
    mine('Troll', 'Creature — Troll', '', '{2}{G}', 3, 3, 3);
    check(ev('withBot("bot", () => removalOf(BOT.hand[0]).amount)') === 3, 'Massive Raid: 3 Schaden bei 3 Kreaturen');
    ev('withBot("bot", () => heurResolve(BOT.hand[0]))'); await wait(30);
    check(myGy('/Troll/') === 1, 'Massive Raid: Troll tot'); }

  // 12: Price of Progress – nur, wenn ich mehr nichtstandard Länder habe
  reset(); { lands(2, 'Basic Land — Mountain'); real('Price of Progress');
    for(let i = 0; i < 3; i++) mine('Dual' + i, 'Land — Forest Island', '', '', 0);
    check(ev('withBot("bot", () => burnFace(BOT.hand[0]))') === 6, `Price of Progress: 6 Schaden an mich (${ev('withBot("bot", () => burnFace(BOT.hand[0]))')})`);
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('S.life') === 14 && ev('BOT.gy.some(c => c.n === "Price of Progress")'), `Price of Progress: mit Restmana gewirkt (Leben ${ev('S.life')})`); }
  reset(); { real('Price of Progress'); for(let i = 0; i < 3; i++){ w.__l = ev('newCard')({n:'KIDual' + i, type:'Land — Mountain Swamp', o:'', img:null}); ev('BOT.bf.push(window.__l)'); }
    mine('Dual', 'Land — Forest Island', '', '', 0);
    check(ev('withBot("bot", () => burnFace(BOT.hand[0]))') === 0, 'Price of Progress: nicht, wenn die KI mehr abbekommt'); }

  // 13: Goblin War Strike – Schaden = Goblins der KI
  reset(); { lands(1, 'Basic Land — Mountain'); real('Goblin War Strike');
    for(let i = 0; i < 4; i++){ w.__b = ev('newCard')({n:'Goblin' + i, type:'Creature — Goblin', o:'', mc:'{R}', cmc:1, pw:1, tg:1, img:null}); ev('BOT.bf.push(window.__b)'); }
    check(ev('withBot("bot", () => burnFace(BOT.hand[0]))') === 4, 'Goblin War Strike: 4 Schaden bei 4 Goblins'); }

  // 14: Battle Hymn – R für jede eigene Kreatur macht eine 3-Mana-Kreatur mit 2 Ländern bezahlbar
  const kiHand = (n, mc, cmc, pw, tg, type = 'Creature — Horror') => { w.__h2 = ev('newCard')({n, type, o:'', mc, cmc, pw, tg, img:null}); ev('BOT.hand.push(window.__h2); botChanged()'); return w.__h2; };
  reset(); { lands(2, 'Basic Land — Mountain'); real('Battle Hymn'); kiCre('A', 1, 1); kiCre('B', 1, 1); kiCre('C', 1, 1); kiHand('Drache', '{1}{R}{R}', 3, 4, 4);
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.bf.some(c => c.n === "Drache")') && ev('BOT.gy.some(c => c.n === "Battle Hymn")'), `Battle Hymn: Drache mit dem Ritual gewirkt (${ev('BOT.bf.map(c => c.n).join(",")')})`); }
  reset(); { lands(2, 'Basic Land — Mountain'); real('Battle Hymn'); kiHand('Drache', '{2}{R}{R}', 4, 4, 4);
    check(ev('withBot("bot", () => ritualOf(BOT.hand[0]))') === null, 'Battle Hymn: ohne Kreaturen kein Ritual'); }

  // 15: Brightstone Ritual zählt Goblins auf beiden Seiten
  reset(); { lands(1, 'Basic Land — Mountain'); real('Brightstone Ritual'); w.__b = ev('newCard')({n:'KI-Goblin', type:'Creature — Goblin', o:'', mc:'{R}', cmc:1, pw:1, tg:1, img:null}); ev('BOT.bf.push(window.__b)');
    mine('Mein Goblin', 'Creature — Goblin', '', '{R}', 1, 1, 1); mine('Mein Goblin 2', 'Creature — Goblin Warrior', '', '{R}', 1, 1, 1);
    check(ev('withBot("bot", () => ritualOf(BOT.hand[0]).add.join(""))') === 'RRR', `Brightstone Ritual: RRR bei 3 Goblins (${ev('withBot("bot", () => ritualOf(BOT.hand[0]).add.join(""))')})`); }

  // 16: Culling the Weak opfert ein Token für BBBB
  reset(); { lands(1, 'Basic Land — Swamp'); real('Culling the Weak'); ev('withBot("bot", () => botTokens("1/1 black Rat", 1))'); kiHand('Schrecken', '{2}{B}{B}', 4, 4, 4);
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.bf.some(c => c.n === "Schrecken")') && !ev('BOT.bf.some(c => /Rat/.test(c.n))') && ev('BOT.gy.some(c => c.n === "Culling the Weak")'), `Culling the Weak: Ratte geopfert, Schrecken gewirkt (${ev('BOT.bf.map(c => c.n).join(",")')})`); }
  reset(); { lands(1, 'Basic Land — Swamp'); real('Culling the Weak'); kiHand('Schrecken', '{2}{B}{B}', 4, 4, 4);
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Schrecken")') && ev('BOT.hand.some(c => c.n === "Culling the Weak")'), 'Culling the Weak: ohne Kreatur zum Opfern nichts'); }

  // 17: Elven Ambush / Elvish Promenade – ein Elf-Token pro Elf
  reset(); { lands(4, 'Basic Land — Forest'); real('Elvish Promenade');
    for(let i = 0; i < 3; i++){ w.__b = ev('newCard')({n:'Elf' + i, type:'Creature — Elf Druid', o:'', mc:'{G}', cmc:1, pw:1, tg:1, img:null}); ev('BOT.bf.push(window.__b)'); }
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.bf.filter(c => c.tok && /Elf Warrior/.test(c.type || "")).length') === 3, `Elvish Promenade: 3 Elf-Warrior-Token (${ev('BOT.bf.map(c => c.n).join(",")')})`); }
  reset(); { lands(4, 'Basic Land — Forest'); real('Elven Ambush'); w.__b = ev('newCard')({n:'Elf', type:'Creature — Elf', o:'', mc:'{G}', cmc:1, pw:1, tg:1, img:null}); ev('BOT.bf.push(window.__b)');
    check(ev('withBot("bot", () => tokenSpellOf(BOT.hand[0]).toks[0].n)') === 1, 'Elven Ambush: ein Token bei einem Elf'); }

  // 18: Rally at the Hornburg – zwei Menschen mit Eile; Visionary's Dance und Strike It Rich erkannt
  reset(); { lands(2, 'Basic Land — Mountain'); real('Rally at the Hornburg');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.bf.filter(c => c.tok && /Human Soldier/.test(c.type || "") && !c.sick).length') === 2, `Rally at the Hornburg: 2 Menschen mit Eile (${ev('JSON.stringify(BOT.bf.filter(c => c.tok).map(c => [c.type, c.sick]))')})`); }
  reset(); { real("Visionary's Dance"); real('Strike It Rich');
    check(ev('withBot("bot", () => JSON.stringify(tokenSpellOf(BOT.hand[0]).toks))') === '[{"n":2,"desc":"3/3 blue and red Elemental","extra":"flying"}]', `Visionary's Dance: 2 Elementare mit Fliegen (${ev('withBot("bot", () => JSON.stringify(tokenSpellOf(BOT.hand[0])))')})`);
    check(ev('withBot("bot", () => tokenSpellOf(BOT.hand[1]).toks[0].desc)') === 'Treasure', 'Strike It Rich: Treasure'); }

  // 19: Late to Dinner – Kreatur zurück plus Food
  const gyCre = (n, pw, tg, type = 'Creature — Demon', extra = {}) => { w.__g = ev('newCard')({n, type, o:'', mc:'{4}{B}{B}', cmc:6, pw, tg, img:null, ...extra}); ev('BOT.gy.push(window.__g)'); return w.__g; };
  reset(); { lands(4, 'Basic Land — Plains'); real('Late to Dinner'); gyCre('Dämon', 6, 6);
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.bf.some(c => c.n === "Dämon")') && ev('BOT.bf.some(c => /Food/.test(c.n))'), `Late to Dinner: Dämon zurück und Food (${ev('BOT.bf.map(c => c.n).join(",")')})`); }

  // 20: Goryo's Vengeance – vor dem Kampf, legendär, Eile, am Zugende verbannt; nicht nach dem Kampf
  reset(); { lands(2, 'Basic Land — Swamp'); real("Goryo's Vengeance"); gyCre('Griselbrand', 7, 7, 'Legendary Creature — Demon'); gyCre('Gewöhnlich', 8, 8);
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Goryo\'s Vengeance")'), "Goryo's Vengeance: nicht nach dem Kampf");
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    const g = ev('JSON.stringify((BOT.bf.find(c => c.n === "Griselbrand") || {}).tkw || null)');
    check(g === '["Haste"]', `Goryo's Vengeance: Griselbrand mit Eile im Spiel (${g}; ${ev('BOT.bf.map(c => c.n).join(",")')})`);
    check(ev('BOT.gy.some(c => c.n === "Gewöhnlich")'), "Goryo's Vengeance: nur legendäre");
    ev('withBot("bot", () => botDashEnd())');
    check(ev('BOT.ex.some(c => c.n === "Griselbrand")') && !ev('BOT.bf.some(c => c.n === "Griselbrand")'), "Goryo's Vengeance: am Zugende verbannt"); }

  // 21: Shallow Grave – oberste Kreaturenkarte, nur wenn sie stark genug ist
  reset(); { lands(2, 'Basic Land — Swamp'); real('Shallow Grave'); gyCre('Riese', 7, 7); gyCre('Wicht', 1, 1);
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Shallow Grave")'), 'Shallow Grave: nicht, wenn oben ein Wicht liegt'); }
  reset(); { lands(2, 'Basic Land — Swamp'); real('Shallow Grave'); gyCre('Wicht', 1, 1); gyCre('Riese', 7, 7);
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('BOT.bf.some(c => c.n === "Riese")'), `Shallow Grave: Riese von oben zurück (${ev('BOT.bf.map(c => c.n).join(",")')})`); }

  // 22: Revive the Shire / Unnatural Restoration – beste bleibende Karte auf die Hand
  reset(); { lands(2, 'Basic Land — Forest'); real('Revive the Shire'); gyCre('Dämon', 6, 6); ev('BOT.gy.push(newCard({n:"Wald", type:"Basic Land — Forest", o:"", img:null}))');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Dämon")') && ev('BOT.bf.some(c => /Food/.test(c.n))'), `Revive the Shire: Dämon auf die Hand, Food (${ev('BOT.hand.map(c => c.n).join(",")')})`); }
  reset(); { lands(2, 'Basic Land — Forest'); real('Unnatural Restoration'); gyCre('Dämon', 6, 6); const k = kiCre('Hydra', 2, 2); ev('BOT.bf.find(c => c.n === "Hydra").c = 2'); ev('S.poison = 3');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.bf.find(c => c.n === "Hydra").c') === 3 && ev('S.poison') === 4, `Unnatural Restoration: Proliferate (Hydra ${ev('BOT.bf.find(c => c.n === "Hydra").c')}, Gift ${ev('S.poison')})`); }
  reset(); { lands(2, 'Basic Land — Forest'); real('Revive the Shire'); gyCre('Wicht', 1, 1, 'Creature — Spirit', {mc:'{B}', cmc:1});
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Revive the Shire")'), 'Revive the Shire: nicht für einen Wicht'); }

  // 23: Entomb nur mit Wiederbelebung auf der Hand
  reset(); { lands(4, 'Basic Land — Swamp'); real('Entomb'); real('Reanimate');
    w.__x = ev('newCard')({n:'Archon', type:'Creature — Avatar', o:'Flying', mc:'{5}{W}{W}', cmc:7, pw:7, tg:7, img:null}); ev('BOT.library.unshift(window.__x)');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.gy.some(c => c.n === "Entomb")') && ev('BOT.bf.some(c => c.n === "Archon")'), `Entomb + Reanimate: Archon im Spiel (${ev('BOT.bf.map(c => c.n).join(",")')}; Leben ${ev('BOT.life')})`); }
  reset(); { lands(4, 'Basic Land — Swamp'); real('Entomb');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Entomb")'), 'Entomb: ohne Wiederbelebung nicht'); }

  // 24: All Is Dust – farbige bleibende Karten beider Seiten, farblose bleiben; Blasphemous Edict trifft auch Unzerstörbare
  reset(); { lands(7, 'Basic Land — Swamp'); real('All Is Dust');
    mine('Engel', 'Creature — Angel', '', '{3}{W}', 4, 4, 4); mine('Ritter', 'Creature — Knight', '', '{1}{B}', 2, 3, 3); mine('Ehre', 'Enchantment', 'Creatures you control get +1/+1.', '{2}{W}', 3);
    w.__b = ev('newCard')({n:'Eldrazi', type:'Creature — Eldrazi', o:'', mc:'{6}', cmc:6, pw:6, tg:6, img:null}); ev('BOT.bf.push(window.__b); botChanged()');
    ev('withBot("bot", () => botWrath())'); await wait(50);
    check(myGy('/Engel|Ritter|Ehre/') === 3 && ev('BOT.bf.some(c => c.n === "Eldrazi")'), `All Is Dust: meine farbigen Karten weg, farbloser Eldrazi bleibt (${ev('S.gy.map(c => c.n).join(",")')})`); }
  reset(); { lands(5, 'Basic Land — Swamp'); real('Blasphemous Edict');
    mine('Gott', 'Legendary Enchantment Creature — God', 'Indestructible', '{3}{B}', 4, 5, 5); mine('Ritter', 'Creature — Knight', '', '{1}{B}', 2, 3, 3); mine('Engel', 'Creature — Angel', '', '{3}{W}', 4, 4, 4);
    w.__ind = ev('newCard')({n:'Gott', type:'Legendary Enchantment Creature — God', o:'Indestructible', mc:'{3}{B}', cmc:4, pw:5, tg:5, img:null, kw:['Indestructible']}); ev('S.bf.find(c => c.n === "Gott").kw = ["Indestructible"]; commit()');
    check(ev('withBot("bot", () => !!wipeOf(BOT.hand[0]))'), 'Blasphemous Edict: erkannt (alternative Kosten mit Bedingung stören nicht)');
    ev('withBot("bot", () => botWrath())'); await wait(50);
    check(myGy('/Gott|Ritter|Engel/') === 3, `Blasphemous Edict: alle drei geopfert, auch der unzerstörbare Gott (${ev('S.gy.map(c => c.n).join(",")')})`); }

  // 25: Ultima – Artefakte und Kreaturen zerstört, der KI-Zug endet
  reset(); { lands(5, 'Basic Land — Plains'); real('Ultima');
    mine('Engel', 'Creature — Angel', '', '{3}{W}', 4, 4, 4); mine('Ritter', 'Creature — Knight', '', '{1}{B}', 2, 3, 3); mine('Stein', 'Artifact', '{T}: Add {C}.', '{2}', 2);
    ev('withBot("bot", () => botWrath())'); await wait(50);
    check(myGy('/Engel|Ritter|Stein/') === 3, `Ultima: Kreaturen und Artefakt zerstört (${ev('S.gy.map(c => c.n).join(",")')})`);
    check(ev('BOT.endTurnNow') === 'Ultima', 'Ultima: Zugende vorgemerkt'); ev('delete BOT.endTurnNow'); }

  // 26: Dispatch – mit Metalcraft Removal, sonst tappt es meinen besten Blocker vor dem Kampf
  reset(); { lands(1, 'Basic Land — Plains'); real('Dispatch'); kiCre('KI-Angreifer', 4, 4);
    mine('Wand', 'Creature — Wall', '', '{1}{W}', 2, 0, 5); mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    check(ev('withBot("bot", () => removalOf(BOT.hand[0]))') === null && ev('withBot("bot", () => !!tapSpellOf(BOT.hand[0]))'), 'Dispatch: ohne Metalcraft Tapp-Zauber');
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('S.bf.find(c => c.n === "Wand").tap') === true && !ev('S.bf.find(c => c.n === "Bär").tap'), 'Dispatch: Wand getappt'); }
  reset(); { lands(1, 'Basic Land — Plains'); real('Dispatch'); for(let i = 0; i < 3; i++){ w.__a = ev('newCard')({n:'Ding' + i, type:'Artifact', o:'', mc:'{1}', cmc:1, img:null}); ev('BOT.bf.push(window.__a)'); }
    check(ev('withBot("bot", () => removalOf(BOT.hand[0]).kind)') === 'exile', 'Dispatch: mit Metalcraft Verbannen'); }
  reset(); { lands(1, 'Basic Land — Plains'); real('Dispatch'); mine('Wand', 'Creature — Wall', '', '{1}{W}', 2, 0, 5);
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Dispatch")'), 'Dispatch: ohne eigene Angreifer nicht'); }

  // 27: Sleep of the Dead – bleibt in meinem nächsten Zug getappt
  reset(); { lands(1, 'Basic Land — Island'); real('Sleep of the Dead'); kiCre('KI-Angreifer', 4, 4); mine('Troll', 'Creature — Troll', '', '{2}{G}', 3, 3, 3);
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('S.bf.find(c => c.n === "Troll").tap') === true && ev('S.bf.find(c => c.n === "Troll").sleepUntap') === true, 'Sleep of the Dead: Troll getappt und vorgemerkt');
    ev('TURN = {active:me.id, n:31, starter:BOT_ID, phase:0}; onMyTurnStart()'); await wait(50);
    check(ev('S.bf.find(c => c.n === "Troll").tap') === true && !ev('S.bf.find(c => c.n === "Troll").sleepUntap'), 'Sleep of the Dead: Troll bleibt in meinem Enttappsegment getappt'); }

  // 28: Ultima im ganzen KI-Zug: kein Angriff, kein zweites Hauptsegment
  reset(); { lands(7, 'Basic Land — Plains'); real('Ultima'); ev('BOT.hand.push(newCard({n:"Bär im Zug", type:"Creature — Bear", o:"", mc:"{1}{G}", cmc:2, pw:2, tg:2, img:null}))');
    w.__b = ev('newCard')({n:'KI-Wächter', type:'Artifact Creature — Golem', o:'', mc:'{4}', cmc:4, pw:3, tg:3, img:null}); ev('BOT.bf.push(window.__b); botChanged()');
    mine('Engel', 'Creature — Angel', '', '{3}{W}', 4, 4, 4); mine('Drache', 'Creature — Dragon', '', '{4}{R}', 5, 5, 5); mine('Wurm', 'Creature — Wurm', '', '{3}{G}', 4, 6, 6);
    ev('TURN = {active:BOT_ID, n:30, starter:BOT_ID, phase:0}; BOT.active = true'); const life0 = ev('S.life');
    ev('botTurn()'); await wait(800);
    check(myGy('/Engel|Drache|Wurm/') === 3 && ev('BOT.gy.some(c => c.n === "Ultima")'), `Ultima im Zug: gewirkt (${ev('S.gy.map(c => c.n).join(",")')})`);
    check(ev('S.life') === life0 && !ev('BOT.bf.some(c => c.n === "Bär im Zug")') && !ev('BOT.endTurnNow'), `Ultima im Zug: danach nichts mehr (Leben ${ev('S.life')}, KI-Feld ${ev('BOT.bf.filter(c => !/^Land/.test(c.n)).map(c => c.n).join(",")')})`); }

  // 29: Return to Dust (im eigenen Zug zwei Ziele), Deglamer (in die Bibliothek gemischt), Wear // Tear
  reset(); { lands(4, 'Basic Land — Plains'); real('Return to Dust'); mine('Stein', 'Artifact', '{T}: Add {C}.', '{2}', 2); mine('Ehre', 'Enchantment', 'Creatures you control get +1/+1.', '{2}{W}', 3); mine('Bär', 'Creature — Bear', '', '{1}{G}', 2, 2, 2);
    check(ev('withBot("bot", () => aeRemOf(BOT.hand[0]).n)') === 2, 'Return to Dust: im KI-Zug zwei Ziele');
    ev('withBot("bot", () => heurResolve(BOT.hand[0]))'); await wait(30);
    check(ev('S.ex.filter(c => /Stein|Ehre/.test(c.n)).length') === 2 && ev('S.bf.some(c => c.n === "Bär")'), `Return to Dust: Stein und Ehre verbannt (${ev('S.ex.map(c => c.n).join(",")')})`); }
  reset(); { lands(2, 'Basic Land — Forest'); real('Deglamer'); mine('Ehre', 'Enchantment', 'Creatures you control get +1/+1.', '{2}{W}', 3); const nLib = ev('S.library.length');
    ev('withBot("bot", () => heurResolve(BOT.hand[0]))'); await wait(30);
    check(!ev('S.bf.some(c => c.n === "Ehre")') && ev('S.library.some(c => c.n === "Ehre")') && ev('S.library.length') === nLib + 1, 'Deglamer: Ehre in meine Bibliothek gemischt'); }
  reset(); { real('Wear // Tear');
    check(!!ev('withBot("bot", () => aeRemOf(BOT.hand[0]))'), 'Wear // Tear: Fuse-Zeile stört nicht'); }

  // 30: Pyrokinesis (4 Schaden auf ein Ziel), Galvanic Discharge (3 Schaden)
  reset(); { lands(6, 'Basic Land — Mountain'); real('Pyrokinesis'); mine('Troll', 'Creature — Troll', '', '{2}{G}', 3, 4, 4);
    check(ev('withBot("bot", () => JSON.stringify(removalOf(BOT.hand[0])))') === '{"kind":"damage","amount":4,"face":false,"pw":false}', `Pyrokinesis: 4 Schaden an Kreaturen (${ev('withBot("bot", () => JSON.stringify(removalOf(BOT.hand[0])))')})`);
    ev('withBot("bot", () => heurResolve(BOT.hand[0]))'); await wait(30);
    check(myGy('/Troll/') === 1, 'Pyrokinesis: Troll tot'); }
  reset(); { lands(1, 'Basic Land — Mountain'); real('Galvanic Discharge');
    check(ev('withBot("bot", () => JSON.stringify(removalOf(BOT.hand[0])))') === '{"kind":"damage","amount":3,"pw":true}', `Galvanic Discharge: 3 Schaden (${ev('withBot("bot", () => JSON.stringify(removalOf(BOT.hand[0])))')})`); }

  // 31: Crypt Incursion ab drei Kreaturenkarten in meinem Friedhof
  reset(); { lands(3, 'Basic Land — Swamp'); real('Crypt Incursion');
    for(let i = 0; i < 3; i++){ w.__y = ev('newCard')({n:'Tote' + i, type:'Creature — Zombie', o:'', mc:'{1}{B}', cmc:2, pw:2, tg:2, img:null}); ev('S.gy.push(window.__y)'); }
    ev('S.gy.push(newCard({n:"Spruch", type:"Instant", o:"", img:null}))');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('S.ex.filter(c => /Tote/.test(c.n)).length') === 3 && ev('S.gy.some(c => c.n === "Spruch")') && ev('BOT.life') === 29, `Crypt Incursion: 3 Kreaturen verbannt, 9 Leben (KI ${ev('BOT.life')})`); }
  reset(); { lands(3, 'Basic Land — Swamp'); real('Crypt Incursion'); w.__y = ev('newCard')({n:'Tote', type:'Creature — Zombie', o:'', mc:'{1}{B}', cmc:2, pw:2, tg:2, img:null}); ev('S.gy.push(window.__y)');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Crypt Incursion")'), 'Crypt Incursion: nicht für eine kleine Kreatur'); }

  // 32: Practiced Offense – Marken auf alle, Doppelschlag für die stärkste, weg am Zugende
  reset(); { lands(3, 'Basic Land — Plains'); real('Practiced Offense'); kiCre('A', 3, 3); kiCre('B', 2, 2);
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('BOT.bf.filter(c => c.c === 1).length') === 2 && ev('JSON.stringify(BOT.bf.find(c => c.n === "A").tkw)') === '["Double strike"]', `Practiced Offense: Marken und Doppelschlag (${ev('JSON.stringify(BOT.bf.filter(c => /^[AB]$/.test(c.n)).map(c => [c.c, c.tkw]))')})`);
    ev('withBot("bot", () => botClearEot())');
    check(ev('JSON.stringify(BOT.bf.find(c => c.n === "A").tkw)') === '[]', 'Practiced Offense: Doppelschlag am Zugende weg'); }
  reset(); { lands(3, 'Basic Land — Plains'); real('Practiced Offense'); kiCre('A', 3, 3);
    ev('withBot("bot", () => heurPrecombat())'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Practiced Offense")'), 'Practiced Offense: nicht mit nur einer Kreatur'); }

  // 33: Roiling Regrowth (Land opfern, zwei Standardländer getappt), Many Partings (Land auf die Hand, Food)
  reset(); { lands(3, 'Basic Land — Forest'); real('Roiling Regrowth'); ev('BOT.library = [newCard({n:"Wald A", type:"Basic Land — Forest", o:"", img:null}), newCard({n:"Insel A", type:"Basic Land — Island", o:"", img:null}), newCard({n:"Bär", type:"Creature — Bear", o:"", img:null})]');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.bf.filter(isLand).length') === 4 && ev('BOT.gy.filter(isLand).length') === 1 && ev('BOT.bf.filter(c => /Wald A|Insel A/.test(c.n) && c.tap).length') === 2, `Roiling Regrowth: ein Land geopfert, zwei getappt ins Spiel (${ev('BOT.bf.map(c => c.n + (c.tap ? "*" : "")).join(",")')})`); }
  reset(); { lands(3, 'Basic Land — Forest'); real('Roiling Regrowth'); ev('BOT.library = [newCard({n:"Wald A", type:"Basic Land — Forest", o:"", img:null})]');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Roiling Regrowth")'), 'Roiling Regrowth: nicht mit nur einem Standardland in der Bibliothek'); }
  reset(); { lands(3, 'Basic Land — Forest'); real('Many Partings'); ev('BOT.library = [newCard({n:"Wald A", type:"Basic Land — Forest", o:"", img:null})]');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Wald A")') && ev('BOT.bf.some(c => /Food/.test(c.n))'), `Many Partings: Wald auf die Hand und Food (${ev('BOT.hand.map(c => c.n).join(",")')})`); }

  // 34: Splendid Reclamation ab zwei Ländern im Friedhof
  reset(); { lands(4, 'Basic Land — Forest'); real('Splendid Reclamation'); for(let i = 0; i < 3; i++) ev(`BOT.gy.push(newCard({n:"Altland${i}", type:"Land", o:"", img:null}))`);
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.bf.filter(c => /Altland/.test(c.n) && c.tap).length') === 3, `Splendid Reclamation: drei Länder getappt zurück (${ev('BOT.bf.map(c => c.n).join(",")')})`); }

  // 35: Feed the Clan nur bei wenig Leben, mit Ferocious 10
  reset(); { lands(2, 'Basic Land — Forest'); real('Feed the Clan');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Feed the Clan")'), 'Feed the Clan: nicht bei 20 Leben'); }
  reset(); { lands(2, 'Basic Land — Forest'); real('Feed the Clan'); ev('BOT.life = 6'); kiCre('Riese', 5, 5);
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.life') === 16, `Feed the Clan: 10 Leben mit Ferocious (${ev('BOT.life')})`); }
  reset(); { real('Weather the Storm'); check(ev('withBot("bot", () => lifeSpellOf(BOT.hand[0]))') === 3, 'Weather the Storm: 3 Leben (ohne Storm-Kopien)'); }

  // 36: Quantum Misalignment – Kopie der besten Kreatur, Rebound ins Exil, im nächsten Zug nochmals
  reset(); { lands(5, 'Basic Land — Island'); real('Quantum Misalignment'); ev('BOT.ex = []'); kiCre('Sphinx', 5, 5, {type:'Legendary Creature — Sphinx', o:'Flying'});
    check(!!ev('withBot("bot", () => copySpellOf(BOT.hand[0]))'), 'Quantum Misalignment: erkannt (Rebound-Zeile stört nicht)');
    ev('withBot("bot", () => botCastHeur(BOT.hand[0], "Test"))'); await wait(30);
    check(ev('BOT.bf.filter(c => c.n === "Sphinx").length') === 2 && ev('BOT.ex.some(c => c.n === "Quantum Misalignment" && c._rebound)'), `Quantum Misalignment: Kopie und Rebound ins Exil (${ev('BOT.ex.map(c => c.n).join(",")')})`);
    ev('withBot("bot", () => botRebound())');
    check(ev('BOT.bf.filter(c => c.n === "Sphinx").length') === 3 && ev('BOT.gy.some(c => c.n === "Quantum Misalignment")') && !ev('BOT.ex.some(c => c.n === "Quantum Misalignment")'), 'Quantum Misalignment: Rebound gratis, danach im Friedhof'); }

  // 37: Winding Way – Kreaturen auf die Hand, Rest in den Friedhof
  reset(); { lands(5, 'Basic Land — Forest'); real('Winding Way');
    ev('BOT.library = ["Bär A","Wald","Bär B","Insel","Bär C"].map(n => newCard(/Bär/.test(n) ? {n, type:"Creature — Bear", o:"", mc:"{1}{G}", cmc:2, pw:2, tg:2, img:null} : {n, type:"Basic Land — Forest", o:"", img:null}))');
    ev('withBot("bot", () => heurResolve(BOT.hand[0]))'); await wait(30);
    check(ev('BOT.hand.filter(c => /Bär/.test(c.n)).length') === 2 && ev('BOT.gy.filter(c => /Wald|Insel/.test(c.n)).length') === 2 && ev('BOT.library.length') === 1, `Winding Way: zwei Bären auf die Hand, Länder in den Friedhof (${ev('BOT.hand.map(c => c.n).join(",")')})`); }

  // 38: Second Harvest ab drei Token; Pact of the Serpent auf sich selbst
  reset(); { lands(4, 'Basic Land — Forest'); real('Second Harvest'); ev('withBot("bot", () => { botTokens("1/1 green Squirrel", 2); botTokens("Treasure", 1); })');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.bf.filter(c => c.tok).length') === 6, `Second Harvest: sechs Token (${ev('BOT.bf.filter(c => c.tok).map(c => c.n).join(",")')})`); }
  reset(); { ev('BOT.library = Array(20).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:"", img:null}))'); lands(3, 'Basic Land — Swamp'); real('Pact of the Serpent'); for(let i = 0; i < 3; i++) kiCre('Schlange' + i, 1, 1, {type:'Creature — Snake'}); kiCre('Ritter', 2, 2, {type:'Creature — Human Knight'}); const h0 = ev('BOT.hand.length');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.life') === 17 && ev('BOT.gy.some(c => c.n === "Pact of the Serpent")'), `Pact of the Serpent: Schlangen, 3 Karten, 3 Leben (Leben ${ev('BOT.life')}, Hand ${ev('BOT.hand.length')})`); }
  reset(); { lands(3, 'Basic Land — Swamp'); real('Pact of the Serpent'); kiCre('Schlange', 1, 1, {type:'Creature — Snake'});
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Pact of the Serpent")'), 'Pact of the Serpent: nicht für eine Karte'); }
  reset(); { ev('BOT.library = Array(4).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:"", img:null}))'); lands(3, 'Basic Land — Swamp'); real('Pact of the Serpent'); for(let i = 0; i < 3; i++) kiCre('Schlange' + i, 1, 1, {type:'Creature — Snake'});
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Pact of the Serpent")'), 'Pact of the Serpent: nicht bei fast leerer Bibliothek'); }

  // 39: Surgical Extraction – gegen meine Flashback-Karte, alle Exemplare aus Friedhof, Hand und Bibliothek
  reset(); { lands(1, 'Basic Land — Swamp'); real('Surgical Extraction'); ev('S.hand = []; S.library = []');
    const fb = () => ev('newCard')({n:'Mystic Sanctuary-Spruch', type:'Sorcery', o:'Draw two cards.\nFlashback {3}{U}', mc:'{2}{U}', cmc:3, img:null});
    w.__f = fb(); ev('S.gy.push(window.__f)'); w.__f = fb(); ev('S.hand.push(window.__f)'); w.__f = fb(); ev('S.library.push(window.__f)');
    ev('S.gy.push(newCard({n:"Bär", type:"Creature — Bear", o:"", mc:"{1}{G}", cmc:2, pw:2, tg:2, img:null}))'); ev('commit()');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('S.ex.filter(c => /Sanctuary-Spruch/.test(c.n)).length') === 3 && ev('S.gy.some(c => c.n === "Bär")'), `Surgical Extraction: alle drei Exemplare verbannt (${ev('S.ex.map(c => c.n).join(",")')})`); }
  reset(); { lands(1, 'Basic Land — Swamp'); real('Surgical Extraction'); ev('S.gy = [newCard({n:"Bär", type:"Creature — Bear", o:"", mc:"{1}{G}", cmc:2, pw:2, tg:2, img:null})]');
    ev('withBot("bot", () => heurMain2())'); await wait(50);
    check(ev('BOT.hand.some(c => c.n === "Surgical Extraction")'), 'Surgical Extraction: nicht gegen einen Bären'); }

  // 40: Demonic Counsel – ohne Delirium nur Dämonen, mit Delirium jede Karte
  reset(); { real('Demonic Counsel');
    w.__d = ev('newCard')({n:'Dämon', type:'Creature — Demon', o:'', img:null}); w.__z = ev('newCard')({n:'Zauber', type:'Sorcery', o:'', img:null});
    check(ev('withBot("bot", () => { const t = tutorOf(BOT.hand[0]); return t && t.want(window.__d) && !t.want(window.__z); })'), 'Demonic Counsel: ohne Delirium nur Dämonen');
    ['Creature — Bear', 'Instant', 'Sorcery', 'Artifact'].forEach(ty => ev(`BOT.gy.push(newCard({n:"X", type:${JSON.stringify(ty)}, o:"", img:null}))`));
    check(ev('withBot("bot", () => tutorOf(BOT.hand[0]).want(window.__z))'), 'Demonic Counsel: mit Delirium jede Karte'); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK');
  process.exit(0);
})();
