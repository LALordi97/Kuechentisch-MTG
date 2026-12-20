// KI verbessern (20.12.2026): «At the beginning of each opponent's upkeep» einer KI im Zug einer anderen KI (botQ ophase). Aufbau aus multibot_test.js.
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const C = (n, type, o, x = {}) => ev('newCard')({n, type, o, img:null, ...x});
const click = async t => { const b = [...d.querySelectorAll('#modalBox button')].find(b => b.textContent.trim().startsWith(t)); if(b){ b.click(); await wait(30); } return !!b; };
const btns = () => [...d.querySelectorAll('#modalBox button')].map(b => b.textContent.trim());
const TITLES = [];
const confirmBlocks = async () => { for(let i = 0; i < 12; i++){ const h = d.querySelector('#modalBox h2'); if(h && /greift an/.test(h.textContent) && !$('#modal').hidden && !TITLES.includes(h.textContent)) TITLES.push(h.textContent); const b = [...d.querySelectorAll('#modalBox button')].find(b => /Blocker bestätigen|Nicht blocken|Keine Blocker|^Später$/.test(b.textContent)); if(b){ b.click(); await wait(80); } else await wait(80); } };
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()'); ev('LOOK.autoPay = false');
  ev(`META_DECKS.Test=[{n:'Blau',p:'',s:'',l:'20 Island\\n20 Grizzly Bears'},{n:'Rot',p:'',s:'',l:'20 Mountain\\n20 Hill Giant'},{n:'Grün',p:'',s:'',l:'20 Forest\\n20 Llanowar Elves'}]`);
  // Kartenabruf ersetzen: Namen → einfache Karten
  ev(`window.fetchCards = async (list) => ({deck: list.flatMap(e => Array(e.qty).fill(0).map(() => ({n:e.name, type: /Island|Mountain|Forest/.test(e.name) ? "Basic Land — " + e.name : "Creature — Bear", o:"", mc: /Island|Mountain|Forest/.test(e.name) ? "" : "{1}", cmc: /Island|Mountain|Forest/.test(e.name) ? 0 : 1, pw:2, tg:2}))), missing:[], netErr:false})`);
  ev('S.deck = Array(40).fill(0).map(() => ({n:"Plains", type:"Basic Land — Plains", o:""})); startGame()'); await wait(30);
  $('#bBot').click(); await wait(20);
  check(!!$('#bCount') && $('#bCount').options.length === 3, 'KI-Dialog: Auswahl «Anzahl KI-Gegner» 1–3');
  $('#bFmt').innerHTML = '<option value="Test">Test</option>'; $('#bFmt').value = 'Test'; $('#bFmt').onchange();
  $('#bCount').value = '3'; $('#bCount').onchange(); await wait(10);
  const sels = [...d.querySelectorAll('#bDecks select')];
  check(sels.length === 3 && sels.map(x => x.value).join() === '0,1,2', 'drei Deck-Auswahlen, verschiedene Decks vorgewählt');
  check(/Deck von KI 2/.test($('#bDecks').textContent), 'Beschriftung «Deck von KI 2»');
  $('#bRestart').checked = false;
  ev('Math.random = (() => { const r = Math.random; return () => 0; })()');   // Auslosung: ich beginne
  $('#bGo').click(); await wait(300);
  check(ev('botIds().join()') === 'bot,bot2,bot3', `drei KI-Gegner aktiv (${ev('botIds().join()')})`);
  check(ev('BOTS.bot.deckName') === 'Blau' && ev('BOTS.bot2.deckName') === 'Rot' && ev('BOTS.bot3.deckName') === 'Grün', 'jede KI spielt ihr eigenes Deck');
  check(ev('["bot","bot2","bot3"].every(id => BOTS[id].hand.length + BOTS[id].library.length === 40)'), 'jede KI hat 40 Karten');
  check(ev('order.filter(isBotId).length') === 3 && /KI 2 · Rot/.test(d.querySelector('#opps').textContent) && /KI 3 · Grün/.test(d.querySelector('#opps').textContent), 'alle drei sitzen sichtbar am Tisch');
  check(ev('TURN.active === me.id'), 'ich beginne');
  // KI verbessern (20.12.2026): Phasen-Ereignisse einer KI erreichen die anderen KI wieder (waren seit 19.12. auskommentiert)
  ev(`BOTS.bot.bf.push(newCard({n:"Wächter", type:"Enchantment", o:"At the beginning of each opponent's upkeep, you gain 1 life.", img:null}))`);
  const l0 = ev('BOTS.bot.life');
  ev('passTurn()');
  let saw2 = false; for(let i = 0; i < 80; i++){ await wait(150); if(ev('TURN.active') === 'bot2') saw2 = true; await confirmBlocks(); if(saw2 && ev('TURN.active') !== 'bot2') break; }
  check(saw2, 'KI 2 war am Zug');
  check(ev('BOTS.bot.life') >= l0 + 1, `«each opponent's upkeep» der KI 1 löst im Zug der KI 2 aus (Leben ${l0} → ${ev('BOTS.bot.life')})`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
