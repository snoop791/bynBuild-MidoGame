# Konfiguration — MidoGameVerse

Alle Geheimnisse ausschließlich in **Netlify Environment Variables** bzw. **GitHub Secrets** — niemals im öffentlichen Repo.

## A) GitHub OAuth (Admin-Login)

1. GitHub → *Settings → Developer settings → OAuth Apps → New*:
   - Homepage URL: `https://DEINE-SITE.netlify.app`
   - Authorization callback URL: `https://DEINE-SITE.netlify.app/.netlify/functions/github-auth?action=callback`
2. Netlify → Site → *Environment variables*:
   | Variable | Wert |
   |---|---|
   | `GITHUB_OAUTH_CLIENT_ID` | aus der OAuth-App |
   | `GITHUB_OAUTH_CLIENT_SECRET` | aus der OAuth-App (client-seitig nie verwenden) |
   | `SESSION_SECRET` | Zufallsstring ≥ 32 Zeichen (z. B. `openssl rand -hex 32`) |
   | `ADMIN_GITHUB_LOGINS` | Komma-Liste deiner Admin-Logins, z. B. `mido` (nur diese Accounts dürfen rein) |
3. Redeploy auslösen. `/admin` zeigt danach „Mit GitHub anmelden“.

## B) Schreibzugriff aufs Repo (GitHub App — empfohlen)

1. GitHub → *Settings → Developer settings → GitHub Apps → New*:
   - Permissions: **Repository metadata: Read**, **Repository contents: Read and Write** (nur für das eine Repo)
   - Subscribe-Events: keine nötig. Webhook-URL kann leer bleiben (wird nicht genutzt).
2. App installieren (nur das `MidoGameVerse`-Repo), **Installation ID** notieren.
3. Private Key (.pem) erzeugen. In Netlify-Env als mehrzeiligen String speichern — Zeilenumbrüche als `\n` zulässig (wird serverseitig normalisiert):
   | Variable | Wert |
   |---|---|
   | `GITHUB_APP_ID` | App-ID |
   | `GITHUB_APP_INSTALLATION_ID` | Installation-ID |
   | `GITHUB_APP_PRIVATE_KEY` | PEM-Inhalt |
   | `GITHUB_OWNER` | dein GitHub-Name/Org |
   | `GITHUB_REPO` | `MidoGameVerse` |
   | `GITHUB_BRANCH` | `main` |
4. Alternativ (Solo-Projekt, einfach): fein granuliertter **Personal Access Token** mit nur *Contents: Read and Write* für dieses Repo → als `GITHUB_TOKEN` in Netlify hinterlegen. Dann sind `GITHUB_APP_*` optional. Token niemals im Browser/Repo verwenden.

Die Netlify-Function `github-content` akzeptiert **nur** `data/games.json`, `data/settings.json`, `data/homepage.json`, `data/categories.json`, `data/translations.json` — andere Pfade werden abgewiesen. Ohne Konfiguration antwortet sie mit Fehler; der Admin fällt ehrlich auf den lokalen Demo-Speicher zurück (Export-Knöpfe im System-Tab).

## C) Website/SEO

| Variable | Ort | Zweck |
|---|---|---|
| `SITE_URL` | Netlify-Env (Build) | Basis für `sitemap.xml` (Standard-Beispiel: `https://midogameverse.example.com`) |
| `VITE_FUNCTIONS_BASE` | `website/.env` / Netlify | leer = gleiche Origin (Standard) |
| `VITE_CATALOG_URL` | dito | nur Anzeige in den Einstellungen |

Betreiber-/Impressumspflicht: In `data/settings.json` (`siteName`, Footer) und auf der Impressum-Seite echte Betreiberangaben eintragen (Name, Adresse, E-Mail) — vor Livegang DSGVO-konform ergänzen. Werbung (AdSense o. ä.) nur aktivieren mit eigener Anbieter-Freischaltung + Consent-Lösung; im Admin unter *Werbung* pro Slot (Desktop/Mobile) konfigurierbar, global abschaltbar.

## D) Android-Release-Signatur (GitHub Secrets)

Lokaler Keystore (einmalig, z. B. `keytool -genkey -v -keystore android/app/keystore.jks -alias mgv -keyalg RSA -keysize 2048 -validity 10000`), dann in GitHub → *Settings → Secrets and variables → Actions*:

| Secret | Inhalt |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | Base64 der `.jks`-Datei (`base64 -w0 keystore.jks`) |
| `ANDROID_KEY_PROPERTIES` | Base64 der Datei mit `storeFile=../app/keystore.jks`, `keyAlias=…`, `storePassword=…`, `keyPassword=…` (oder Klartext — Workflow kann beides) |

⚠️ Keystore + Passwörter werden **niemals** ins Repo committed (`.gitignore` + Secret-Scan).

## E) Android-URLs in der App

Einstellungen → App: *Katalog-URL* auf die echte Raw-URL deines Repos setzen (z. B. `https://raw.githubusercontent.com/DEINNAME/MidoGameVerse/main/data/games.json`) und *Website-Basis* auf deine Live-Netlify-URL. Neue Spiele erscheinen dann ohne App-Update; ohne Eingabe greift die gebündelte Kopie.

## F) Kostenlose Kontingente prüfen

Vor dem Launch aktuelle Free-Limits auf den Anbieter-Seiten gegenprüfen (GitHub Actions-Minuten öffentlich kostenlos; Netlify Free Build-Minuten/Function-Aufrufe; GitHub-API-Rate-Limits für Contents-API). Das Projekt vermeidet unnötige Commits (1 Commit pro Admin-Speicheraktion) und aktiviert keine kostenpflichtigen Ressourcen automatisch.
