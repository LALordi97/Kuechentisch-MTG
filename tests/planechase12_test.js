// Planechase (22.12.2026, Paket 7): Truga Jungle, Otaria (auch KI), Riptide Island, Valor's Reach für mich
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
  const start = (deck, act = 'me.id') => { w.__d = deck; ev(`S.bf = []; S.hand = []; S.gy = []; S.life = 20; S.pool = emptyPoolObj(); S.library = Array(20).fill(0).map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""})); BOT.bf = []; BOT.hand = []; TURN = {active:${act}, n:5, starter:me.id, phase:2}; pcStart(window.__d)`); };
  const clickCard = async (name) => { const el = [...d.querySelectorAll('#modalBox .card')].find(e => !name || e.textContent.includes(name)); if(el){ el.click(); await wait(40); } return !!el; };
  const rollPick = async (fn) => { ev('PC.roll = () => 0'); const pr = ev('planarRoll()'); await wait(300); await fn(); await wait(100); await drain(); const r = await pr; await wait(150); await drain(); return r; };
  const roll = async f => { ev(`PC.roll = () => ${f}`); const pr = ev('planarRoll()'); await wait(300); await drain(); const r = await pr; await wait(200); await drain(); return r; };
  ['Truga Jungle', 'Otaria', 'Riptide Island', "Valor's Reach"].forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  // Truga Jungle: alle Länder geben Mana jeder Farbe
  start([P['Truga Jungle'], P['The Fourth Sphere']]); w.__f = ev('newCard')({n:'Wald', type:'Basic Land — Forest', o:'', img:null}); ev('S.bf.push(window.__f)');
  check(ev('manaChoices(window.__f).some(o => (o.add || []).includes("R") || o.any || (o.add || []).includes("any"))'), `Truga Jungle: mein Wald gibt auch Rot (${JSON.stringify(ev('manaChoices(window.__f).map(o => o.add)'))})`);
  w.__i = ev('newCard')({n:'Insel', type:'Basic Land — Island', o:'', img:null}); ev('BOT.bf.push(window.__i)'); check(ev('withBot("bot", () => srcColors(window.__i).length)') === 5, 'Truga Jungle: Insel der KI gibt jede Farbe');
  ev('S.pc.on = false'); check(ev('withBot("bot", () => srcColors(window.__i).join())') === 'U', 'ohne Planechase nur Blau'); ev('S.pc.on = true');
  // Otaria: Flashback für Spontanzauber/Hexereien im Friedhof
  start([P['Otaria'], P['The Fourth Sphere']]); w.__b = ev('newCard')({n:'Blitz', type:'Instant', o:'Blitz deals 3 damage to any target.', mc:'{R}', cmc:1, img:null}); ev('S.gy.push(window.__b); commit()');
  check(ev('withBot("bot", () => botFbGranted(window.__b))') === true, 'Otaria: die KI darf Spontanzauber im Friedhof mit Flashback wirken');
  // Riptide Island: Slivers +X/+X und Eile
  start([P['Riptide Island'], P['The Fourth Sphere']]); const sl = []; for(let i = 0; i < 3; i++){ w.__s = ev('newCard')({n:'Sliver' + i, type:'Creature — Sliver', o:'', pw:1, tg:1, img:null}); ev('S.bf.push(window.__s)'); sl.push(w.__s); } w.__x = ev('newCard')({n:'Bär', type:'Creature — Bear', o:'', pw:2, tg:2, img:null}); ev('S.bf.push(window.__x); commit()');
  await roll(0); w.__s0 = sl[0]; check(ev('power(window.__s0)') === 4 && ev('kwHas(window.__s0, "haste")') && ev('power(window.__x)') === 2, `Riptide Island: Slivers 4/4 mit Eile, Bär bleibt (${ev('power(window.__s0)')}, ${ev('power(window.__x)')})`);
  // Valor's Reach: genau zwei Angreifer erhalten Doppelschlag
  start([P["Valor's Reach"], P['The Fourth Sphere']]); const at = []; for(let i = 0; i < 2; i++){ w.__a = ev('newCard')({n:'Ritter' + i, type:'Creature — Knight', o:'', pw:2, tg:2, img:null}); ev('S.bf.push(window.__a)'); at.push(w.__a); }
  w.__a0 = at[0]; w.__a1 = at[1]; ev('S.attacking = [window.__a0.u, window.__a1.u]; abilEvent({kind:"attack", c:window.__a0, first:true}); abilEvent({kind:"attack", c:window.__a1})'); await wait(200); await drain();
  check(ev('kwHas(window.__a0, "double strike") && kwHas(window.__a1, "double strike")'), "Valor's Reach: beide Angreifer haben Doppelschlag");
  start([P["Valor's Reach"], P['The Fourth Sphere']]); w.__a = ev('newCard')({n:'Ritter', type:'Creature — Knight', o:'', pw:2, tg:2, img:null}); ev('S.bf.push(window.__a); S.attacking = [window.__a.u]; abilEvent({kind:"attack", c:window.__a, first:true})'); await wait(200); await drain();
  check(!ev('kwHas(window.__a, "double strike")'), "Valor's Reach: ein Angreifer allein nicht");
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
