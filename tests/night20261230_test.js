// Nacht 30.12.2026: Herkunft des Zaubers – River Kelpie («a player casts a spell from a graveyard»), Ghostly Pilferer («from anywhere other than their hand»), für mich und die KI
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
  const spell = 'newCard({n:"Testzauber", type:"Sorcery", o:"You gain 1 life.", mc:"{0}", cmc:0})';
  const botCast = async z => { ev(`useBot("bot"); window.__s = ${spell}; BOT.${z === "cz" ? "cz" : "hand"}.push(window.__s); ${z === "gy" || z === "library" || z === "ex" ? `botCastZ("${z}", () => castFromHand(window.__s, {srcs:[], life:0}))` : 'castFromHand(window.__s, {srcs:[], life:0})'}; useBot("bot")`); await wait(300); await drain(); await wait(200); await drain(); };
  // ich mit River Kelpie: KI wirkt aus dem Friedhof → ich ziehe
  reset(); w.__k = mk('River Kelpie', 3, 3); ev('S.bf.push(window.__k); commit()');
  await botCast("gy"); check(ev('S.hand.length') === 1, `River Kelpie: KI wirkt aus dem Friedhof → ich ziehe (Hand ${ev('S.hand.length')})`);
  await botCast("hand"); check(ev('S.hand.length') === 1, `River Kelpie: KI wirkt aus der Hand → nichts (Hand ${ev('S.hand.length')})`);
  // ich wirke selbst aus dem Friedhof (gratis, Hexerei im Friedhof)
  ev(`TURN.active = me.id; window.__m = ${spell}; S.gy.push(window.__m); commit()`); ev('castFree(window.__m, {exile:true})'); await wait(300); await drain(); await wait(200); await drain();
  check(ev('S.hand.length') === 2, `River Kelpie: ich wirke aus dem Friedhof → ich ziehe (Hand ${ev('S.hand.length')})`);
  ev(`window.__m = ${spell}; S.ex.push(window.__m); commit()`); ev('castFree(window.__m, {})'); await wait(300); await drain(); await wait(200); await drain();
  check(ev('S.hand.length') === 2, `River Kelpie: ich wirke aus dem Exil → nichts (Hand ${ev('S.hand.length')})`);
  // ich mit Ghostly Pilferer
  reset(); w.__p = mk('Ghostly Pilferer', 2, 1); ev('S.bf.push(window.__p); commit()');
  await botCast("hand"); check(ev('S.hand.length') === 0, `Ghostly Pilferer: KI wirkt aus der Hand → nichts (Hand ${ev('S.hand.length')})`);
  await botCast("cz"); check(ev('S.hand.length') === 1, `Ghostly Pilferer: KI wirkt aus der Kommandozone → ich ziehe (Hand ${ev('S.hand.length')})`);
  await botCast("gy"); check(ev('S.hand.length') === 2, `Ghostly Pilferer: KI wirkt aus dem Friedhof → ich ziehe (Hand ${ev('S.hand.length')})`);
  await botCast("library"); check(ev('S.hand.length') === 3, `Ghostly Pilferer: KI wirkt von der Bibliothek → ich ziehe (Hand ${ev('S.hand.length')})`);
  ev(`TURN.active = me.id; window.__m = ${spell}; S.gy.push(window.__m); commit()`); ev('castFree(window.__m, {exile:true})'); await wait(300); await drain();
  check(ev('S.hand.length') === 3, `Ghostly Pilferer: mein eigener Zauber aus dem Friedhof → nichts (Hand ${ev('S.hand.length')})`);
  // KI mit Ghostly Pilferer: ich wirke aus dem Friedhof → KI zieht, aus der Hand nicht
  reset(); w.__q = mk('Ghostly Pilferer', 2, 1); ev('BOTS.bot.bf.push(window.__q); TURN.active = me.id; botChanged(); commit()');
  ev(`window.__m = ${spell}; S.gy.push(window.__m); commit()`); ev('castFree(window.__m, {exile:true})'); await wait(500); await drain();
  check(ev('BOTS.bot.hand.length') === 1, `KI-Pilferer: ich wirke aus dem Friedhof → KI zieht (KI-Hand ${ev('BOTS.bot.hand.length')})`);
  ev(`window.__m = ${spell}; S.hand.push(window.__m); commit()`); ev('play(window.__m.u)'); await wait(500); await drain(); await wait(300); await drain();
  check(ev('BOTS.bot.hand.length') === 1, `KI-Pilferer: ich wirke aus der Hand → nichts (KI-Hand ${ev('BOTS.bot.hand.length')}, Leben ${ev('S.life')}, Hand ${ev('S.hand.length')})`);
  // andere KI wirkt aus dem Friedhof → KI zieht
  ev(`withBot("bot2", () => { window.__s = ${spell}; BOT.hand.push(window.__s); botCastZ("gy", () => castFromHand(window.__s, {srcs:[], life:0})); })`); await wait(500);
  check(ev('BOTS.bot.hand.length') === 2, `KI-Pilferer: andere KI wirkt aus dem Friedhof → KI zieht (KI-Hand ${ev('BOTS.bot.hand.length')})`);
  // KI mit River Kelpie: eigener Zauber aus dem Friedhof zählt auch
  reset(); w.__r = mk('River Kelpie', 3, 3); ev('BOTS.bot.bf.push(window.__r); botChanged(); commit()');
  await botCast("gy"); check(ev('BOTS.bot.hand.length') === 1, `KI-Kelpie: eigener Zauber aus dem Friedhof → KI zieht (KI-Hand ${ev('BOTS.bot.hand.length')})`);
  await botCast("hand"); check(ev('BOTS.bot.hand.length') === 1, `KI-Kelpie: aus der Hand → nichts (KI-Hand ${ev('BOTS.bot.hand.length')})`);
  // River Kelpie, erste Zeile: «this creature or another permanent enters from a graveyard»
  reset(); w.__k = mk('River Kelpie', 3, 3); ev('S.bf.push(window.__k); TURN.active = me.id; window.__g = newCard({n:"Grizzly", type:"Creature — Bear", o:"", pw:2, tg:2}); S.gy.push(window.__g); commit()');
  ev('moveCard(window.__g.u, "bf")'); await wait(400); await drain(); await wait(200); await drain();
  check(ev('S.hand.length') === 1, `River Kelpie: meine Kreatur kommt aus dem Friedhof ins Spiel → ich ziehe (Hand ${ev('S.hand.length')})`);
  ev('S.hand = []; window.__h = newCard({n:"Bär2", type:"Creature — Bear", o:"", pw:2, tg:2}); S.hand.push(window.__h); commit(); moveCard(window.__h.u, "bf")'); await wait(400); await drain();
  check(ev('S.hand.length') === 0, `River Kelpie: aus der Hand ins Spiel → nichts (Hand ${ev('S.hand.length')})`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
