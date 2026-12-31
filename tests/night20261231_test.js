// Nacht 31.12.2026: River Kelpie «this creature or another permanent enters from a graveyard» – auch bleibende Karten der Gegner (oppBoardScan) und für die KI
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const open = () => !$('#modal').hidden;
const click = async t => { const b = [...d.querySelectorAll('#modalBox button')].find(b => b.textContent.trim().startsWith(t)); if(b){ b.click(); await wait(40); } return !!b; };
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()'); ev('LOOK.autoPay = false');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  ev('BOTS.bot2 = Object.assign(freshBot(), {active:true, deckName:"Zwei", library:Array(20).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""}))}); botChanged()');
  const drain = async () => { for(let i = 0; i < 8 && open(); i++){ if(!(await click('Weiter')) && !(await click('Ja')) && !(await click('OK'))) break; await wait(60); } };
  const C = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_decks.json'), 'utf8')).map(x => [x[0], x]));
  const mk = (n, pw, tg) => { const x = C[n]; return ev('newCard')({n:x[0], type:x[1], o:x[2], mc:x[3], cmc:x[4], pw, tg, img:null}); };
  const reset = () => ev('S.bf = []; S.hand = []; S.gy = []; S.ex = []; S.life = 20; S.library = Array(20).fill(0).map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""})); ["bot", "bot2"].forEach(id => { BOTS[id].bf = []; BOTS[id].hand = []; BOTS[id].gy = []; BOTS[id].cz = []; BOTS[id].life = 20; BOTS[id].library = Array(20).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""})); }); TURN = {active:"bot", n:5, starter:me.id, phase:2}; botChanged(); commit()');
  const bear = n => `newCard({n:"${n}", type:"Creature — Bear", o:"", pw:2, tg:2})`;
  const settle = async () => { await wait(400); await drain(); await wait(200); await drain(); };
  // ich mit River Kelpie: die KI holt eine Kreatur aus ihrem Friedhof ins Spiel → ich ziehe
  reset(); w.__k = mk('River Kelpie', 3, 3); ev('S.bf.push(window.__k); commit()'); await settle();
  ev(`withBot("bot", () => { window.__g = ${bear("KI-Bär")}; BOT.gy.push(window.__g); botChanged(); }); commit()`); await settle();
  ev(`withBot("bot", () => { botPutBf(window.__g, window.__g, BOT.gy); botChanged(); }); commit()`); await settle();
  check(ev('S.hand.length') === 1, `River Kelpie: KI-Kreatur kommt aus dem Friedhof ins Spiel → ich ziehe (Hand ${ev('S.hand.length')})`);
  ev(`withBot("bot", () => { window.__h = ${bear("KI-Bär2")}; BOT.hand.push(window.__h); botChanged(); }); commit()`); await settle();
  ev(`withBot("bot", () => { botPutBf(window.__h, window.__h, BOT.hand); botChanged(); }); commit()`); await settle();
  check(ev('S.hand.length') === 1, `River Kelpie: KI-Kreatur aus der Hand ins Spiel → nichts (Hand ${ev('S.hand.length')})`);
  // meine eigene weiterhin
  ev(`TURN.active = me.id; window.__m = ${bear("Mein Bär")}; S.gy.push(window.__m); commit(); moveCard(window.__m.u, "bf")`); await settle();
  check(ev('S.hand.length') === 2, `River Kelpie: meine Kreatur aus dem Friedhof → ich ziehe (Hand ${ev('S.hand.length')})`);
  // KI mit River Kelpie: meine Kreatur aus dem Friedhof → KI zieht; aus der Hand nicht
  reset(); w.__r = mk('River Kelpie', 3, 3); ev('BOTS.bot.bf.push(window.__r); botChanged(); commit()'); await settle();
  const kh = () => ev('BOTS.bot.hand.length');
  ev(`TURN.active = me.id; window.__m = ${bear("Mein Bär")}; S.gy.push(window.__m); commit(); moveCard(window.__m.u, "bf")`); await settle();
  check(kh() === 1, `KI-Kelpie: meine Kreatur aus dem Friedhof → KI zieht (KI-Hand ${kh()})`);
  ev(`window.__n = ${bear("Mein Bär2")}; S.hand.push(window.__n); commit(); moveCard(window.__n.u, "bf")`); await settle();
  check(kh() === 1, `KI-Kelpie: meine Kreatur aus der Hand → nichts (KI-Hand ${kh()})`);
  // KI mit River Kelpie: eigene Kreatur aus dem Friedhof → KI zieht
  ev(`useBot("bot"); window.__g = ${bear("KI-Bär")}; BOT.gy.push(window.__g); botScan(); botPutBf(window.__g, window.__g, BOT.gy); botScan(); botChanged(); commit()`); await settle();
  check(kh() === 2, `KI-Kelpie: eigene Kreatur aus dem Friedhof → KI zieht (KI-Hand ${kh()})`);
  // andere KI holt aus ihrem Friedhof → KI zieht
  ev(`withBot("bot2", () => { window.__x = ${bear("Bär Zwei")}; BOT.gy.push(window.__x); botChanged(); }); commit()`); await settle();
  ev(`withBot("bot2", () => { botPutBf(window.__x, window.__x, BOT.gy); botChanged(); }); commit()`); await settle();
  check(kh() === 3, `KI-Kelpie: andere KI holt eine Kreatur aus ihrem Friedhof → KI zieht (KI-Hand ${kh()})`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
