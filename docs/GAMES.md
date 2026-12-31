# Spielekatalog & Import — MidoGameVerse

## Rechtliche Leitplanke

Veröffentlicht werden **ausschließlich** (a) eigene Spiele dieses Projekts, (b) Spiele unter nachweisbarer freier Lizenz (z. B. MIT/GPL des Quellrepos), oder (c) Spiele des jeweiligen Publishers, die ausdrücklich kostenlos spielbar bzw. einbettbar angeboten werden. Keine unerlaubte Übernahme fremder Spiele, keine gerippten Assets, keine Fake-Einträge. Jedes Spiel zeigt Quelle + Lizenz auf seiner Detailseite.

## Startkatalog (18, alle veröffentlicht & geprüft)

- **12 lokale Eigenentwicklungen** unter `website/public/games-local/`: Snake, Breakout, Memory Match, 2048, Flappy Dash, Minesweeper, Pong, Asteroid Dodge, Simon, Whack-a-Mole, Math Quiz, Color Match (Touch + Tastatur, responsiv, ohne externe Abhängigkeiten).
- **6 externe** mit erreichbaren URLs (per HTTP geprüft): 2048 (Gabriele Cirulli, MIT), Clumsy Bird (MIT), T-Rex Runner (MIT), Snake (patorjk.com), Pac-Man (Google-Doodle), Pac-Man JS (Platzh1rsch, GPL-2.0 — siehe Quelle).

## Weg zu 1.000+ Einträgen (ohne Rechtsbruch)

1. Lizenzgeprüfte Quellliste zusammenstellen (eigene Spiele, Open-Source-HTML5-Games mit Embed-Erlaubnis, Publisher-Freigaben). Vorlage: `data/sources-example.csv`.
2. Importieren — Chargen **50 / 100 / 200 / individuell**:
   - Browser: `/admin → Import-Manager` (JSON/CSV hochladen → Vorschau mit Fehlern/Warnungen/Duplikaten → übernehmen, standardmäßig als **Entwurf**).
   - CLI: `node scripts/generate-catalog.mjs --input liste.csv --limit 200 --apply` → `import-report.json` + Entwürfe in `data/games.json`.
3. Im Admin einzeln/massenhaft **prüfen & veröffentlichen** (Lizenz gesetzt? URL erreichbar? Kategorie korrekt?).
4. Wiederholen, bis die Zielgröße erreicht ist. `node scripts/validate-data.mjs` muss grün sein.

HTML5-ZIP: Der Browser-Import prüft das Paket (Dateiliste, `index.html`-Einstieg, Größe) und legt einen Entwurf an. Die entpackten Dateien werden danach unter `website/public/games-local/<slug>/` ins GitHub-Repo committed (statisches Hosting) — erst dann ist das Spiel erreichbar.

RSS/API: Soweit ein Anbieter einen freigegebenen Feed/eine API mit Embed-Erlaubnis bereitstellt, dessen Felder auf das Import-JSON mappen (Beispiel in der Vorlage). Kein Scraping entgegen AGB/robots.

## Kategorien

Action, Adventure, Racing, Sports, Strategy, Puzzle, Arcade, Simulation, Multiplayer, Educational, Casual, Brain Games (`data/categories.json`, DE/EN/AR).

## Feldschema

```json
{
  "id": "g001", "slug": "beispiel",
  "title": "Beispielspiel",
  "description": {"de": "…", "en": "…", "ar": "…"},
  "category": "arcade", "tags": ["retro"],
  "developer": "Studio", "source": "Eigene Website",
  "license": "MIT",
  "playUrl": "/games-local/beispiel/index.html",
  "embedType": "local",
  "thumbnail": "https://picsum.photos/seed/beispiel/640/400",
  "rating": 4.5, "plays": 0, "status": "draft",
  "featured": false, "trending": false,
  "devices": ["mobile", "desktop"], "createdAt": "2026-01-01"
}
```
