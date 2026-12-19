// Planechase (19.12.2026, Zweig nacht/2026-12-18): Stronghold Furnace – doppelter Schaden für jede Quelle; Llanowar – alle Kreaturen tappen für {G}{G}. Text aus oracle_planes.json (Scryfall)
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const P = Object.fromEntries(JSON.parse(fs.readFileSync(require('path').join(__dirname, 'oracle_planes.json'), 'utf8')).map(([n, type, o]) => [n, {n, type, o, phen:/^Phenomenon/.test(type) || undefined}]));
const pl = n => { if(!P[n]) throw new Error('Ebene fehlt: ' + n); return P[n]; };
const open = () => !$('#modal').hidden;
const click = async t => { const b = [...d.querySelectorAll('#modalBox button')].find(b => b.textContent.trim().startsWith(t)); if(b){ b.click(); await wait(40); } return !!b; };
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()'); ev('LOOK.autoPay = false');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  const S = () => ev('S');
  const drain = async () => { for(let i = 0; i < 8 && open(); i++){ if(!(await click('Weiter')) && !(await click('Ja')) && !(await click('Abbrechen')) && !(await click('Kein')) && !(await click('Nein'))) break; await wait(60); } };
  ev('PC.quiet = true');
  const start = deck => { w.__d = deck; ev('S.bf = []; S.hand = []; S.life = 20; BOT.bf = []; BOT.life = 20; S.pool = emptyPoolObj(); S.library = Array(20).fill(0).map(() => newCard({n:"Swamp", type:"Basic Land — Swamp", o:""})); TURN = {active:me.id, n:5, starter:me.id, phase:2}; pcStart(window.__d)'); };
  const mine = (n, pw, tg, extra = {}) => { w.__x = Object.assign(ev('newCard')({n, type:'Creature — Bear', o:'', pw, tg, mc:'{1}{G}', cmc:2, img:null}), extra); ev('S.bf.push(window.__x); commit()'); return w.__x; };
  const bots = (n, pw, tg, cmc = 2) => { w.__x = ev('newCard')({n, type:'Creature — Ogre', o:'', pw, tg, mc:'{2}{R}', cmc, img:null}); ev('BOT.bf.push(window.__x); commit()'); return w.__x; };
  const P_ = c => { w.__c = c; return ev('curPT(window.__c)') || ev('[effPower(window.__c), effTough(window.__c)]'); };
  const pt = c => { w.__c = c; const b = ev('lordBoost(window.__c)'); return [(c.pw || 0) + b.p, (c.tg || 0) + b.t]; };
  const kw = (c, k) => { w.__c = c; return !!ev(`kwHas(window.__c, "${k}")`); };

  // Prüfung: Ebenen mit bekannten Dauereffekten gelten jetzt als automatisch, Tazeem («Creatures can't block») weiterhin nicht
  w.__p = pl('Stronghold Furnace'); check(ev('planeAuto(window.__p)'), 'Stronghold Furnace automatisch');
  start([pl('Stronghold Furnace'), pl('Krosa')]); await drain();
  check(ev('S.pc.cur && S.pc.cur.n') === 'Stronghold Furnace', 'Stronghold Furnace ist die Ebene');
  check(ev('archDmg(3, true)') === 6, 'mein Schaden doppelt (3 → 6)');
  check(ev('archDmg(2, false)') === 4, 'Schaden an mich doppelt (2 → 4)');
  ev('S.life = 20'); const v = ev('oppDmgToMe(3, "Blitz")'); check(v === 6, `KI-Brand an mich: 6 (${v})`);
  const a = mine('Bär', 2, 2); w.__a = a; check(ev('archDmg(power(window.__a), true)') === 4, 'Kampfschaden meines Bären doppelt');
  ev('S.pc.cur = ' + JSON.stringify(pl('Krosa'))); check(ev('archDmg(3, true)') === 3, 'auf Krosa wieder einfach');
  w.__p = pl('Llanowar'); check(ev('planeAuto(window.__p)'), 'Llanowar automatisch');
  start([pl('Llanowar'), pl('Krosa')]); await drain(); check(ev('S.pc.cur && S.pc.cur.n') === 'Llanowar', 'Llanowar ist die Ebene');
  const b2 = mine('Bär', 2, 2); w.__a = b2; check(ev('(manaChoices(window.__a) || []).some(o => (o.add || []).join("") === "GG")'), 'mein Bär tappt für {G}{G}');
  const o2 = bots('Oger', 3, 3); o2.sick = false; check(ev('withBot("bot", () => manaUnits().filter(u => u.c.n === "Oger").length)') === 2, 'der Oger der KI gibt zwei Mana');
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
