// Planechase (Nacht 30.12.2026): Sonderwirkungen gelten auf jeder der gleichzeitigen Ebenen (nicht nur der ersten): Izzet Steam Maze, Strixhaven, Skybreen, Ood Sphere, Sea of Sand, Gardens of Tranquil Repose, Naar Isle (Marken), Unyaro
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
  const two = (a, b) => { w.__a = P[a]; w.__b = P[b]; ev('pcStart([window.__a]); S.pc.cur = planeCard(window.__a); S.pc.also = [planeCard(window.__b)]; commit()'); };
  const inst = () => ev('newCard({n:"Blitz", type:"Instant", o:"It deals 3 damage to any target.", mc:"{R}", cmc:1})');
  two("Goldmeadow", "Izzet Steam Maze"); w.__i = inst(); check(ev('izzetCopies(window.__i)') >= 1, 'Izzet Steam Maze als zweite Ebene: Spontanzauber werden kopiert');
  two("Izzet Steam Maze", "Goldmeadow"); check(ev('izzetCopies(window.__i)') >= 1, 'Izzet Steam Maze als erste Ebene: weiterhin kopiert');
  two("Goldmeadow", "Fields of Summer"); check(ev('izzetCopies(window.__i)') === 0, 'ohne Izzet Steam Maze: keine Kopie');
  if(P["Ood Sphere"]){ two("Goldmeadow", "Ood Sphere"); w.__s = ev('newCard({n:"Zauber", type:"Sorcery", o:"Draw a card.", mc:"{2}", cmc:2})'); check(ev('planeOodConvoke(window.__s)'), 'Ood Sphere als zweite Ebene: Convoke'); }
  two("Goldmeadow", "Skybreen"); ev('S.library.unshift(newCard({n:"Oben", type:"Sorcery", o:"", mc:"{1}", cmc:1}))'); w.__s = ev('newCard({n:"Zauber", type:"Sorcery", o:"Draw a card.", mc:"{2}", cmc:2})'); check(!!ev('skybreenBlock(window.__s)'), 'Skybreen als zweite Ebene: Hexerei gesperrt (oben liegt eine Hexerei)');
  two("Goldmeadow", "Sea of Sand"); ev('TURN = {active:me.id, n:5, starter:me.id, phase:2}; S.library = [newCard({n:"Wald", type:"Basic Land — Forest", o:""}), ...S.library]; planeDrawn([S.library[0]], false)'); await wait(100);
  check(/Sea of Sand: deckt die gezogene/.test(d.querySelector('#log').textContent), 'Sea of Sand als zweite Ebene: gezogene Karten werden aufgedeckt');
  two("Goldmeadow", "Strixhaven"); w.__i = inst(); ev('demonstrate(window.__i)'); await wait(150); check(open() && /Demonstrate/.test($('#modalBox').textContent), 'Strixhaven als zweite Ebene: Demonstrate wird angeboten'); await click('Nein'); await drain();
  // Unyaro: «if you planeswalked to Unyaro this turn» auch als zweite Ebene
  two("Goldmeadow", "Unyaro"); ev('S.pc.walkKey = turnKey()'); check(ev('interveningIf("if you planeswalked to Unyaro this turn, untap all creatures", {n:"Unyaro"}, {}).ok') === true, 'Unyaro als zweite Ebene: «if you planeswalked to Unyaro this turn» gilt');
  ev('S.pc.walkKey = "alt"'); check(ev('interveningIf("if you planeswalked to Unyaro this turn, untap all creatures", {n:"Unyaro"}, {}).ok') === false, 'Unyaro: nicht in diesem Zug gewechselt → gilt nicht');
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
