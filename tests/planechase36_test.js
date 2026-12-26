// Planechase (26.12.2026, Paket 5): Ood Sphere u. a. (für mich)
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
  const drain = async () => { for(let i = 0; i < 8 && open(); i++){ if(!(await click('Weiter')) && !(await click('Ja')) && !(await click('OK'))) break; await wait(60); } };
  ev('PC.quiet = true');
  const clickCard = async (name) => { const el = [...d.querySelectorAll('#modalBox .card')].find(e => !name || e.textContent.includes(name)); if(el){ el.click(); await wait(40); } return !!el; };
  const start = (deck, act = 'me.id') => { w.__d = deck; ev(`S.bf = []; S.hand = []; S.gy = []; S.life = 20; S.pool = emptyPoolObj(); S.library = Array(20).fill(0).map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""})); BOT.bf = []; BOT.hand = []; BOT.life = 20; BOT.library = Array(20).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""})); TURN = {active:${act}, n:5, starter:me.id, phase:2}; pcStart(window.__d)`); };
  const card = (n, type, o = '', pw, tg) => ev('newCard')({n, type, o, pw, tg, mc:'{1}', cmc:1, img:null});
  const mineEv = async (e) => { w.__e = e; ev('abilEvent(window.__e)'); await wait(250); await drain(); await wait(100); };
  const roll = async (r) => { ev(`PC.roll = () => ${r}; S.pc.rolls = 0`); const pr = ev('planarRoll()'); await wait(300); await drain(); const x = await pr; await wait(200); await drain(); return x; };
  const SD = "Sky Deck", MD = "Mojave Desert", KW = "Kerblam! Warehouse", PX = "Prahv", PN = "Panopticon";
  const pickTgt = async (name) => { for(let i = 0; i < 20 && !open(); i++) await wait(100); const b = [...d.querySelectorAll('#modalBox button, #modalBox .card')].find(e => e.textContent.includes(name)); if(b){ b.click(); await wait(100); } return !!b; };
  // Ood Sphere: Nichtkreatur-Zauber haben Convoke (ich und die KI); Chaos stachelt eine Kreatur der KI auf
  w.__p = P["Ood Sphere"]; check(ev('planeAuto(window.__p)'), `Ood Sphere gilt als automatisch`);
  start([P["Ood Sphere"], P[PX]]); w.__s = card('Blitz', 'Instant', ''); w.__b = card('Bär', 'Creature — Bear', '', 2, 2);
  check(ev('planeOodConvoke(window.__s)') && !ev('planeOodConvoke(window.__b)'), `Ood Sphere: Convoke für den Spontanzauber, nicht für die Kreatur`);
  w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); ev('BOT.bf.push(window.__k); botChanged(); commit()');
  ev('PC.roll = () => 0; S.pc.rolls = 0'); { const pr = ev('planarRoll()'); for(let i = 0; i < 20 && !(open() && /Goad/.test($('#modalBox').textContent)); i++) await wait(100); await clickCard('Oger'); await wait(200); await pr; await wait(300); await drain();
    check(!!ev('window.__k.goad'), `Ood Sphere Chaos: der Oger der KI ist aufgestachelt`); }
  // Im Zug der KI: Ureni's Lair (Kreatur der KI wird 5/5 Spirit Dragon), Stensia (+1/+1-Marke beim ersten Schaden), Gardens (meine gestorbene Kreatur ins Exil)
  start([P["Ureni's Lair"], P[PX]], 'BOT_ID'); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); ev('BOT.bf.push(window.__k); botChanged()'); ev('withBot("bot", () => botTrig("enter", {c:window.__k, pid:BOT_ID}))');
  check(ev('window.__k.ureni && power(window.__k) === 5 && kwHas(window.__k, "flying")'), `KI: Ureni's Lair – der Oger wird ein fliegender 5/5 Spirit Dragon (${ev('power(window.__k)')})`);
  start([P["Stensia"], P[PX]], 'BOT_ID'); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); ev('BOT.bf.push(window.__k); botChanged()'); ev('withBot("bot", () => botTrig("dmg", {c:window.__k, much:3, victim:me.id, pid:me.id, first:true}))');
  ev('withBot("bot", () => botTrig("dmg", {c:window.__k, much:3, victim:me.id, pid:me.id, first:true}))'); check(ev('window.__k.c') === 1, `KI: Stensia – der Oger erhält einmal eine +1/+1-Marke (${ev('window.__k.c')})`);
  start([P["Gardens of Tranquil Repose"], P[PX]], 'BOT_ID'); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__b); commit()'); ev('moveCard(window.__b.u, "gy")'); for(let i = 0; i < 20 && !(open() && /Hellsicht/.test($('#modalBox').textContent)); i++) await wait(100); await click('Fertig'); await wait(200); await drain();
  check(ev('S.ex.includes(window.__b)') && ev('S.pc.cur.exN') === 1, `KI: Gardens – mein gestorbener Bär kommt ins Exil`);
  // Besieged Viking Village: Boast nur nach dem Angriff; Chaos: Unzerstörbarkeits-Marke auf eine Kreatur, die angegriffen hat
  w.__p = P["Besieged Viking Village"]; check(ev('planeAuto(window.__p)'), `Besieged Viking Village gilt als automatisch`);
  start([P["Besieged Viking Village"], P[PX]]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__b); commit()');
  check(!ev('grantedActs(window.__b).some(g => g.text.includes("counter on this creature"))'), `Viking Village: ohne Angriff kein Boast`);
  ev('S.attackKey = turnKey(); S.attacking = [window.__b.u]'); check(ev('grantedActs(window.__b).some(g => /Activate only once each turn/.test(g.text))'), `Viking Village: nach dem Angriff Boast (einmal pro Zug)`);
  ev('PC.roll = () => 0; S.pc.rolls = 0'); { const pr = ev('planarRoll()'); for(let i = 0; i < 20 && !(open() && /Unzerstörbarkeits/.test($("#modalBox").textContent)); i++) await wait(100); await clickCard("Bär"); await pr; await wait(300); await drain(); } check(ev('kwHas(window.__b, "indestructible")'), `Viking Village Chaos: der Bär wird unzerstörbar`);
  // The Doctor's Childhood Barn: Kreaturen kommen getappt ins Spiel (ich, Token, KI); Chaos: Krug der KI phast aus bis zum Ebenenwechsel
  w.__p = P["The Doctor's Childhood Barn"]; check(ev('planeAuto(window.__p)'), `The Doctor's Childhood Barn gilt als automatisch`);
  start([P["The Doctor's Childhood Barn"], P[PX], P[PN]]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); w.__s = card('Stein', 'Artifact', ''); ev('S.hand.push(window.__b, window.__s); commit()');
  ev('moveCard(window.__b.u, "bf"); moveCard(window.__s.u, "bf")'); await wait(200); await drain();
  check(ev('window.__b.tap') && !ev('window.__s.tap'), `Barn: der Bär kommt getappt, der Stein nicht`);
  await ev('makeTokens({t:"token", n:"a", desc:"1/1 white Soldier creature", extra:"", tapped:false}, {n:"Test"}, {})'); await wait(100); check(ev('S.bf.find(x => x.tok && /Soldier/.test(x.n + x.type)).tap'), `Barn: auch das Token kommt getappt`);
  w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); ev('BOT.bf.push(window.__k); botChanged()'); ev('withBot("bot", () => botTrig("enter", {c:window.__k, pid:BOT_ID}))'); check(ev('window.__k.tap'), `Barn: der Oger der KI kommt getappt`);
  w.__j = card('Krug', 'Artifact', ''); ev('BOT.bf.push(window.__j); botChanged(); commit()');
  ev('PC.roll = () => 0; S.pc.rolls = 0'); { const pr = ev('planarRoll()'); for(let i = 0; i < 20 && !(open() && /phast aus/.test($('#modalBox').textContent)); i++) await wait(100); await clickCard('Krug'); await pr; await wait(300); await drain(); }
  check(ev('window.__j.phased && window.__j.unyaro'), `Barn Chaos: der Krug der KI phast aus`);
  await roll(1); await wait(300); await drain(); check(!ev('window.__j.phased'), `Barn: nach dem Ebenenwechsel phast der Krug wieder ein`);
  // The Moonbase: alle Kreaturen haben «{2}: Flugfähigkeit»; Chaos: Kreaturenkarte aus dem Friedhof der KI verdeckt als 2/2 Cyberman zu mir
  w.__p = P["The Moonbase"]; check(ev('planeAuto(window.__p)'), `The Moonbase gilt als automatisch`);
  start([P["The Moonbase"], P[PX]]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__b); commit()');
  check(ev('grantedActs(window.__b).some(g => g.text.startsWith("{2}: This creature gains flying"))'), `Moonbase: der Bär kann Flugfähigkeit erhalten`);
  w.__g = card('Drache', 'Creature — Dragon', 'Flying', 5, 5); ev('BOT.gy.push(window.__g); botChanged(); commit()'); const n0 = ev('S.bf.length');
  ev('PC.roll = () => 0; S.pc.rolls = 0'); { const pr = ev('planarRoll()'); for(let i = 0; i < 20 && !(open() && /Friedhof von/.test($('#modalBox').textContent)); i++) await wait(100); await clickCard('Drache'); await pr; await wait(300); await drain(); }
  { const c = 'S.bf[S.bf.length - 1]'; check(ev('S.bf.length') === n0 + 1 && ev(`${c}.fd && power(${c}) === 2 && tough(${c}) === 2 && typeMatch(${c}, "Cyberman") && isCreature(${c})`) && !ev('BOT.gy.includes(window.__g)'), `Moonbase Chaos: verdeckter 2/2 Cyberman bei mir, der Drache ist weg aus dem Friedhof der KI`); }
  // Strixhaven: Demonstrate – mein Zauber und meine Kopie (4 Leben), die KI kopiert auch (2 Leben)
  w.__p = P["Strixhaven"]; check(ev('planeAuto(window.__p)'), `Strixhaven gilt als automatisch`);
  start([P["Strixhaven"], P[PX]]); w.__s = card('Heilung', 'Instant', 'You gain 2 life.'); w.__s.mc = ''; w.__s.cmc = 0; ev('S.hand.push(window.__s); S.life = 10; BOT.life = 10; botChanged(); commit()');
  { const pr = ev('castSpell(window.__s.u)'); for(let i = 0; i < 20 && !(open() && /Demonstrate/.test($('#modalBox').textContent)); i++) await wait(100); await click('Ja'); await pr; await wait(300); await drain();
    check(ev('S.life') === 14 && ev('BOT.life') === 12, `Strixhaven: ich 14, die KI 12 Leben (${ev('S.life')}/${ev('BOT.life')})`); }
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
