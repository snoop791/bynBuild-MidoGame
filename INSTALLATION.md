# Installation — MidoGameVerse

## Voraussetzungen (alles kostenlos)

- GitHub-Account (Free)
- Netlify-Account (Free, ohne Kreditkarte)
- Lokal: Node.js 20+, pnpm (via Corepack), optional Flutter ≥ 3.24 für lokale Android-Builds
- Für gesteuerten Admin-Zugriff ohne Kreditkarte: GitHub OAuth App + GitHub App (Anleitung CONFIGURATION.md)

## 1) Repository anlegen & Code übertragen

1. ZIP (`MidoGameVerse-Complete.zip`) entpacken, Inhalt in ein neues **öffentliches** GitHub-Repository `MidoGameVerse` pushen.
2. Branch `main` als Standard setzen.

> ⚠️ Öffentliches Repo: **niemals** Secrets committen (`.gitignore` schützt `.env`, Keystores, `key.properties`). Der Workflow `quality-check` scannt bei jedem Push nach verdächtigen Secrets.

## 2) Website lokal starten

```bash
cd website
corepack enable pnpm
pnpm install
pnpm dev          # http://localhost:5173
pnpm test         # Vitest (Import/Suche/Sortierung)
pnpm build        # Produktion: sync-data + Sitemap + tsc + vite build
```

Lokaler Admin (Demo-Modus): `/admin` → Demo-Anmeldung (nur Browser-LocalStorage, keine Sicherheit — für Produktion unbedingt Schritt 4).

## 3) Netlify verbinden (Free)

1. Netlify → *Add new site → Import an existing repository* → dieses Repo wählen.
2. Build-Einstellungen werden aus `netlify.toml` gelesen (Build-Befehl + Publish `website/dist`, Functions `netlify/functions`).
3. Deploy starten. HTTPS/CDN/Redirects sind automatisch aktiv.

## 4) Admin mit GitHub steuern (empfohlen für Produktion)

Folge der Schritt-für-Schritt-Anleitung in **CONFIGURATION.md** (OAuth App + GitHub App + Env-Variablen in Netlify). Danach:

- `/admin` → „Mit GitHub anmelden“ (nur Logins aus `ADMIN_GITHUB_LOGINS` erhalten Zugriff)
- Änderungen werden per Netlify Function als GitHub-Commit in `data/*.json` gespeichert → Netlify baut automatisch neu → Website + Android-App aktualisieren sich.

## 5) Android-APK bauen (GitHub Actions)

1. Push auf `main` (Workflow `android-build` startet) oder *Actions → android-build → Run workflow*.
2. Artefakt `app-debug-apk` herunterladen (immer verfügbar).
3. Für ein signiertes Release: Secrets `ANDROID_KEYSTORE_BASE64` + `ANDROID_KEY_PROPERTIES` im Repo hinterlegen (Anleitung CONFIGURATION.md) → Artefakt `app-release-apk` mit Release-Signatur. Ohne Secrets wird das Release-Artefakt mit Debug-Signatur gebaut (nur Testzwecke).

Lokal (optional): `cd android && flutter pub get && flutter run` bzw. `flutter build apk`.

## 6) Spielekatalog pflegen

- **Browser-Admin:** `/admin → Import-Manager` (JSON/CSV/ZIP prüfen, Vorschau, übernehmen).
- **CLI:** `node scripts/generate-catalog.mjs --input meine-liste.csv --limit 200 --apply` → erstellt Entwürfe + `import-report.json`, danach im Admin veröffentlichen.
- **Eigene HTML5-Spiele:** Ordner nach `website/public/games-local/<slug>/` (mit `index.html`) ins Repo committen, Eintrag mit `playUrl: /games-local/<slug>/index.html` anlegen.
- Nach jeder Katalogänderung: `node scripts/validate-data.mjs` muss fehlerfrei durchlaufen.

## 7) Eigene Domain (optional, kostenlos möglich)

Netlify-Site → *Domain settings* → eigene Domain aufschalten (Registrar-DNS laut Netlify-Anleitung). Danach `SITE_URL` als Netlify-Env für korrekte Sitemap-URLs setzen und `settings.json → catalogUrl/social.github` anpassen.
