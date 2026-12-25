// Planechase (25.12.2026): Jace's Capenna – stirbt ein Engel, zerstört sein Beherrscher bis zu eine Nichtkreatur-Karte (ich und die KI); Lair of the Ashen Idol, Orzhova, Pompeii (ich)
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
  const botEv = (kind, e) => { w.__e = e; ev(`withBot("bot", () => { botTrig(${JSON.stringify(kind)}, Object.assign(window.__e, {pid: window.__e.pid || BOT_ID})); })`); };
  const JC = "Jace's Capenna", LA = "Lair of the Ashen Idol", OZ = "Orzhova", PO = "Pompeii";
  const rollPick = async (fn) => { ev('PC.roll = () => 0'); const pr = ev('planarRoll()'); await wait(300); await fn(); await wait(100); await drain(); const r = await pr; await wait(150); await drain(); return r; };
  [JC, LA, OZ, PO].forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  // mein Engel stirbt → ich zerstöre das Artefakt der KI
  start([P[JC], P['The Fourth Sphere']]); w.__e = card('Engel', 'Creature — Angel', 'Flying', 3, 3); w.__a = card('Stein', 'Artifact', ''); ev('S.bf.push(window.__e); BOT.bf.push(window.__a); botChanged(); commit()');
  ev(`moveCard(window.__e.u, "gy")`); await wait(300);
  const t1 = open() ? $('#modalBox').textContent : ''; await clickCard('Stein'); await wait(200); await drain();
  check(/Stein/.test(t1) && !ev('BOT.bf.includes(window.__a)'), `Capenna: mein Engel stirbt – ich zerstöre den Stein der KI (${t1.slice(0, 60)})`);
  // Wolf (kein Engel) stirbt → nichts
  w.__w = card('Wolf', 'Creature — Wolf', '', 2, 2); w.__a = card('Stein', 'Artifact', ''); ev('S.bf.push(window.__w); BOT.bf.push(window.__a); botChanged(); commit()');
  ev(`moveCard(window.__w.u, "gy")`); await wait(300);
  check(!open() && ev('BOT.bf.includes(window.__a)'), `Capenna: Wolf stirbt – nichts passiert (${open() ? $("#modalBox").textContent.slice(0, 120) : ""} ${ev("BOT.bf.map(x => x.n)")})`);
  // Engel der KI stirbt in meinem Zug → die KI zerstört mein Artefakt
  w.__e = card('Engel', 'Creature — Angel', 'Flying', 3, 3); w.__m = card('Mox', 'Artifact', '{T}: Add {G}.'); ev('S.bf.push(window.__m); BOT.gy.push(window.__e); commit()');
  ev('abilEvent({kind:"die", c:window.__e, opp:true, pid:BOT_ID})'); await wait(300); await drain();
  check(!ev('S.bf.includes(window.__m)'), `Capenna: Engel der KI stirbt – die KI zerstört meinen Mox`);
  // im Zug der KI: ihr Engel stirbt
  start([P[JC], P['The Fourth Sphere']], 'BOT_ID'); w.__e = card('Engel', 'Creature — Angel', 'Flying', 3, 3); w.__m = card('Mox', 'Artifact', '{T}: Add {G}.'); ev('BOT.bf.push(window.__e); S.bf.push(window.__m); commit()');
  ev('withBot("bot", () => botToZone(window.__e, "gy"))'); await wait(100);
  check(!ev('S.bf.includes(window.__m)'), `Capenna im Zug der KI: ihr Engel stirbt – sie zerstört meinen Mox`);
  // Lair of the Ashen Idol: Versorgung – Kreatur opfern; ohne Kreatur Ebenenwechsel
  const upkeep = async () => { w.__p = ev('S.pc.cur'); ev('abilEvent({kind:"phase", phase:"upkeep", mine:true})'); await wait(300); };
  start([P[LA], P['The Fourth Sphere'], P['Prahv']]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); ev('S.bf.push(window.__b); commit()');
  await upkeep(); await clickCard('Bär'); await wait(200); await drain();
  check(!ev('S.bf.includes(window.__b)') && ev('S.pc.cur.n') === LA, `Lair: Bär geopfert, kein Ebenenwechsel`);
  ev('S.bf = []; commit()'); await upkeep(); await click('Keine'); await wait(200); await drain(); await wait(200); await drain();
  check(ev('S.pc.cur.n') !== LA, `Lair: ohne Kreatur Ebenenwechsel (jetzt ${ev('S.pc.cur.n')})`);
  // Chaos: ich und die KI erhalten je einen Zombie
  start([P[LA], P['The Fourth Sphere']]);
  await rollPick(async () => { await clickCard('Du'); await clickCard('KI'); await click('Fertig'); await wait(200); });
  await wait(300); await drain();
  check(ev('S.bf.filter(x => x.tok && /Zombie/.test(x.n + x.type)).length') === 1, `Lair Chaos: ich erhalte einen Zombie`);
  check(ev('BOT.bf.filter(x => /Zombie/.test(x.n + x.type)).length') === 1, `Lair Chaos: die KI erhält einen Zombie`);
  // Orzhova: Chaos – je Gegner eine Kreaturenkarte aus seinem Friedhof ins Exil
  start([P[OZ], P['The Fourth Sphere']]); w.__k = card('Wolf', 'Creature — Wolf', '', 2, 2); ev('BOT.gy.push(window.__k); botChanged(); commit()');
  ev('PC.roll = () => 0'); ev('planarRoll()'); for(let i = 0; i < 10 && !open(); i++) await wait(100); await clickCard('Wolf'); await wait(300); await drain();
  check(ev('BOT.ex.some(x => x.u === window.__k.u)'), `Orzhova Chaos: Wolf der KI ins Exil`);
  // Wegwechseln: alle Kreaturen aus den Friedhöfen ins Spiel
  w.__b = card('Bär', 'Creature — Bear', '', 2, 2); w.__k = card('Luchs', 'Creature — Cat', '', 2, 2); ev('S.gy.push(window.__b); BOT.gy.push(window.__k); botChanged(); commit()');
  await ev('planeswalk()'); await wait(300); await drain();
  check(ev('S.bf.some(x => x.u === window.__b.u)') && ev('BOT.bf.some(x => x.u === window.__k.u)'), `Orzhova: beim Wegwechseln kommen Bär und Luchs ins Spiel`);
  // Pompeii: Chaos mit 2 Ausbruchsmarken – 2 Schaden an allem, jeder opfert ein Land, Ebenenwechsel
  start([P[PO], P['The Fourth Sphere']]); await upkeep(); await drain();
  check(ev('S.pc.cur.c') === 1 && ev('S.pc.cur.cn') === 'eruption', `Pompeii: in der Versorgung eine Ausbruchsmarke (${ev('S.pc.cur.c')} ${ev('S.pc.cur.cn')})`);
  ev('S.pc.cur.c = 2'); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3);
  ev('S.bf.push(window.__b); BOT.bf.push(window.__k)'); ['Wald', 'Berg'].forEach(n => { w.__l = card(n, 'Basic Land — Forest', ''); ev('S.bf.push(window.__l)'); w.__l = card(n, 'Basic Land — Island', ''); ev('BOT.bf.push(window.__l)'); }); ev('botChanged(); commit()');
  ev('PC.roll = () => 0'); ev('planarRoll()'); for(let i = 0; i < 15 && !(open() && /Land/.test($('#modalBox').textContent)); i++) await wait(100);
  await clickCard('Berg'); await wait(300); await drain(); await wait(300); await drain();
  check(ev('S.life') === 18 && ev('BOT.life') === 18, `Pompeii: je 2 Schaden an mir und der KI (${ev('S.life')}/${ev('BOT.life')})`);
  check(!ev('S.bf.includes(window.__b)'), `Pompeii: mein Bär stirbt`);
  check(ev('S.bf.filter(isLand).map(x => x.n).join()') === 'Wald' && ev('BOT.bf.filter(isLand).length') === 1, `Pompeii: jeder opfert ein Land (${ev('S.bf.filter(isLand).map(x => x.n).join()')} / KI ${ev('BOT.bf.filter(isLand).length')})`);
  check(ev('S.pc.cur.n') !== PO, `Pompeii: danach Ebenenwechsel`);
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
