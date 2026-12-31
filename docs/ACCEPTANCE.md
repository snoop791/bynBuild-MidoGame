# Abnahme-Matrix (Masterprompt §23) — ehrlicher Stand

Legende: ✅ implementiert & getestet · 🟡 implementiert, braucht externe Voraussetzung (Account/Secret/Freigabe) · ℹ️ Hinweis

| Kriterium | Status | Nachweis / Anmerkung |
|---|---|---|
| Website funktioniert (Build, Routing, Suche, Filter, Detail, Player) | ✅ | `pnpm build` grün; lokaler Smoke-Test (200 für `/`, `/data/games.json`, `/games-local/*`, `sw.js`, `sitemap.xml`); Vitest 6/6 |
| Website auf Netlify bereitstellbar | 🟡 | `netlify.toml` (Build/Publish/Redirects/Header) + Functions gebaut. Live-Deploy braucht dein Netlify-Konto — Anleitung INSTALLATION.md |
| GitHub-Integration (Lesen) | ✅ | Katalog/Settings werden aus `data/*.json` im Repo ausgeliefert (CDN + raw.githubusercontent für Android) |
| GitHub-Integration (Schreiben) | 🟡 | `github-content` Function + GitHub-App-Token-Code implementiert & lokal getestet (Session/Allowlist-Pfade). Aktiv wird es erst mit OAuth-App/GitHub-App-Env in Netlify (CONFIGURATION.md). Ohne Konfiguration: ehrlicher Demo-Modus (LocalStorage + JSON-Export) |
| Administration geschützt | 🟡/✅ | OAuth + Allowlist + signierte Session gebaut & getestet (401/403/400-Pfade lokal verifiziert). Scharf geschaltet erst mit Env-Variablen. Demo-Modus ist als solcher gekennzeichnet und nicht für Produktion gedacht |
| Spieleverwaltung (CRUD, Massenbearbeitung, Veröffentlichen) | ✅ | Admin → Spiele (lokal sofort wirksam; Server-Modus committet nach GitHub) |
| Import-System (JSON/CSV, 50/100/200/custom, Duplikate, Lizenzwarnung, Vorschau, Fehlerbericht, ZIP-Prüfung) | ✅ | Browser-Import + `scripts/generate-catalog.mjs`; Parser-Tests grün; ZIP wird geprüft (Dateien danach ins Repo committen — dokumentiert) |
| Spielinhalte korrekt angezeigt | ✅ | 12 lokale Spiele werden statisch ausgeliefert und sind spielbar; externe mit Fehler-Fallback „Extern öffnen“ |
| 1.000 Spiele im Startkatalog | 🟡 | 18 geprüfte veröffentlichte Spiele (12 eigene + 6 externe, URLs HTTP-geprüft). **Keine Fake-Einträge.** Der Weg auf 1.000 ist der dokumentierte Import-Prozess mit lizenzgeprüften Quelllisten (docs/GAMES.md) — braucht deine lizenzierte Quelldatei als externe Voraussetzung |
| Android-Projekt vollständig | ✅ (Code) | Komplette Flutter-App (Screens, Player mit Allowlist, Services, Tests) + natives Scaffold + Wrapper + Icons. Lokal per `dart format` Syntax-geprüft; Voll-Analyse/Test läuft in CI (kein Flutter-SDK in dieser Build-Umgebung) |
| APK erfolgreich gebaut | 🟡 | `android-build.yml` baut Debug immer; Release signiert mit Secrets bzw. markiert als Debug-Signatur. Erster echter Build erfolgt nach Repo-Push in GitHub Actions (Artefakt) |
| Tests erfolgreich | ✅ (teilw. lokal) | Website: Vitest 6/6 + TypeScript + Build lokal grün. Flutter: Unit-Tests (Modelle/Suche/Sortierung) + Widget-Test vorhanden, Ausführung in CI. Functions: Session/Auth/Allowlist lokal per Node verifiziert |
| Dokumentation vorhanden | ✅ | README, INSTALLATION, CONFIGURATION, SECURITY, docs/ARCHITECTURE, docs/GAMES, diese Matrix |
| ZIP vollständig erstellt | ✅ | `MidoGameVerse-Complete.zip` (ohne `node_modules`) |

## Externe Voraussetzungen (vom Betreiber zu erledigen)

1. GitHub-Repo öffentlich anlegen + Code pushen; Netlify-Site verbinden.
2. OAuth-App + GitHub-App (oder PAT) anlegen, Env-Variablen in Netlify setzen, `ADMIN_GITHUB_LOGINS` pflegen.
3. Für signierte Release-APKs: Keystore erzeugen + als GitHub-Secrets hinterlegen.
4. Rechtliche Pflichtangaben (Impressum/Datenschutz, ggf. Werbe-Consent) mit echten Betreiber-/Anbieter-Daten befüllen.
5. Lizenzgeprüfte Spielliste für den Ausbau Richtung 1.000 bereitstellen/importieren.

## Bekannte Grenzen

- WebView-HTML5-Fullscreen externer Spiele hängt von der Quelle ab; die App bietet immersive System-UI + Landscape als Ersatz und „Extern öffnen“ als Fallback.
- Werbecode-Rendering (dangerouslySetInnerHTML) ist nur dem allowlist-geprüften Admin vorbehalten; AdSense-Freischaltung/Datenschutz obliegt dem Betreiber.
- Ohne Server-Konfiguration ist der Admin ein lokaler Zustand (Export für GitHub-Commit im System-Tab) — bewusst ehrlich statt Fake-Erfolg.
