// KI verbessern (Nacht 31.12.2026): zusätzliche Kampfphasen der KI – Aurelia, Genji Glove, Moraug (Landfall vor dem Kampf), Sokenzan im Zug der KI
const {JSDOM} = require('jsdom'); const fs = require('fs'), path = require('path');
let html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const open = () => !$('#modal').hidden;
const click = async t => { const b = [...d.querySelectorAll('#modalBox button')].find(b => b.textContent.trim().startsWith(t)); if(b){ b.click(); await wait(40); } return !!b; };
const C = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(__dirname, 'oracle_decks.json'), 'utf8')).map(x => [x[0], x]));
const P = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(__dirname, 'oracle_planes.json'), 'utf8')).map(([n, type, o]) => [n, {n, type, o, img:null, phen:/Phenomenon/.test(type)}]));
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()'); ev('LOOK.autoPay = false');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  ev('PC.quiet = true');
  const mk = (n, pw, tg) => { const x = C[n]; const c = ev('newCard')({n:x[0], type:x[1], o:x[2], mc:x[3], cmc:x[4], pw, tg, img:null}); return c; };
  const reset = () => ev('S.bf = []; S.hand = []; S.gy = []; S.life = 20; S.library = Array(30).fill(0).map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""})); BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.life = 20; BOT.library = Array(30).fill(0).map(() => newCard({n:"Island", type:"Basic Land — Island", o:""})); botChanged(); commit()');
  const put = (c, ex = '') => { w.__c = c; ev(`window.__c.sick = false; ${ex}; BOT.bf.push(window.__c); botChanged(); commit()`); return c; };
  const bear = () => ev('newCard')({n:'Bär', type:'Creature — Bear', o:'', pw:2, tg:2, img:null});
  const log = () => ev('[...document.querySelectorAll("#log > div")].map(x => x.textContent).join("\\n")');
  const botTurn = async () => { ev('TURN.active = me.id; commit()'); const n0 = log().split('\n').length; ev('passTurn()');
    for(let i = 0; i < 100; i++){ await wait(100); if(open()){ if(!(await click('Keine')) && !(await click('Nicht')) && !(await click('Weiter')) && !(await click('OK')) && !(await click('Fertig'))) { const bs = [...d.querySelectorAll('#modalBox button')]; if(bs.length) bs[bs.length - 1].click(); } }
      if(ev('TURN.active === me.id') && !ev('botBusy')) break; }
    await wait(200); return log().split('\n').slice(n0 - 1).join('\n'); };
  // ohne Sonderkarte: ein Kampf
  reset(); put(bear()); let L = await botTurn();
  check(ev('S.life') === 18 && !/zusätzliche Kampfphase/.test(L), `ohne Zusatzkampf: 2 Schaden (Leben ${ev('S.life')})`);
  // Aurelia: alle enttappen, zweiter Kampf
  reset(); put(mk('Aurelia, the Warleader', 3, 4)); put(bear()); L = await botTurn();
  check(/zusätzliche Kampfphase/.test(L), `Aurelia: zusätzliche Kampfphase im Protokoll`);
  check(ev('S.life') === 10, `Aurelia: zweimal 3 + 2 Schaden (Leben ${ev('S.life')})`);
  // Genji Glove: Doppelschlag, nach dem ersten Kampf enttappt, zweiter Kampf
  reset(); const b2 = put(bear()); put(mk('Genji Glove'), `window.__c.eq = ${JSON.stringify(b2.u)}`); L = await botTurn();
  check(/zusätzliche Kampfphase/.test(L), `Genji Glove: zusätzliche Kampfphase im Protokoll`);
  check(ev('S.life') <= 16, `Genji Glove: in zwei Kämpfen getroffen (Leben ${ev('S.life')})`);
  // Moraug: Landfall im ersten Hauptsegment → zweiter Kampf, alle enttappt
  reset(); put(mk('Moraug, Fury of Akoum', 6, 6)); ev('BOT.hand.push(newCard({n:"Mountain", type:"Basic Land — Mountain", o:"({T}: Add {R}.)"})); botChanged(); commit()'); L = await botTurn();
  check(/zusätzliche Kampfphase/.test(L) && /enttappt alle Kreaturen/.test(L), `Moraug: zusätzliche Kampfphase, alle enttappt`);
  check(ev('S.life') <= 8, `Moraug: zweimal angegriffen (Leben ${ev('S.life')})`);
  // Sokenzan: Chaos der KI im ersten Hauptsegment → zweiter Kampf
  reset(); w.__d = [P['Sokenzan'], P['Prahv'], P['Panopticon']]; ev('pcStart(window.__d); PC.roll = () => 0'); { const v = bear(); v.o = 'Vigilance'; put(v); } L = await botTurn();
  check(/Sokenzan: nach dem Kampf folgt eine zusätzliche Kampfphase/.test(L), `Sokenzan (KI): Chaos gibt eine zusätzliche Kampfphase`);
  check(ev('S.life') === 14, `Sokenzan (KI): zweimal 3 Schaden (Bär 3/3 mit Wachsamkeit, Leben ${ev('S.life')})`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
