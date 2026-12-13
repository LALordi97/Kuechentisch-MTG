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

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK');
  process.exit(0);
})();
