// Planechase (26.12.2026, Paket 6): Lorwyn Arena (Clash), The Doctor's Tomb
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
  // Lorwyn Arena: Clash beim Wechsel – mein Drache (5) gegen die Insel der KI (0): gewonnen → eine Karte ziehen
  w.__p = P["Lorwyn Arena"]; check(ev('planeAuto(window.__p)'), `Lorwyn Arena gilt als automatisch`);
  start([P[PX], P["Lorwyn Arena"], P[PN]]); w.__dr = card('Drache', 'Creature — Dragon', '', 5, 5); w.__dr.cmc = 5; ev('S.library.unshift(window.__dr); commit()'); const h0 = ev('S.hand.length');
  ev('planeswalk()'); for(let i = 0; i < 20 && !(open() && /Clash/.test($('#modalBox').textContent)); i++) await wait(100);
  check(/Drache/.test($('#modalBox').textContent) && /Island/.test($('#modalBox').textContent), `Lorwyn Arena: Clash zeigt Drache gegen Island`);
  await click('Oben lassen'); for(let i = 0; i < 20 && !(open() && /ohne|gratis|Kosten|Keine/.test($('#modalBox').textContent)); i++) await wait(100);
  check(ev('S.hand.length') === h0 + 1 && ev('S.hand[S.hand.length - 1] === window.__dr'), `Lorwyn Arena: gewonnen – der Drache kommt auf die Hand`);
  for(let i = 0; i < 5 && open(); i++){ if(!(await click('Keine')) && !(await click('Nein')) && !(await click('Abbrechen'))) break; await wait(100); } ev('closeModal()'); await wait(100);
  // The Doctor's Tomb: sterbende Kreaturen werden verbannt, ihr Beherrscher verliert 2 Leben; Chaos: Lebenspunkte neu verteilen
  w.__p = P["The Doctor's Tomb"]; check(ev('planeAuto(window.__p)'), `The Doctor's Tomb gilt als automatisch`);
  start([P["The Doctor's Tomb"], P[PX]]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); ev('S.bf.push(window.__b); BOT.bf.push(window.__k); S.life = 20; BOT.life = 20; botChanged(); commit()');
  ev('moveCard(window.__b.u, "gy")'); await wait(200); await drain(); check(ev('S.ex.includes(window.__b)') && !ev('S.gy.includes(window.__b)') && ev('S.life') === 18, `Tomb: mein Bär ins Exil, ich verliere 2 (${ev('S.life')})`);
  ev('withBot("bot", () => botToZone(window.__k, "gy"))'); check(ev('BOT.ex.includes(window.__k)') && !ev('BOT.gy.includes(window.__k)') && ev('BOT.life') === 18, `Tomb: der Oger der KI ins Exil, die KI verliert 2 (${ev('BOT.life')})`);
  ev('S.life = 5; BOT.life = 30; botChanged(); commit(); PC.roll = () => 0; S.pc.rolls = 0'); { const pr = ev('planarRoll()');
    for(let i = 0; i < 20 && !(open() && /welche Lebenspunkte erhält du/.test($('#modalBox').textContent)); i++) await wait(100); await click('30'); await wait(200);
    for(let i = 0; i < 20 && !(open() && /welche Lebenspunkte erhält/.test($('#modalBox').textContent)); i++) await wait(100); await click('5'); await pr; await wait(300); await drain();
    check(ev('S.life') === 30 && ev('BOT.life') === 5, `Tomb Chaos: Lebenspunkte getauscht (${ev('S.life')}/${ev('BOT.life')})`); }
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
