// Schnellprüfung: Syntax, doppelte case-Labels pro switch, doppelte Funktionsnamen, Code hinter //-Kommentaren
const fs = require('fs'), acorn = require('acorn');
const html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
let bad = 0;
for(const src of scripts){
  let ast;
  const cmts = [];
  try{ ast = acorn.parse(src, {ecmaVersion:'latest', locations:true, onComment:(block, text, start, end, sl) => { if(!block) cmts.push({text, line:sl && sl.line}); }}); }
  catch(e){ console.log('SYNTAX', e.message); bad++; continue; }
  // Code hinter einem //-Kommentar (20.12.2026: so war seit dem 19.12. botQ für die Phasen der KI auskommentiert)
  cmts.forEach(c => { if(/\b[A-Za-z_]\w*\(\{/.test(c.text) || /\);\s*[A-Za-z_]\w*\(/.test(c.text)){ console.log(`CODE IM KOMMENTAR Zeile ${c.line}: //${c.text.slice(0, 100)}`); bad++; } });
  const fnNames = {};
  (function walk(n){
    if(!n || typeof n.type !== 'string') return;
    if(n.type === 'SwitchStatement'){
      const seen = {};
      n.cases.forEach(c => { if(c.test && c.test.type === 'Literal'){ const k = c.test.value; if(seen[k]){ console.log(`DOPPELT case "${k}" Zeilen ${seen[k]} und ${c.loc.start.line}`); bad++; } else seen[k] = c.loc.start.line; } });
    }
    if(n.type === 'FunctionDeclaration' && n.id){ const k = n.id.name; if(fnNames[k]){ console.log(`DOPPELT function ${k} Zeilen ${fnNames[k]} und ${n.loc.start.line}`); bad++; } else fnNames[k] = n.loc.start.line; }
    for(const key in n){ const v = n[key]; if(key === 'loc') continue; if(Array.isArray(v)) v.forEach(walk); else if(v && typeof v.type === 'string') walk(v); }
  })(ast);
}
// APP_VERSION muss zu version.json passen, sonst laden alle Mitspieler alle paar Minuten neu (02.01.2027: so seit 2027.01.02-4)
{ const av = (html.match(/const APP_VERSION = "([^"]+)"/) || [])[1]; let vj = null; try{ vj = JSON.parse(fs.readFileSync(require('path').join(__dirname, '..', 'version.json'), 'utf8')).version; }catch(e){}
  if(!av || av !== vj){ console.log(`VERSION: APP_VERSION «${av}» passt nicht zu version.json «${vj}»`); bad++; } }
console.log(bad ? `LINT: ${bad} Problem(e)` : 'LINT OK');
process.exit(bad ? 1 : 0);
