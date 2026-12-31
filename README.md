# 🎮 MidoGameVerse

**Your World. Your Games.**

Professionelle, vollständig eigenentwickelte Gaming-Plattform — Website (React/TypeScript/Vite/Tailwind), Android-App (Flutter), Admin-Dashboard mit GitHub-OAuth — betrieben mit **0,00 €** auf GitHub Free + Netlify Free, APK-Builds via GitHub Actions. Keine Kreditkarte, keine kostenpflichtigen Dienste, keine WordPress-/Template-Abhängigkeiten.

Sprachen: **Deutsch · English · العربية (RTL)** · PWA-installierbar · 3 Themes + Light Mode

## Schnellstart

| Ziel | Befehl |
|---|---|
| Website lokal | `cd website && corepack enable pnpm && pnpm install && pnpm dev` |
| Website bauen | `pnpm --dir website build` (inkl. Daten-Sync + Sitemap) |
| Daten prüfen | `node scripts/validate-data.mjs` |
| Spiele importieren (CLI) | `node scripts/generate-catalog.mjs --input data/sources-example.csv --limit 100 --apply` |
| Android (lokal, mit Flutter) | `cd android && flutter pub get && flutter run` |
| Android-APK | GitHub Actions → Workflow **android-build** → Artefakt herunterladen |

➡️ Ausführlich: [INSTALLATION.md](INSTALLATION.md) · [CONFIGURATION.md](CONFIGURATION.md) · [SECURITY.md](SECURITY.md) · [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) · [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md)

## Was enthalten ist

- **Website:** Dunkles Gaming-Design mit linker Sidebar-Navigation (mobil: Topbar + Bottom-Nav), Hero-Karten mit Play-Now-Buttons, Leaderboard-Bänder (Top 3 nach Bewertung, echte Daten) und Quick-Games-Porträts, konfigurierbaren Startseiten-Bereichen (Featured, Leaderboard, Trending, Beliebt, Neu, Top bewertet, Empfohlen, Schnellspiele, Kategorien, Zuletzt gespielt), Spielebibliothek mit Suche/Filter/Sortierung, Detailseiten, eigener Game-Player (Fullscreen, Neustart, Touch, Landscape-Hinweis, Fehler-Fallback „Extern öffnen“), Favoriten & Verlauf (LocalStorage), Einstellungen (Sprache RTL, 3 Themes, Light/Dark), PWA (Manifest + Service Worker + Offline-Seite), SEO (Meta/OG/Canonical, generierte `sitemap.xml`, `robots.txt`), optionale Werbung (deaktivierbar, pro Slot/Gerät).
- **12 lokal gebündelte HTML5-Spiele** (eigene MIT-Entwicklungen: Snake, Breakout, Memory, 2048, Flappy, Minesweeper, Pong, Asteroid Dodge, Simon, Whack-a-Mole, Math Quiz, Color Match) + kuratierte externe Open-Source-/Free-to-play-Spiele mit Quellen- und Lizenzangaben (siehe `data/games.json`).
- **Admin-Dashboard** (`/admin`): Statistiken, Spiele-CRUD + Massenbearbeitung, **Import-Manager** (JSON/CSV mit 50/100/200/custom-Limits, Duplikat-/Lizenzprüfung, Vorschau, Fehlerbericht, HTML5-ZIP-Prüfung), Design (Themes/Farben/Schrift/Logo), Startseiten-Editor (Reihenfolge/Limits/Aktivierung), Werbung, SEO, System (Exporte, Datenprüfung, Protokoll, Backup-Hinweise).
- **Sichere Administration:** GitHub-OAuth über Netlify Functions (serverseitig), `ADMIN_GITHUB_LOGINS`-Allowlist, signierte HttpOnly-Session, Schreibzugriff nur über eine GitHub App (Permissions: Metadata Read + Contents Read/Write) bzw. optional serverseitigen PAT-Fallback. **Niemals Secrets im Repo** — alles über Netlify-Env. Ohne Konfiguration läuft die Vorschau ehrlich im gekennzeichneten **Demo-Modus** (nur Browser-LocalStorage).
- **Android (Flutter):** Splash, Start, Bibliothek, Kategorien, Suche, Details, WebView-Player mit Domain-Allowlist/Fehlerbehandlung/immersivem Vollbild, Favoriten, Verlauf, Einstellungen (DE/EN/AR = RTL). Der Katalog wird zur Laufzeit aus `data/games.json` auf GitHub geladen — **neue Spiele ohne APK-Rebuild** (Fallback: gebündelte Kopie).
- **Automatisierung:** GitHub Push → Netlify Deploy · GitHub Actions: `website-ci.yml`, `android-build.yml` (Debug immer, Release mit Signatur-Secrets), `quality-check.yml` (Datenvalidierung, Secret-Scan, Tests).

## Zielgröße 1.000 Spiele — ehrliche Einordnung

Der Katalog startet mit **18 geprüften, veröffentlichten Spielen** (12 eigene + 6 externe, alle mit Quelle/Lizenz). Es werden **keine fremden Spiele kopiert** und keine Fake-Einträge erzeugt. Der Import-Manager + `scripts/generate-catalog.mjs` verarbeiten lizenzgeprüfte Quelllisten (JSON/CSV) in Chargen (50/100/200/individuell) — mit einer ausreichend großen, rechtmäßig verwendbaren Quelldatei erreichst du **1.000+ Einträge**; sie werden zunächst als Entwürfe angelegt und nach Lizenzprüfung im Admin veröffentlicht. Details: [docs/GAMES.md](docs/GAMES.md).

## Kostenlos-Limits (Stand der Planung)

GitHub Free: öffentliches Repo, Actions-Minuten für öffentliche Repos, API-Limits für die Contents-API (Schreibvorgänge werden im Admin gebündelt → 1 Commit pro Speicheraktion). Netlify Free: Build-Minuten/CDN/Functions im Free-Kontingent. Das System aktiviert **keine** kostenpflichtigen Ressourcen automatisch; bei ausgeschöpften Kontingenten reagiert die Website mit der gebündelten Datenkopie/Demo-Modus statt zu kosten. Exakte Live-Limits vor dem Launch auf den Anbieterseiten prüfen (siehe CONFIGURATION.md).

## Lizenz

MIT — siehe [LICENSE](LICENSE). Eingebundene Fremdspiele/-codes behalten ihre jeweiligen Lizenzen (auf jeder Spielseite angegeben).

---

*Keine Demo, keine Fake-Funktionen: Status je Funktion (implementiert / getestet / von externen Voraussetzungen abhängig) in [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md).*
