// KI verbessern (22.12.2026): Charismatic Conqueror der KI – meine/fremde Artefakte und Kreaturen, die ungetappt eintreten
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
  const PL = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_planes.json'), 'utf8')).map(([n, type, o]) => [n, {n, type, o}]));
  const chaos = n => { w.__p = ev('newCard')({...PL[n], img:null}); const t = PL[n].o.split('\n').map(l => l.trim().replace(/^[^—]{1,40} — /, '')).find(l => /^Whenever chaos ensues, /i.test(l)).replace(/^Whenever chaos ensues, /i, '').replace(/ ?\([^)]*\)/g, ''); return W(`planeBotFx(window.__p, ${JSON.stringify(t)})`); };
  const kr = (n, pw, tg, type = 'Creature — Bear', o = '') => { w.__k = ev('newCard')({n, type, o, mc:'{2}', cmc:2, pw, tg, img:null}); ev('BOT.bf.push(window.__k)'); return w.__k; };
  const myTurn = n => ev(`TURN = {active:me.id, n:${n}, starter:BOT_ID, phase:3}; commit()`);
  const click = async t => { const b = [...d.querySelectorAll('#modalBox button')].find(b => b.textContent.trim().startsWith(t)); if(b){ b.click(); await wait(40); } return !!b; };
  const vamps = (id = 'bot') => ev(`BOTS[${JSON.stringify(id)}].bf.filter(c => c.tok && /Vampire/.test(c.type || c.n))`);
  const enterMine = async (n, type, tap = false) => { w.__h = ev('newCard')({n, type, o:'', mc:'{1}', cmc:1, pw:1, tg:1, img:null}); if(tap) w.__h.tap = true; ev('S.hand.push(window.__h); moveCard(window.__h.u, "bf")'); await wait(60); return w.__h; };
  // 1: meine Kreatur tritt ungetappt ein, ich tappe nicht → Vampir-Token
  reset(); myTurn(40); realHand('Charismatic Conqueror'); ev('BOT.bf.push(BOT.hand.pop()); botChanged()');
  await enterMine('Elf', 'Creature — Elf');
  check(!d.querySelector('#modal').hidden && /tappen/.test(d.querySelector('#modalBox').textContent), 'Charismatic Conqueror: Frage «tappen?» bei meiner Kreatur');
  await click('Nein'); await wait(40);
  const v = vamps(); check(v.length === 1 && w.eval('(c => kwHas(c, "lifelink"))')(v[0]) && v[0].pw === 1, `ich tappe nicht → 1/1-Vampir mit Lebensverknüpfung für die KI (${v.length})`);
  // 2: ich tappe → kein Token
  reset(); myTurn(41); realHand('Charismatic Conqueror'); ev('BOT.bf.push(BOT.hand.pop()); botChanged()');
  const a = await enterMine('Stein', 'Artifact'); await click('Ja'); await wait(40);
  check(a.tap === true && vamps().length === 0, 'ich tappe mein Artefakt → kein Token');
  // 3: getappt eingetreten → kein Auslöser; Länder lösen nicht aus
  reset(); myTurn(42); realHand('Charismatic Conqueror'); ev('BOT.bf.push(BOT.hand.pop()); botChanged()');
  await enterMine('Schläfer', 'Creature — Elf', true); await enterMine('Wald', 'Basic Land — Forest');
  check(d.querySelector('#modal').hidden && vamps().length === 0, 'getappt eingetreten oder Land: kein Auslöser');
  // 4: eine andere KI – Kreatur (tappt nicht → Token), Artefakt ohne {T} (tappt)
  reset(); ev('startBot("Zwei", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})), "bot2")'); ev('useBot("bot"); injectBot(); commit()'); await wait(30);
  realHand('Charismatic Conqueror'); ev('BOT.bf.push(BOT.hand.pop()); botChanged()'); ev('TURN = {active:"bot2", n:50, starter:BOT_ID, phase:3}');
  ev('withBot("bot2", () => { botScan(); botChanged(); }); commit()'); await wait(40); ev('withBot("bot2", () => { BOT.bf.push(newCard({n:"Bär2", type:"Creature — Bear", o:"", pw:2, tg:2, img:null})); botScan(); botChanged(); }); commit()'); await wait(80);
  check(vamps().length === 1, `KI 2: Kreatur tritt ein, KI 2 tappt nicht → KI 1 erhält einen Vampir (${vamps().length})`);
  ev('withBot("bot2", () => { BOT.bf.push(newCard({n:"Kugel", type:"Artifact", o:"Whenever a player draws a card, you gain 1 life.", img:null})); botScan(); botChanged(); }); commit()'); await wait(80);
  check(vamps().length === 1 && ev('BOTS.bot2.bf.find(c => c.n === "Kugel").tap') === true, 'KI 2: Artefakt ohne {T} wird getappt, kein weiterer Vampir');
  check(vamps('bot2').length === 0, 'KI 2 erhält selbst nichts');

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
