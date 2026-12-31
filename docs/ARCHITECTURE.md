# Architektur — MidoGameVerse

## Überblick

```
Besucher ──► Netlify CDN ──► React-SPA (website/dist, PWA)
                     │
                     ├─ /data/*.json (Katalog, aus GitHub-Repo gebaut/committed)
                     ├─ /games-local/* (eigene HTML5-Spiele, statisch)
                     └─ /.netlify/functions/github-auth|github-content ──► GitHub API (GitHub App)
                                          ▲ Admin speichert data/*.json (1 Commit je Aktion)
Android (Flutter) ──► lädt data/games.json von raw.githubusercontent (oder Asset-Fallback)
GitHub Actions ──► website-ci / android-build / quality-check
```

**Single Source of Truth:** `data/` im GitHub-Repo (`games.json`, `categories.json`, `homepage.json`, `settings.json`, `translations.json`). `scripts/sync-data.mjs` kopiert die Dateien bei jedem Build nach `website/public/data/` (CDN für Web/Android-Fetch), `website/src/data/` (gebündelter Fallback) und `android/assets/data/` (App-Fallback). Neue Spiele = JSON-Commit → Netlify-Rebuild + Android lädt live — **kein APK-Rebuild**.

## Website (website/)

React-SPA (React 18, TypeScript, Vite 5, Tailwind 3, React Router 6):

- `src/pages/` — Home (Hero-Slider + konfigurierbare Sections), Games/Kategorie, Detail, Player, Suche, Favoriten, Verlauf, Einstellungen, Kategorien, Datenschutz/Impressum, Admin (Login-Gate, Dashboard, Spiele-CRUD, Import, Design, Startseite, Werbung, SEO, System).
- `src/catalog.tsx` — lädt den Katalog (Fetch → gebündelter Fallback), verwaltet Admin-Speicher (`persistGames/Settings/Homepage`): Server-Modus via Netlify-Function, sonst lokaler Override (Demo) + Protokoll.
- `src/store.ts` — LocalStorage: Favoriten, Verlauf, Sprache/Theme/Light, Demo-Session, Admin-Overrides.
- `src/i18n.tsx` — DE/EN/AR, Arabisch mit `dir=rtl`.
- `src/utils.ts` — slugify, Suche, Sortierung, Import-Parser (JSON/CSV) mit Validierung/Duplikaterkennung (getestet).
- Themes: CSS-Variablen (`midnight`, `cyber`, `royal` + `.light`), in `data/settings.json` vorbelegt, im Admin umschaltbar.
- PWA: `public/manifest.webmanifest`, `public/sw.js` (App-Shell-Cache, Katalog Stale-While-Revalidate, Offline-Fallback, Update-Skip-Waiting).
- SEO: OG/Canonical im `index.html`, `scripts/generate-sitemap.mjs` erzeugt `sitemap.xml` aus dem Katalog, `robots.txt`, Meta per Seite/Daten (`settings.seo`).
- Werbung: `AdSlot`-Komponente rendert nur Admin-konfigurierte Codes (global abschaltbar, Gerät/Position).

## Backend (netlify/)

Zwei Functions (Node, ESM), gemeinsame `_lib/`:

- `github-auth`: OAuth-Flow (login/callback/me/logout), State-Cookie, Code-Austausch serverseitig, Allowlist `ADMIN_GITHUB_LOGINS`, signierte Session (`_lib/session.mjs`, HMAC, HttpOnly/Secure/SameSite=Lax).
- `github-content`: Session-pflichtig; Allowlist-Pfade; max. 2 MB; schreibt per Contents-API (`_lib/github.mjs`: GitHub-App-Installation-Token via RS256-JWT, PAT-Fallback nur serverseitig). Versionierung/Konflikte über File-SHA (wird je Schreibvorgang frisch gelesen).

## Android (android/ — Flutter-Projekt im Unterordner `android/`)

Struktur: `lib/main.dart` (Shell, NavigationBar, Theme/Locale-State), `lib/models/game.dart`, `lib/services/` (`catalog_service` Remote→Asset, `storage_service` SharedPreferences), `lib/l10n/app_strings.dart` (DE/EN/AR), `lib/widgets/game_card.dart`, `lib/screens/` (Splash/Home/Games/Kategorien/Suche/Detail/Favoriten/Verlauf/Einstellungen), `lib/player/player_screen.dart` (WebView mit Allowlist aus Katalog-Hosts, Fortschritt/Fehler, immersiver Vollbild + Landscape, Extern-Öffnen via url_launcher)Teilen kopiert per Zwischenablage (keine Fake-Buttons).

Natives Scaffold: Kotlin DSL, `namespace/applicationId = com.midogameverse.app`, Release-Signatur nur aus `key.properties` (CI-Secrets), Gradle-Wrapper 8.9 liegt bei, Launcher-Icons generiert.

## Datenmodell (Spiel)

`id, slug, title, description{de,en,ar}, category, tags[], developer, source, license, playUrl, embedType(local|external), thumbnail, rating(0–5), plays, status(published|draft), featured, trending, devices[], createdAt` — validiert durch `scripts/validate-data.mjs` (Pflichtfelder, Kategorien, Duplikate, URL-Schema) und im Import-Manager.

## CI/CD

- `website-ci.yml`: pnpm install (frozen) → typecheck → Vitest → Build (sync + sitemap) → Artefakt.
- `android-build.yml`: Flutter → pub get → analyze → test → Debug-APK (immer) → Release-APK (signiert, wenn Secrets vorhanden; sonst Debug-Signatur, markiert) → Artefakte.
- `quality-check.yml`: Datenvalidierung, Import-Trockentest, Secret-Scan, Website + Android Checks.
- Netlify: Git-Push → Build (`corepack enable pnpm && pnpm --dir website install && pnpm --dir website run build`) → CDN-Deploy; SPA-Fallback + Cache-Header in `netlify.toml`.

## Erweiterbarkeit

DB-Vorbereitung: Alle Datenzugriffe laufen über `data/*.json` + die beiden Functions — später kann ein `catalog_service`/Function-Austausch gegen eine echte Datenbank ergänzt werden, ohne UI/API zu ändern. Neue Sprachen: Eintrag in `translations.json` + `AppStrings`/Locale-Liste.
