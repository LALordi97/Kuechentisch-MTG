# Tests

Alle Tests laufen mit Node und jsdom gegen `../index.html`.

```
cd tests
npm install
./reg.sh          # Lint, dann alle Tests (parallel), Ergebnis in reg.out
node lint.js      # nur Syntax und doppelte case-/Funktionsnamen (unter 1 s)
node parse_dump.js report27_cards.json   # zeigt, wie die App Kartentexte zerlegt
```

- `chkN_test.js`: Fähigkeiten-Check für die Karten in `reportN_cards.json` (Ziel: alles automatisch).
- `reportN_test.js`: Verhalten der Karten aus Bericht N.
- Mehrspieler-Tests (`mp*`, `req`, `life`) sind zeitkritisch und laufen am Schluss allein.
- `node deck_cards.js 30`: Karten aus `../decks/*.txt`, die noch keine Prüfdatei haben.
- `node chk_file.js <karten.json>`: Fähigkeiten-Check für eine beliebige Kartendatei.
- `node night_cards.js 30`: nächste ungeprüfte Karten aus `oracle_decks.json` (vom GitHub-Ablauf) als Prüfdatei.
- `node stackabil_test.js`: Fähigkeiten auf dem Stapel im Mehrspieler (läuft in reg.sh seriell).
- `node loop_test.js`: Erkennung von Endlosschleifen (Zirda + Grim Monolith, Lion's Eye Diamond, Schaden, Spielsteine).
- `node multibot_test.js`: mehrere KI-Gegner (Zugfolge, eigene Decks, Kampf, Schaden, Ausscheiden, Speichern; läuft in reg.sh seriell).
- `node archenemy_test.js`: Archenemy (Komplott-Deck aus `oracle_schemes.json`, Komplotte in Gang setzen, Team, Neues Spiel; seriell in reg.sh).
- `node legal_test.js`: Regeltreue aus einer echten Partie (Gegenzauber der KI, Silence, Flusterstorm zahlen, Ohne-Mana-Wirken, Mulligan, Commander, Fetchländer, 0 Leben, Handbewegungen).
- `node deck_out_test.js`: Verlieren beim Ziehen aus leerer Bibliothek (KI und ich, Laboratory Maniac).
- `node report32_test.js`: Bericht CEDH Animar – Ancestral Statue, Cloudstone Curio, Skullwinder (ich und KI, Anfrage `gyReturnHand`).
- `node animar_test.js`: Animar – Verbilligung pro +1/+1-Marke (ich und KI), Marke beim Wirken einer Kreatur.
- `node report33_test.js`: Bericht CEDH Baron Pip – 18 Karten (Zemo, Chain of Smog, Necromancy, Ooze, Pox, Pox Plague, Asmodeus, Chainer, Dance of the Dead, Doomsday Excruciator, Broodlord, K'rrik, Lake of the Dead, Obliterator, Onyx, Spymaster's Vault, Stinkweed Imp, Temporal Extortion).
- `node report34_test.js`: Bericht CEDH Schund – Tinybones Joins Up (Spieler nach Wahl), Reyhan (Marken beim Sterben und in die Kommandozone).
- `node report35_test.js`: Bericht CEDH Schund 2 – Destiny Spinner (Zielland wird X/X-Kreatur).
- `node report36_test.js`: Bonus Round – Kopien für mich und die KI, endet mit dem Zug.
- `node report37_test.js`: Root Maze (ich und KI), Northampton Farm, Sanctum of Eternity.
