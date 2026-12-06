// KI verbessern (06.12.2026): Geschwindigkeit der KI (botSpeedStart, botSpeedUp, botSpeedKw) und Dash/Blitz der KI (botDashCast, botDashEnd)
// Kartentext Burnout Bashtronaut aus night20261205_cards.json (Scryfall); Dash/Blitz mit Testkarten nur mit dem Schlüsselwort
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const T5 = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'night20261205_cards.json'), 'utf8')).map(([n, type, o, mc, cmc]) => [n, {n, type, o, mc, cmc}]));
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  const reset = () => { ev('BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.life = 20; BOT.speed = 0; BOT.speedKey = null; BOT.dashBack = []; S.bf = []; S.hand = []; S.life = 20; TURN = {active:BOT_ID, n:30, starter:BOT_ID, phase:2}; botChanged(); commit()'); };
  const land = n => { w.__l = ev('newCard')({n, type:'Basic Land — Mountain', o:'', img:null}); ev('BOT.bf.push(window.__l)'); };
  const hand = (n, o, pw, tg, mc, cmc) => { w.__h = ev('newCard')({n, type:'Creature — Goblin', o, pw, tg, mc, cmc, img:null}); ev('BOT.hand.push(window.__h); botChanged()'); return w.__h; };
  const atk = () => ev('withBot("bot", () => botChooseAttackers().map(c => c.n))');

  // 1: Start your engines! bei der KI, Geschwindigkeit steigt einmal pro KI-Zug, Max speed gibt Doppelschlag
  reset(); { if(!T5['Burnout Bashtronaut']) throw new Error('Burnout Bashtronaut fehlt');
    w.__bb = ev('newCard')({...T5['Burnout Bashtronaut'], pw:2, tg:1, img:null}); ev('BOT.bf.push(window.__bb); withBot("bot", () => botEnterState(window.__bb)); botChanged()');
    check(ev('BOT.speed') === 1, `KI: Start your engines! → Geschwindigkeit 1 (${ev('BOT.speed')})`);
    ev('lifeChanged(me.id, -2)'); ev('lifeChanged(me.id, -1)'); check(ev('BOT.speed') === 2, `KI: ich verliere Leben im KI-Zug → 2, nur einmal pro Zug (${ev('BOT.speed')})`);
    ev('TURN = {active:me.id, n:31, starter:BOT_ID, phase:2}'); ev('lifeChanged(BOT_ID, -2)'); check(ev('BOT.speed') === 2, 'KI: Lebensverlust der KI in meinem Zug zählt nicht');
    check(!ev('kwHas(window.__bb, "double strike")'), 'KI: unter Max speed kein Doppelschlag');
    ev('BOT.speed = 4'); check(ev('kwHas(window.__bb, "double strike")'), 'KI: Max speed → Doppelschlag'); }

  // 2: Dash – ohne Eile-Kreatur wirkt die KI eine Dash-Kreatur, greift an, am Zugende zurück auf die Hand
  reset(); { land('Berg1'); land('Berg2'); land('Berg3'); const h = hand('Dasher', 'Dash {1}{R} (You may cast this spell for its dash cost. If you do, it gains haste, and it\'s returned from the battlefield to its owner\'s hand at the beginning of the next end step.)', 3, 2, '{3}{R}', 4);
    ev('withBot("bot", () => heurPrecombat())'); check(ev('BOT.bf').includes(h) && ev('withBot("bot", () => botHaste(window.__h))'), 'Dash: KI wirkt Dasher mit Eile');
    check(atk().includes('Dasher'), 'Dash: greift im selben Zug an');
    ev('withBot("bot", () => botDashEnd())'); check(ev('BOT.hand').includes(h) && !ev('BOT.bf').includes(h), 'Dash: am Zugende zurück auf die Hand'); }
  // 3: Blitz – am Zugende geopfert, KI zieht
  reset(); { land('Berg1'); land('Berg2'); const h = hand('Blitzer', 'Blitz {R}{R} (If you cast this spell for its blitz cost, it gains haste and "When this creature dies, draw a card." Sacrifice it at the beginning of the next end step.)', 4, 2, '{3}{R}', 4);
    ev('BOT.library = Array(5).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""}))');
    ev('withBot("bot", () => heurPrecombat())'); check(ev('BOT.bf').includes(h), 'Blitz: KI wirkt Blitzer');
    const h0 = ev('BOT.hand.length'); ev('withBot("bot", () => botDashEnd())'); check(ev('BOT.gy').includes(h) && ev('BOT.hand.length') === h0 + 1, 'Blitz: geopfert, KI zieht'); }
  // 4: mit normaler Eile-Kreatur kein Dash nötig; ohne Mana kein Dash
  reset(); { land('Berg1'); const h = hand('Dasher', 'Dash {1}{R}', 3, 2, '{3}{R}', 4); ev('withBot("bot", () => heurPrecombat())'); check(!ev('BOT.bf').includes(h), 'Dash: zu wenig Mana – nichts'); }

  // 5: Unearth – Kreatur aus dem Friedhof mit Eile, greift an, am Zugende ins Exil
  reset(); { land('Berg1'); land('Berg2'); w.__u = ev('newCard')({n:'Ausgräber', type:'Creature — Zombie', o:'Unearth {1}{R} ({1}{R}: Return this card from your graveyard to the battlefield. It gains haste. Exile it at the beginning of the next end step or if it would leave the battlefield. Unearth only as a sorcery.)', pw:4, tg:2, mc:'{3}{R}', cmc:4, img:null}); ev('BOT.gy.push(window.__u); botChanged()');
    ev('withBot("bot", () => heurPrecombat())'); check(ev('BOT.bf').includes(w.__u), 'Unearth: KI holt Ausgräber zurück');
    check(atk().includes('Ausgräber'), 'Unearth: greift im selben Zug an');
    ev('withBot("bot", () => botDashEnd())'); check(ev('BOT.ex').some(x => x.n === 'Ausgräber') && !ev('BOT.bf').some(x => x.n === 'Ausgräber'), 'Unearth: am Zugende verbannt'); }
  // 6: Scavenge – Restmana: Marken auf die stärkste eigene Kreatur
  reset(); { for(let i = 0; i < 7; i++){ w.__l = ev('newCard')({n:'Forest', type:'Basic Land — Forest', o:'', img:null}); ev('BOT.bf.push(window.__l)'); } w.__b2 = ev('newCard')({n:'Bär', type:'Creature — Bear', o:'', pw:2, tg:2, img:null}); w.__f2 = ev('newCard')({n:'Flieger', type:'Creature — Bird', o:'Flying', kw:['Flying'], pw:2, tg:2, img:null}); ev('BOT.bf.push(window.__b2, window.__f2)');
    w.__s = ev('newCard')({n:'Krushok', type:'Creature — Beast', o:'Scavenge {5}{G}{G}', pw:4, tg:4, mc:'{3}{G}', cmc:4, img:null}); ev('BOT.gy.push(window.__s); botChanged()');
    ev('withBot("bot", () => botScavenge(0))'); check(w.__f2.c === 4 && ev('BOT.ex').includes(w.__s), `Scavenge: 4 Marken auf den Flieger (${w.__f2.c}, ${w.__b2.c || 0})`); }

  // 7: Flashback – Ziehzauber aus dem Friedhof mit Restmana, danach im Exil
  reset(); { for(let i = 0; i < 4; i++){ w.__l = ev('newCard')({n:'Island', type:'Basic Land — Island', o:'', img:null}); ev('BOT.bf.push(window.__l)'); }
    ev('BOT.library = Array(10).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""}))');
    w.__fb = ev('newCard')({n:'Tiefe Analyse', type:'Sorcery', o:'Target player draws two cards.\nFlashback—{1}{U}, Pay 3 life.', mc:'{3}{U}', cmc:4, img:null});
    w.__fb2 = ev('newCard')({n:'Gedankenblitz', type:'Sorcery', o:'Draw two cards.\nFlashback {3}{U} (You may cast this card from your graveyard for its flashback cost. Then exile it.)', mc:'{2}{U}', cmc:3, img:null});
    ev('BOT.gy.push(window.__fb, window.__fb2); botChanged()'); const h0 = ev('BOT.hand.length');
    ev('withBot("bot", () => botFlashback(0))');
    check(ev('BOT.ex').includes(w.__fb2) && ev('BOT.hand.length') === h0 + 2, `Flashback: Gedankenblitz aus dem Friedhof, 2 Karten, danach im Exil (${ev('BOT.hand.length') - h0})`);
    check(ev('BOT.gy').includes(w.__fb), 'Flashback mit Zusatzkosten (Leben): nicht automatisch'); }
  // 8: Eternalize – 4/4-Zombie-Token
  reset(); { for(let i = 0; i < 6; i++){ w.__l = ev('newCard')({n:'Swamp', type:'Basic Land — Swamp', o:'', img:null}); ev('BOT.bf.push(window.__l)'); }
    w.__et = ev('newCard')({n:'Ewiger', type:'Creature — Human Warrior', o:'Eternalize {4}{B}{B}', pw:2, tg:1, mc:'{1}{B}', cmc:2, img:null}); ev('BOT.gy.push(window.__et); botChanged()');
    ev('withBot("bot", () => botEmbalm(0))'); const t = ev('BOT.bf').find(x => x.tok && x.n === 'Ewiger');
    check(t && ev('power')(t) === 4 && /Zombie/.test(t.type) && ev('BOT.ex').includes(w.__et), `Eternalize: 4/4-Zombie-Token (${t && t.type})`); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
