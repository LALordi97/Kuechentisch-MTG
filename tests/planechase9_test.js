// Planechase (22.12.2026): Selesnya Loft Gardens – Token und Marken verdoppelt, Chaos: Länder geben ein Mana mehr (ich und die KI); Norn's Dominion der KI; Sanctum of Serra, Eloren Wilds, «Then planeswalk», Oteclán für mich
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
  const drain = async () => { for(let i = 0; i < 8 && open(); i++){ if(!(await click('Weiter')) && !(await click('Ja')) && !(await click('Abbrechen')) && !(await click('Kein')) && !(await click('Nein'))) break; await wait(60); } };
  ev('PC.quiet = true');
  const LOFT = P['Selesnya Loft Gardens'];
  const start = (deck, act = 'me.id') => { w.__d = deck; ev(`S.bf = []; S.hand = []; S.gy = []; S.life = 20; S.pool = emptyPoolObj(); S.library = Array(20).fill(0).map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""})); S.loft = null; BOT.loft = null; BOT.bf = []; BOT.hand = []; TURN = {active:${act}, n:5, starter:me.id, phase:2}; pcStart(window.__d)`); };
  const roll = async f => { ev(`PC.roll = () => ${f}`); const pr = ev('planarRoll()'); await wait(300); await drain(); const r = await pr; await wait(200); await drain(); return r; };
  w.__p = LOFT; check(ev('planeAuto(window.__p)'), 'Selesnya Loft Gardens gilt als automatisch');
  // Token verdoppelt – ich
  start([LOFT, P['The Fourth Sphere']]); check(ev('S.pc.cur.n') === 'Selesnya Loft Gardens', 'Ebene Selesnya Loft Gardens liegt offen');
  w.__s = ev('newCard')({n:'Quelle', type:'Sorcery', o:'Create two 1/1 white Soldier creature tokens.', img:null});
  ev('runSteps(parseSteps("Create two 1/1 white Soldier creature tokens.", window.__s), window.__s, {})'); await wait(200); await drain();
  check(ev('S.bf.filter(c => c.tok).length') === 4, `meine Token verdoppelt (${ev('S.bf.filter(c => c.tok).length')})`);
  // Marken verdoppelt – ich
  w.__b = ev('newCard')({n:'Bär', type:'Creature — Bear', o:'', pw:2, tg:2, img:null}); ev('S.bf.push(window.__b)');
  check(ev('plusCtrN(window.__b, 1)') === 2, `+1/+1-Marke auf meine Kreatur verdoppelt (${ev('plusCtrN(window.__b, 1)')})`);
  // KI: Token und Marken
  ev('withBot("bot", () => botTokens("1/1 white Soldier", 1))'); check(ev('BOT.bf.filter(c => c.tok).length') === 2, `KI-Token verdoppelt (${ev('BOT.bf.filter(c => c.tok).length')})`);
  w.__k = ev('BOT.bf[0]'); check(ev('withBot("bot", () => botCtrN(2, window.__k))') === 4, 'KI-Marken verdoppelt');
  // ohne Ebene nichts
  ev('S.pc.on = false'); check(ev('withBot("bot", () => botCtrN(2, window.__k))') === 2 && ev('plusCtrN(window.__b, 1)') === 1, 'ohne Planechase keine Verdopplung'); ev('S.pc.on = true');
  // Chaos für mich: Länder geben bis Zugende ein Mana mehr
  start([LOFT, P['The Fourth Sphere']]); w.__f = ev('newCard')({n:'Wald', type:'Basic Land — Forest', o:'', img:null}); ev('S.bf.push(window.__f)');
  check(ev('manaChoices(window.__f).every(o => (o.add || []).length <= 1)'), 'vor dem Chaos: ein Mana');
  { const r = await roll(0); check(r === 'chaos' && ev('loftOn()'), `Chaos: Länder geben mehr Mana (${r})`); }
  check(ev('manaChoices(window.__f).some(o => (o.add || []).length === 2 && o.add[0] === "G" && o.add[1] === "G")'), `Wald gibt {G}{G} (${JSON.stringify(ev('manaChoices(window.__f).map(o => o.add)'))})`);
  ev('TURN.n++'); check(!ev('loftOn()'), 'im nächsten Zug vorbei');
  // Chaos für die KI
  start([LOFT, P['The Fourth Sphere']], 'BOT_ID'); for(let i = 0; i < 3; i++){ w.__l = ev('newCard')({n:'Insel' + i, type:'Basic Land — Island', o:'', img:null}); ev('BOT.bf.push(window.__l)'); }
  const u0 = ev('withBot("bot", () => manaUnits().length)');
  w.__pc = ev('S.pc.cur'); ev('withBot("bot", () => planeBotEvent({kind:"chaos", c:window.__pc}))');
  const u1 = ev('withBot("bot", () => manaUnits().length)'); check(u0 === 3 && u1 === 6, `KI-Chaos: 3 Inseln geben 6 Mana (${u0} → ${u1})`);
  ev('TURN.n++'); check(ev('withBot("bot", () => manaUnits().length)') === 3, 'KI: im nächsten Zug wieder 3');
  // Norn's Dominion der KI: Schicksalsmarke im Chaos, Zerstörung beim Wegwechseln
  const NORN = P["Norn's Dominion"];
  start([NORN, P['The Fourth Sphere']], 'BOT_ID'); ev('S.fate = []');
  const kb = (n, type, pw) => { w.__k = ev('newCard')({n, type, o:'', mc:'{3}', cmc:3, pw, tg:pw, img:null}); ev('BOT.bf.push(window.__k)'); return w.__k; };
  kb('Riese', 'Creature — Giant', 6); kb('Bär', 'Creature — Bear', 2); kb('Insel', 'Basic Land — Island');
  w.__m1 = ev('newCard')({n:'Drache', type:'Creature — Dragon', o:'Flying', mc:'{5}', cmc:5, pw:5, tg:5, img:null}); w.__m2 = ev('newCard')({n:'Wald', type:'Basic Land — Forest', o:'', img:null}); ev('S.bf.push(window.__m1, window.__m2); commit()');
  w.__pc = ev('S.pc.cur'); ev('withBot("bot", () => planeBotEvent({kind:"chaos", c:window.__pc}))');
  check(ev('(S.fate || []).length') === 1 && ev('S.fate[0][0]') === 'bot' && ev('BOT.bf.find(c => c.u === S.fate[0][1]).n') === 'Riese', `Chaos: KI legt die Schicksalsmarke auf den Riesen (${JSON.stringify(ev('S.fate'))})`);
  ev('withBot("bot", () => planeBotEvent({kind:"planeswalkAway", c:window.__pc}))'); await wait(50);
  check(ev('BOT.bf.map(c => c.n).sort().join()') === 'Insel,Riese', `Wegwechseln: Bär zerstört, Riese (Marke) und Land bleiben (${ev('BOT.bf.map(c => c.n).join()')})`);
  check(ev('S.bf.map(c => c.n).join()') === 'Wald' && ev('S.gy.some(c => c.n === "Drache")'), 'mein Drache ohne Marke zerstört, mein Land bleibt');
  check(ev('S.fate.length') === 0, 'alle Schicksalsmarken entfernt');
  // Planechase für mich: Sanctum of Serra, Eloren Wilds, «Then planeswalk», «chaos ensues» als Wirkung (Oteclán)
  ['Sanctum of Serra', 'Eloren Wilds', 'Oteclán', "Norn's Dominion"].forEach(n => { w.__p = P[n]; check(ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  start([P['Sanctum of Serra'], P['The Fourth Sphere']]); ev('S.life = 12');
  { const r = await roll(0); check(r === 'chaos' && ev('S.life') === 20, `Sanctum of Serra: Leben 12 → 20 (${ev('S.life')})`); }
  start([P['Eloren Wilds'], P['The Fourth Sphere']]); ev('BOT.life = 20');
  { ev('PC.roll = () => 0'); const pr = ev('planarRoll()'); await wait(300);
    for(let i = 0; i < 6 && open(); i++){ const tb = [...d.querySelectorAll('#modalBox button')].find(b => /KI|Test/.test(b.textContent)); if(tb){ tb.click(); await wait(60); } else if(!(await click('Weiter')) && !(await click('Ja'))) break; }
    await pr; await wait(100); }
  w.__x = ev('newCard')({n:'Blitz', type:'Instant', o:'', mc:'{R}', cmc:1, img:null});
  check(ev('S.pc.noCast') === 'bot' && ev('withBot("bot", () => botCastLocked(window.__x))'), `Eloren Wilds: die KI kann keine Zauber wirken (${ev('S.pc.noCast')})`);
  await (async () => { const pr = ev('planeswalk()'); await wait(200); await drain(); await pr; })(); check(!ev('S.pc.noCast') && !ev('withBot("bot", () => botCastLocked(window.__x))'), 'nach dem Ebenenwechsel wieder frei');
  const TEST = {n:'Testebene', type:'Plane — Test', o:'Whenever chaos ensues, you gain 2 life. Then planeswalk.', img:null};
  start([TEST, P['The Fourth Sphere'], P['Sanctum of Serra']]); ev('S.life = 10');
  { const r = await roll(0); check(r === 'chaos' && ev('S.life') === 12 && ev('S.pc.cur.n') === 'The Fourth Sphere', `«Then planeswalk»: 2 Leben, dann Ebenenwechsel (${ev('S.life')}, ${ev('S.pc.cur.n')})`); }
  start([P['The Fourth Sphere'], P['Oteclán']]); ev('S.library = [newCard({n:"L1", type:"Basic Land — Swamp", o:"", img:null}), newCard({n:"Bär", type:"Creature — Bear", o:"", pw:2, tg:2, mc:"{1}{G}", cmc:2, img:null}), newCard({n:"L2", type:"Basic Land — Swamp", o:"", img:null})]');
  await (async () => { const pr = ev('planeswalk()'); await wait(300); await drain(); await pr; await wait(200); await drain(); })();
  check(ev('S.pc.cur.n') === 'Oteclán' && (ev('S.bf.some(c => c.n === "Bär")') || ev('S.hand.some(c => c.n === "Bär")')), `Oteclán: beim Hinwechseln Chaos → Discover 3 findet den Bären (${ev('S.bf.map(c => c.n).join()')} / ${ev('S.hand.map(c => c.n).join()')})`);
  // Eloren Wilds / Fertile Lands: jede bleibende Karte bzw. jedes Land gibt beim Tappen ein Mana mehr (alle Spieler)
  start([P['Eloren Wilds'], P['The Fourth Sphere']]); w.__f = ev('newCard')({n:'Wald', type:'Basic Land — Forest', o:'', img:null}); w.__e = ev('newCard')({n:'Elfe', type:'Creature — Elf', o:'{T}: Add {G}.', pw:1, tg:1, img:null}); ev('S.bf.push(window.__f, window.__e)');
  check(ev('manaChoices(window.__f).some(o => (o.add || []).length === 2)') && ev('manaChoices(window.__e).some(o => (o.add || []).length === 2)'), 'Eloren Wilds: Wald und Elfe geben je zwei Mana');
  for(let i = 0; i < 2; i++){ w.__l = ev('newCard')({n:'Insel' + i, type:'Basic Land — Island', o:'', img:null}); ev('BOT.bf.push(window.__l)'); }
  check(ev('withBot("bot", () => manaUnits().length)') === 4, `Eloren Wilds: 2 Inseln der KI geben 4 Mana (${ev('withBot("bot", () => manaUnits().length)')})`);
  if(P['The Fertile Lands of Saulvinia']){ start([P['The Fertile Lands of Saulvinia'], P['The Fourth Sphere']]); ev('S.bf.push(window.__f, window.__e)');
    check(ev('manaChoices(window.__f).some(o => (o.add || []).length === 2)') && !ev('manaChoices(window.__e).some(o => (o.add || []).length === 2)'), 'Fertile Lands: nur Länder geben mehr'); }
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
