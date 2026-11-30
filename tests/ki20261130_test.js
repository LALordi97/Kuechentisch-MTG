// KI verbessern (30.11.2026): Kreaturen mit Eile wirkt die KI vor dem Kampf, und sie greifen im selben Zug an
const {JSDOM} = require('jsdom'); const fs = require('fs');
let html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').replace(/<script src=[^>]+><\/script>/, '').replace(/<link[^>]+>/g, '');
const dom = new JSDOM(html, {url:'https://x.org/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){ w.fetch = async () => ({ok:false, json: async () => ({})}); }});
const w = dom.window, d = w.document, $ = s => d.querySelector(s), ev = c => w.eval(c);
w.addEventListener('error', e => console.log('ERR', e.message));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'OK     ' : 'FEHLER ') + msg); if(!ok) fails++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  $('#lName').value = 'Lukas'; $('#lSolo').click(); await wait(30); ev('closeModal()');
  ev('startBot("Test", "Test", Array(30).fill(0).map(() => ({n:"Island", type:"Basic Land — Island", o:""})))'); ev('injectBot(); commit()'); await wait(30);
  const cr = (n, pw, tg, o = '') => { w.__c = ev('newCard')({n, type:'Creature — Test', o, pw, tg, img:null}); w.__c.sick = false; ev('BOT.bf.push(window.__c)'); return w.__c; };
  const mine = (n, o, pw, tg) => { w.__m = ev('newCard')({n, type:'Creature — Test', o, pw, tg, img:null}); ev('S.bf.push(window.__m); commit()'); return w.__m; };
  const reset = () => { ev('BOT.bf = []; BOT.hand = []; BOT.gy = []; BOT.life = 20; S.bf = []; S.life = 20; botChanged(); commit()'); };
  const atk = () => ev('withBot("bot", () => botChooseAttackers().map(c => c.n))');

  const land = n => { w.__l = ev('newCard')({n, type:'Basic Land — Mountain', o:'', img:null}); ev('BOT.bf.push(window.__l)'); };
  const hand = (n, o, pw, tg, mc, cmc, kw = []) => { w.__h = ev('newCard')({n, type:'Creature — Goblin', o, pw, tg, mc, cmc, kw, img:null}); ev('BOT.hand.push(window.__h); botChanged()'); return w.__h; };

  // 1: Eile-Kreatur auf der Hand → vor dem Kampf gewirkt und greift an
  reset(); { land('Berg1'); land('Berg2'); land('Berg3'); const h = hand('Eilgoblin', 'Haste', 3, 1, '{1}{R}', 2, ['Haste']);
    ev('withBot("bot", () => heurPrecombat())'); check(ev('BOT.bf.some(c => c.n === "Eilgoblin")'), 'Eile: vor dem Kampf gewirkt');
    const r = atk(); check(r.includes('Eilgoblin'), `Eile: greift im selben Zug an (${r.join(', ')})`); }
  // 2: ohne Eile wartet die Kreatur bis nach dem Kampf
  reset(); { land('Berg1'); land('Berg2'); land('Berg3'); hand('Langsam', '', 3, 3, '{1}{R}', 2);
    ev('withBot("bot", () => heurPrecombat())'); check(!ev('BOT.bf.some(c => c.n === "Langsam")'), 'ohne Eile: nicht vor dem Kampf gewirkt'); }
  // 3: «Flying, haste» im Text zählt auch, «gains haste» nicht
  reset(); { w.__a = ev('newCard')({n:'A', type:'Creature', o:'Flying, haste', pw:2, tg:2}); w.__b = ev('newCard')({n:'B', type:'Creature', o:'When this creature enters, target creature gains haste until end of turn.', pw:2, tg:2});
    check(ev('botHaste(window.__a)') && !ev('botHaste(window.__b)'), 'Eile erkannt: «Flying, haste» ja, «gains haste» nein'); }
  // 4: eine bereits liegende Eile-Kreatur (frisch, «sick») greift an, eine ohne Eile nicht
  reset(); { const a = cr('Frisch-Eile', 3, 1, 'Haste'); a.sick = true; const b = cr('Frisch', 3, 3); b.sick = true;
    const r = atk(); check(r.includes('Frisch-Eile') && !r.includes('Frisch'), `frisch im Spiel: nur die mit Eile greift an (${r.join(', ')})`); }

  // 5: Hymnen und Herren der KI wirken auf ihre Kreaturen
  const perm = (n, type, o) => { w.__q = ev('newCard')({n, type, o, img:null}); ev('BOT.bf.push(window.__q); botChanged()'); return w.__q; };
  reset(); { const a = cr('Goblin', 2, 2); a.type = 'Creature — Goblin'; const e = cr('Elf', 1, 1); e.type = 'Creature — Elf'; const pt = c => `${ev('power')(c)}/${ev('tough')(c)}`;
    perm('Glorious Anthem', 'Enchantment', 'Creatures you control get +1/+1.'); check(pt(a) === '3/3' && pt(e) === '2/2', `KI-Hymne: Goblin 3/3, Elf 2/2 (${pt(a)}, ${pt(e)})`);
    const k = cr('Goblin King', 2, 2, 'Other Goblins you control get +1/+1 and have mountainwalk.'); k.type = 'Creature — Goblin';
    check(pt(a) === '4/4' && pt(e) === '2/2' && pt(k) === '3/3', `KI-Herr: Goblin 4/4, Elf 2/2, König 3/3 (${pt(a)}, ${pt(e)}, ${pt(k)})`);
    const m = mine('Mein Goblin', '', 2, 2); m.type = 'Creature — Goblin'; check(pt(m) === '2/2', `KI-Herren wirken nicht auf meine Kreaturen (${pt(m)})`); }
  // 6: Hymne auf der Hand wird vor dem Kampf gespielt, wenn die KI angreifen kann
  reset(); { land('Berg1'); land('Berg2'); land('Berg3'); cr('Angreifer', 2, 2); w.__h = ev('newCard')({n:'Hymne', type:'Enchantment', o:'Creatures you control get +1/+1.', mc:'{2}{R}', cmc:3, img:null}); ev('BOT.hand.push(window.__h); botChanged()');
    ev('withBot("bot", () => heurPrecombat())'); check(ev('BOT.bf.some(c => c.n === "Hymne")'), 'Hymne: vor dem Kampf gespielt'); }

  // 7: Schlüsselwörter von KI-Herren: Fliegen, Eile, Landwalk
  reset(); { const g = cr('Goblin', 1, 1); g.type = 'Creature — Goblin'; g.sick = true; const k = cr('Goblin King', 2, 2, 'Other Goblins you control get +1/+1 and have mountainwalk.'); k.type = 'Creature — Goblin';
    perm('Hast', 'Enchantment', 'Creatures you control have haste.'); perm('Flug', 'Enchantment', 'Creatures you control get +1/+1 and have flying.');
    const kw = (c, x) => ev('kwHas')(c, x); check(kw(g, 'mountainwalk') && !kw(k, 'mountainwalk') && kw(g, 'haste') && kw(k, 'flying'), 'KI-Herren: Goblin hat Gebirgswandel, Eile, Fliegen; König keinen Gebirgswandel');
    const m = mine('Mein Bär', '', 2, 2); check(!kw(m, 'flying') && !kw(m, 'haste'), 'KI-Hymnen geben meinen Kreaturen nichts');
    check(!ev('canBlock')(m, k), 'mein Bär kann den fliegenden König nicht blocken');
    const r = atk(); check(r.includes('Goblin'), `frischer Goblin greift dank Eile an (${r.join(', ')})`); }

  // 8: Overrun nur, wenn der Angriff dadurch tödlich wird; Pump am Zugende wieder weg
  const forest = n => { w.__l = ev('newCard')({n, type:'Basic Land — Forest', o:'', img:null}); ev('BOT.bf.push(window.__l)'); };
  const ovr = () => { w.__h = ev('newCard')({n:'Overrun', type:'Sorcery', o:'Creatures you control get +3/+3 and gain trample until end of turn.', mc:'{2}{G}{G}{G}', cmc:5, img:null}); ev('BOT.hand.push(window.__h); botChanged()'); };
  reset(); { for(let i = 0; i < 5; i++) forest('Wald' + i); const a = cr('A', 2, 2), b = cr('B', 2, 2), c = cr('C', 2, 2); ovr(); ev('S.life = 20');
    ev('withBot("bot", () => botOverrun())'); check(ev('BOT.hand.some(c => c.n === "Overrun")'), 'Overrun: bei 20 Leben (15 Schaden) nicht gewirkt');
    ev('S.life = 12'); ev('withBot("bot", () => botOverrun())'); const pt = x => `${ev('power')(x)}/${ev('tough')(x)}`;
    check(!ev('BOT.hand.some(c => c.n === "Overrun")') && pt(a) === '5/5' && ev('kwHas')(a, 'trample'), `Overrun: bei 12 Leben gewirkt, A 5/5 mit Trampelschaden (${pt(a)})`);
    const r = atk(); check(r.length === 3, `Overrun: alle greifen an (${r.join(', ')})`);
    ev('withBot("bot", () => botClearEot())'); check(pt(a) === '2/2' && !ev('kwHas')(a, 'trample'), `Overrun: am Zugende wieder 2/2 (${pt(a)})`); }
  reset(); { for(let i = 0; i < 5; i++) forest('Wald' + i); cr('A', 2, 2); ovr(); ev('S.life = 4'); mine('Blocker', '', 3, 3);
    ev('withBot("bot", () => botOverrun())'); check(ev('BOT.hand.some(c => c.n === "Overrun")'), 'Overrun: geblockt nicht tödlich – nicht gewirkt'); }

  console.log(fails ? `${fails} FEHLER` : 'ALLES OK'); process.exit(0);
})();
