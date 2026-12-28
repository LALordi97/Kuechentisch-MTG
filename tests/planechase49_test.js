// Planechase (28.12.2026, Paket 2): Glimmervoid Basin für mich – Spontanzauber/Hexerei mit einem Ziel wird für jedes andere Ziel kopiert; Chaos: Token-Kopien für alle ausser dem Beherrscher
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const P = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_planes.json'), 'utf8')).map(([n, type, o]) => [n, {n, type, o, img:null, phen:/Phenomenon/.test(type)}]));
const open = () => !$('#modal').hidden;
const click = async t => { const b = [...d.querySelectorAll('#modalBox button')].find(b => b.textContent.trim().startsWith(t)); if(b){ b.click(); await wait(40); } return !!b; };
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()'); ev('LOOK.autoPay = false');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  ev('BOTS.bot2 = Object.assign(freshBot(), {active:true, deckName:"Zwei", library:Array(20).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""}))}); botChanged()');
  const drain = async () => { for(let i = 0; i < 8 && open(); i++){ if(!(await click('Weiter')) && !(await click('Ja')) && !(await click('OK'))) break; await wait(60); } };
  ev('PC.quiet = true');
  const start = (deck, act = 'me.id') => { w.__d = deck; ev(`S.bf = []; S.hand = []; S.gy = []; S.ex = []; S.life = 20; S.pool = emptyPoolObj(); S.library = Array(20).fill(0).map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""})); ["bot", "bot2"].forEach(id => { BOTS[id].bf = []; BOTS[id].hand = []; BOTS[id].gy = []; BOTS[id].life = 20; }); TURN = {active:${act}, n:5, starter:me.id, phase:2}; botChanged(); pcStart(window.__d)`); };
  const card = (n, type, o = '', pw, tg) => ev('newCard')({n, type, o, pw, tg, mc:'{1}', cmc:1, img:null});
  const pickTgt = async (name) => { for(let i = 0; i < 20 && !open(); i++) await wait(100); const b = [...d.querySelectorAll('#modalBox button, #modalBox .card')].find(e => e.textContent.includes(name)); if(b){ b.click(); await wait(150); } return !!b; };
  const PX = "Prahv", GB = "Glimmervoid Basin";
  w.__p = P[GB]; check(ev('planeAuto(window.__p)'), `${GB} gilt als automatisch`);
  const addB = (id, c) => { w.__c = c; ev(`BOTS["${id}"].bf.push(window.__c); botChanged()`); };
  // Mein «Destroy target creature» mit einem Ziel: Kopien für alle anderen Kreaturen
  start([P[GB], P[PX]]); w.__m = card('Elf', 'Creature — Elf', '', 1, 1); ev('S.bf.push(window.__m); commit()');
  addB('bot', card('Oger', 'Creature — Ogre', '', 3, 3)); addB('bot', card('Troll', 'Creature — Troll', '', 2, 2)); addB('bot2', card('Riese', 'Creature — Giant', '', 4, 4));
  w.__s = card('Mord', 'Instant', 'Destroy target creature.'); { const pr = ev('abilSpellResolve')(w.__s); await pickTgt('Oger'); await wait(300); await drain(); await pr; await wait(200); }
  check(ev('BOTS.bot.bf.length') === 0 && ev('BOTS.bot2.bf.length') === 0 && ev('S.bf.length') === 0, `Glimmervoid: alle vier Kreaturen zerstört (KI1 ${ev('BOTS.bot.bf.length')}, KI2 ${ev('BOTS.bot2.bf.length')}, ich ${ev('S.bf.length')})`);
  // Brand «any target»: auch alle Spieler
  start([P[GB], P[PX]]);
  w.__s = card('Feuerstoss', 'Instant', 'Feuerstoss deals 3 damage to any target.'); { const pr = ev('abilSpellResolve')(w.__s); for(let i = 0; i < 20 && !open(); i++) await wait(100); await click('KI · Test'); await wait(300); await drain(); await pr; await wait(300); }
  check(ev('BOTS.bot.life') === 17 && ev('BOTS.bot2.life') === 17 && ev('S.life') === 17, `Glimmervoid: Brand trifft alle drei Spieler (${ev('BOTS.bot.life')}/${ev('BOTS.bot2.life')}/${ev('S.life')})`);
  // Zwei Ziele: keine Kopien
  start([P[GB], P[PX]]); addB('bot', card('Oger', 'Creature — Ogre', '', 3, 3)); addB('bot2', card('Riese', 'Creature — Giant', '', 4, 4)); w.__m = card('Elf', 'Creature — Elf', '', 1, 1); ev('S.bf.push(window.__m); commit()');
  w.__s = card('Doppel', 'Sorcery', 'Destroy target creature. Destroy target creature.');
  { const pr = ev('abilSpellResolve')(w.__s); await pickTgt('Oger'); await wait(200); await pickTgt('Riese'); await wait(300); await drain(); await pr; await wait(200); }
  check(ev('S.bf.length') === 1, `Glimmervoid: Zauber mit zwei Zielen wird nicht kopiert (Elf lebt: ${ev('S.bf.length')})`);
  // Chaos: Ziel ist der Oger von KI 1 → ich und KI 2 erhalten eine Token-Kopie, KI 1 nicht
  start([P[GB], P[PX]]); addB('bot', card('Oger', 'Creature — Ogre', '', 3, 3));
  ev('PC.roll = () => 0; S.pc.rolls = 0'); { const pr = ev('planarRoll()'); await pickTgt('Oger'); await wait(300); await drain(); await pr; await wait(200); }
  check(ev('S.bf.filter(x => x.tok && x.n === "Oger").length') === 1, `Glimmervoid Chaos: ich erhalte eine Token-Kopie des Ogers`);
  check(ev('BOTS.bot2.bf.filter(x => x.tok && x.n === "Oger").length') === 1 && ev('BOTS.bot.bf.length') === 1, `Glimmervoid Chaos: KI 2 erhält eine, KI 1 (Beherrscherin) keine`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
