// KI verbessern (19.12.2026, Paket 3): Morophon, the Boundless der KI – Zauber des gewählten Typs kosten {W}{U}{B}{R}{G} weniger; Silence der KI vor einem wichtigen Zauber. Kartentext aus oracle_decks.json (Scryfall).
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
  const reset = () => { ev('BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.ex = []; BOT.life = 20; S.bf = []; S.hand = []; S.gy = []; S.ex = []; S.life = 20; BOT.turn = 5; BOT.later = []; TURN = {active:BOT_ID, n:30, starter:BOT_ID, phase:2}; botChanged(); commit()'); };
  const lands = (k, type = 'Basic Land — Island') => { for(let i = 0; i < k; i++){ w.__l = ev('newCard')({n:'Land' + i, type, o:'', img:null}); ev('BOT.bf.push(window.__l)'); } };
  const mine = (n, type, o, mc, cmc, pw, tg) => { w.__m = ev('newCard')({n, type, o, mc, cmc, pw, tg, img:null}); ev('S.bf.push(window.__m); commit()'); return w.__m; };
  const W = e => ev(`withBot("bot", () => ${e})`);
  const realHand = n => { w.__h = ev('newCard')({...OD[n], img:null}); ev('BOT.hand.push(window.__h); botChanged()'); return w.__h; };
  const castIt = c => { w.__c = c; const plan = W('castPlan(window.__c)'); w.__p = plan; if(!plan) return false; W('castFromHand(window.__c, window.__p)'); W('heurResolve(window.__c)'); return true; };
  const B = n => ev(`BOT.bf.find(c => c.n === ${JSON.stringify(n)})`);

  // 1: Mockingbird – Manawert bis zum bezahlten Mana, Bird und Fliegen
  const kiReal = (n, x = {}) => { w.__b = ev('newCard')({...OD[n], img:null, ...x}); ev('BOT.bf.push(window.__b)'); return w.__b; };
  const hand = (n, type, mc, cmc, o = '', x = {}) => { w.__h = ev('newCard')({n, type, o, mc, cmc, img:null, ...x}); ev('BOT.hand.push(window.__h)'); return w.__h; };
  const can = c => { w.__c = c; return !!W('castPlan(window.__c)'); };

  // 1: Morophon wählt beim Eintreten einen Typ (Elfen auf der Hand)
  reset(); lands(7, 'Basic Land — Forest'); hand('Elf A', 'Creature — Elf Druid', '{G}', 1); hand('Elf B', 'Creature — Elf Warrior', '{1}{G}', 2); const mo = realHand('Morophon, the Boundless');
  ev('BOT.hand.length'); w.__c = mo; W('botEnterState(window.__c)'); check(mo.chosen === 'Elf', `Morophon wählt Elf (${mo.chosen})`);
  ev('BOT.hand = BOT.hand.filter(c => c !== window.__c); BOT.bf.push(window.__c)');

  // 2: Kosten
  reset(); const m2 = kiReal('Morophon, the Boundless'); m2.chosen = 'Elf'; lands(2, 'Basic Land — Forest');
  const e1 = hand('Elfenkönig', 'Creature — Elf Noble', '{1}{G}{G}', 3, '', {pw:3, tg:3}); check(W('costOf(window.__h)') === '{1}{G}', `Elf {1}{G}{G} kostet nur {1}{G} (${W('costOf(window.__h)')})`); check(can(e1), 'mit zwei Ländern bezahlbar');
  const g1 = hand('Goblin', 'Creature — Goblin', '{1}{R}', 2, '', {pw:2, tg:2}); check(W('costOf(window.__h)') === '{1}{R}', 'anderer Typ kostet voll');
  const e2 = hand('Elfenzauber', 'Kindred Instant — Elf', '{W}{U}{B}{R}{G}', 5, 'Draw a card.'); check(W('costOf(window.__h)') === '', 'Kindred-Zauber mit fünf Farben kostet nichts');
  m2.tap = false; ev('BOT.bf = BOT.bf.filter(c => c.n !== "Morophon, the Boundless")'); w.__h = e1; check(W('costOf(window.__h)') === '{1}{G}{G}', 'ohne Morophon wieder voll');

  // 3: Silence vor einem grossen Zauber
  const sil = async (myHand, big) => { reset(); lands(6, 'Basic Land — Plains'); if(myHand){ w.__x = ev('newCard')({n:'Konter', type:'Instant', o:'Counter target spell.', mc:'{U}{U}', cmc:2, img:null}); ev('S.hand.push(window.__x)'); }
    mine('Insel', 'Basic Land — Island', '', '', 0); realHand('Silence'); if(big) hand('Riese', 'Creature — Giant', '{4}{W}', 5, '', {pw:6, tg:6}); else hand('Bär', 'Creature — Bear', '{1}{W}', 2, '', {pw:2, tg:2});
    ev('S.castLock = null'); W('botSilence()'); await wait(50); return !!ev('S.castLock && S.castLock.all && S.castLock.key === turnKey()'); };
  check(await sil(true, true), 'Silence vor dem Riesen, wenn ich antworten könnte');
  check(ev('BOT.gy.some(c => c.n === "Silence")') && ev('!BOT.hand.some(c => c.n === "Silence")'), 'Silence gewirkt');
  check(!(await sil(false, true)), 'kein Silence, wenn ich keine Karten habe');
  check(!(await sil(true, false)), 'kein Silence für einen kleinen Zauber');

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
