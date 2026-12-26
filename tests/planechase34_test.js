// Planechase (26.12.2026, Paket 3): The Cave of Skulls, The Caldaia, Terminus (für mich)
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
  const CS = "The Cave of Skulls", CA = "The Caldaia", TE = "Terminus, End of the Line";
  [CS, CA, TE].forEach(n => { w.__p = P[n]; check(!!P[n] && ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  // The Cave of Skulls: Kreaturenkarten in meinem Friedhof haben Scavenge zu ihren Manakosten
  start([P[CS], P[PX]]); w.__g = card('Grizzly', 'Creature — Bear', '', 3, 3); w.__g.mc = '{2}{G}'; w.__i = card('Blitz', 'Instant', ''); ev('S.gy.push(window.__g, window.__i); commit()');
  check(ev('abilMenuItems(window.__g, "gy").some(x => /^Scavenge \\(\\{2\\}\\{G\\}\\)/.test(x.l))'), `Cave of Skulls: Scavenge ({2}{G}) im Friedhofsmenü`);
  check(!ev('abilMenuItems(window.__i, "gy").some(x => /^Scavenge/.test(x.l))'), `Cave of Skulls: nicht für Spontanzauber`);
  // The Caldaia: Kreaturenzauber aus der Hand mit Blitz {3}
  start([P[CA], P[PX]]); w.__b = card('Riese', 'Creature — Giant', '', 5, 5); w.__b.mc = '{4}{R}{R}'; ev('S.hand.push(window.__b); commit()');
  { const pr = ev('castCosts(window.__b)'); await wait(200); const ok = await click('Mit Blitz ({3})'); const r = await pr; check(ok && r !== false && ev('window.__b.blitzed') && ev('window.__b.payMc') === '{3}', `Caldaia: Riese mit Blitz für {3}`); ev('delete window.__b.payMc; delete window.__b.blitzed'); }
  // Terminus: beim Wechsel alle Kreaturen unter die Bibliothek; Miracle für Manakosten minus {4}
  start([P[PX], P[TE], P[PN]]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); ev('S.bf.push(window.__b); BOT.bf.push(window.__k); botChanged(); commit()');
  ev('planeswalk()'); await wait(400); await drain();
  check(!ev('S.bf.includes(window.__b)') && ev('S.library[S.library.length - 1] === window.__b') && !ev('BOT.bf.includes(window.__k)') && ev('BOT.library.includes(window.__k)'), `Terminus: Bär und Oger unter die Bibliothek`);
  w.__f = card('Feuerball', 'Sorcery', ''); w.__f.mc = '{5}{R}'; w.__f.cmc = 6; ev('S.library.unshift(window.__f); S.firstDrawKey = null; draw(1)'); for(let i = 0; i < 20 && !(open() && /Miracle/.test($('#modalBox').textContent)); i++) await wait(100);
  check(open() && /Miracle für \{1\}\{R\}/.test($('#modalBox').textContent), `Terminus: Miracle für {1}{R} angeboten`); await click('Nein'); await wait(200); await drain();
  check(ev('mcMinusGeneric("{3}{U}", 4)') === '{U}' && ev('mcMinusGeneric("{2}", 4)') === '{0}' && ev('mcMinusGeneric("{X}{6}{B}", 4)') === '{X}{2}{B}', `mcMinusGeneric rechnet richtig`);
  // Flamekin Village Square: Kreaturen in der Hand haben Evoke für Manakosten minus {3}
  w.__p = P["Flamekin Village Square"]; check(ev('planeAuto(window.__p)'), `Flamekin Village Square gilt als automatisch`);
  start([P["Flamekin Village Square"], P[PX]]); w.__b = card('Riese', 'Creature — Giant', '', 5, 5); w.__b.mc = '{4}{R}{R}'; w.__s = card('Funke', 'Instant', ''); ev('S.hand.push(window.__b, window.__s); commit()');
  check(ev('abilMenuItems(window.__b, "hand").some(x => x.l.startsWith("Mit Evoke wirken ({1}{R}{R}"))') && !ev('abilMenuItems(window.__s, "hand").some(x => /Evoke/.test(x.l))'), `Flamekin Village Square: Evoke ({1}{R}{R}) nur für die Kreatur`);
  // Bad Wolf Bay: Chaos – in diesem Zug kommt nichts aus dem Exil ins Spiel, dann Ebenenwechsel
  w.__p = P["Bad Wolf Bay"]; check(ev('planeAuto(window.__p)'), `Bad Wolf Bay gilt als automatisch`);
  start([P["Bad Wolf Bay"], P[PX], P[PN]]); w.__x = card('Geist', 'Creature — Spirit', '', 1, 1); ev('S.ex.push(window.__x); commit()');
  await roll(0); await wait(300); await drain(); check(ev('S.pc.cur.n') === PX, `Bad Wolf Bay: danach Ebenenwechsel (${ev('S.pc.cur.n')})`);
  ev('moveCard(window.__x.u, "bf")'); check(ev('S.ex.includes(window.__x)') && !ev('S.bf.includes(window.__x)'), `Bad Wolf Bay: der Geist bleibt im Exil`);
  ev('TURN = {active:me.id, n:6, starter:me.id, phase:2}; moveCard(window.__x.u, "bf")'); check(ev('S.bf.includes(window.__x)'), `Bad Wolf Bay: im nächsten Zug wieder möglich`);
  // Mirrored Depths: mein Zauber – Münzwurf verloren → neutralisiert, gewonnen → wirkt
  w.__p = P["Mirrored Depths"]; check(ev('planeAuto(window.__p)'), `Mirrored Depths gilt als automatisch`);
  ev('window.__acts = []; { const _a = act; act = t => { window.__acts.push(String(t)); _a(t); }; }');
  start([P["Mirrored Depths"], P[PX]]); w.__s = card('Funke', 'Instant', ''); w.__s.mc = ''; w.__s.cmc = 0; ev('S.hand.push(window.__s); commit()');
  ev('PC.coin = () => false'); await ev('castSpell(window.__s.u)'); await wait(200); await drain();
  check(ev('window.__acts.some(t => /Funke wurde gekontert/.test(t))') && ev('S.gy.includes(window.__s)'), `Mirrored Depths: Münzwurf verloren – Funke neutralisiert`);
  w.__t = card('Funke2', 'Instant', ''); w.__t.mc = ''; w.__t.cmc = 0; ev('S.hand.push(window.__t); window.__acts = []; PC.coin = () => true; commit()'); await ev('castSpell(window.__t.u)'); await wait(200); await drain();
  check(!ev('window.__acts.some(t => /gekontert/.test(t))') && ev('window.__acts.some(t => /Münzwurf für Funke2 – gewonnen/.test(t))'), `Mirrored Depths: Münzwurf gewonnen – Funke2 wirkt`);
  ev('PC.coin = null');
  // Morphic Tide: alle mischen ihre bleibenden Karten ein und decken so viele auf (hier lauter bleibende Karten)
  w.__p = P["Morphic Tide"]; check(ev('planeAuto(window.__p)'), `Morphic Tide gilt als automatisch`);
  start([P[PX], P["Morphic Tide"], P[PN]]); w.__b = card('Bär', 'Creature — Bear', '', 2, 2); w.__s = card('Stein', 'Artifact', ''); w.__t = card('Soldat', 'Token Creature — Soldier', '', 1, 1); w.__t.tok = true; w.__k = card('Oger', 'Creature — Ogre', '', 3, 3); w.__i = card('Insel', 'Basic Land — Island', '');
  ev('S.bf.push(window.__b, window.__s, window.__t); BOT.bf.push(window.__k, window.__i); botChanged(); commit()'); ev('planeswalk()'); await wait(400); await drain(); await wait(200); await drain();
  check(ev('S.bf.length') === 3 && !ev('S.bf.includes(window.__t)') && ev('S.library.length') === 18, `Morphic Tide: ich habe wieder 3 bleibende Karten, Token weg (${ev('S.bf.length')}, Bibliothek ${ev('S.library.length')})`);
  check(ev('BOT.bf.length') === 2 && ev('BOT.library.length') === 20 && ev('S.pc.cur.n') === PN, `Morphic Tide: die KI hat wieder 2, danach Ebenenwechsel`);
  // The Golden City of Orazca: Ascend über die Ebene; New Player's Journey: jeder nimmt ein Standardland auf die Hand
  ["The Golden City of Orazca", "New Player's Journey", "Demo Tables"].forEach(n => { w.__p = P[n]; check(ev('planeAuto(window.__p)'), `${n} gilt als automatisch`); });
  start([P["The Golden City of Orazca"], P[PX]]); ev('S.blessing = false; for(let i = 0; i < 10; i++) S.bf.push(newCard({n:"Wald" + i, type:"Basic Land — Forest", o:""})); commit()');
  check(ev('S.blessing') === true, `Orazca: mit 10 bleibenden Karten den Segen der Stadt`); ev('S.blessing = false');
  start([P[PX], P["New Player's Journey"], P[PN]]); { const h = ev('S.hand.length'), bh = ev('BOT.hand.length'); ev('planeswalk()'); for(let i = 0; i < 20 && !(open() && /Standardland/.test($('#modalBox').textContent)); i++) await wait(100);
    await clickCard('Swamp'); await wait(300); await drain();
    check(ev('S.hand.length') === h + 1 && ev('S.hand[S.hand.length - 1].n') === 'Swamp' && ev('BOT.hand.length') === bh + 1, `New Player's Journey: ich und die KI nehmen ein Standardland`); }
  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
