# ✅ MidoGameVerse fertigstellen — Schritt für Schritt

Arbeite die Schritte der Reihe nach ab. Alles ist kostenlos (GitHub Free + Netlify Free, keine Kreditkarte). Plane ca. 30–45 Minuten.

---

## Schritt 1 — ZIP entpacken

`MidoGameVerse-Complete.zip` herunterladen und entpacken. Du erhältst einen Ordner `MidoGameVerse/` mit dem kompletten Projekt.

## Schritt 2 — Öffentliches GitHub-Repository erstellen

1. Auf [github.com](https://github.com) einloggen → **+ → New repository**
2. Name: `MidoGameVerse` · auf **Public** stellen · **keine** README/LICENSE-Checkbox anhaken → **Create repository**

## Schritt 3 — Code hochladen (Variante A: Browser)

1. Im neuen Repo: **uploading an existing file** → alle Dateien/Ordner aus `MidoGameVerse/` hineinziehen (die Dateien **innerhalb** des Ordners, nicht den Ordner selbst)
2. **Commit changes** → warten, bis der Upload fertig ist

**Variante B: Terminal (schneller, z. B. Termux)**

```bash
cd ~/MidoGameVerse
git init -b main
git add .
git commit -m "MidoGameVerse: vollständige Gaming-Plattform"
git remote add origin https://github.com/DEINNAME/MidoGameVerse.git
git push -u origin main
```

> ⚠️ Öffentliches Repo: Es sind **keine** Secrets enthalten. Niemals `.env`, Keystores oder `key.properties` committen.

## Schritt 4 — GitHub Actions prüfen (ca. 5–10 Min.)

1. Repo → Tab **Actions**
2. Drei Workflows sollten grün durchlaufen: `website-ci`, `quality-check`, `android-build`
3. Beim Workflow `android-build` → letzten Lauf öffnen → unten Artefakte **`app-debug-apk`** und **`app-release-apk`** herunterladen (Test-APK aufs Handy laden und kurz durchklicken)

Falls ein Workflow rot ist: Fehlermeldung öffnen, Scrollen bis zum Fehler — meist Tippfehler in Schritt 10 (falscher OWNER-Name). Der Code selbst ist getestet.

## Schritt 5 — Netlify verbinden

1. Auf [netlify.com](https://app.netlify.com) kostenlos registrieren (mit GitHub anmelden geht am schnellsten)
2. **Add new site → Import an existing repository** → GitHub verbinden → Repo `MidoGameVerse` wählen
3. Build-Einstellungen werden automatisch aus `netlify.toml` gelesen → **Deploy site**
4. Nach 2–4 Minuten erscheint deine URL, z. B. `https://midogameverse-xxxxx.netlify.app` — **notieren** (brauchst du für Schritt 6+9)

Ohne eigene Domain funktioniert alles mit dieser URL. Später kannst du in Netlify unter *Domain settings* kostenlos eine Subdomain wählen oder eine eigene Domain verbinden.

## Schritt 6 — GitHub-OAuth-App erstellen (für den Admin-Login)

1. GitHub → *Settings → Developer settings → OAuth Apps → New OAuth App*
2. Werte (mit deiner Netlify-URL aus Schritt 5):
   - **Homepage URL:** `https://DEINE-NETLIFY-URL`
   - **Authorization callback URL:** `https://DEINE-NETLIFY-URL/.netlify/functions/github-auth?action=callback`
3. **Register application** → **Client ID** kopieren, dann **Generate a new client secret** → Secret kopieren

## Schritt 7 — GitHub-App erstellen (fürs Speichern aus dem Admin)

1. GitHub → *Settings → Developer settings → GitHub Apps → New GitHub App*
2. Name: `MidoGameVerse-Netlify`, Homepage: deine Netlify-URL
3. **Repository permissions:** *Metadata: Read only*, **Contents: Read and write** (mehr nicht!)
4. Alle anderen Häkchen aus → **Create GitHub App**
5. Oben rechts **Install App** → nur das Repo `MidoGameVerse` auswählen → **Install**
6. Auf der App-Seite die **App ID** und die **Installation ID** ablesen (stehen auf der Seite)
7. *Private keys → Generate a private key* → die heruntergeladene `.pem`-Datei ist dein Schlüssel — **sicher verwahren, nie ins Repo stellen.** Du brauchst ihren Inhalt in Schritt 8.

> Alternative statt GitHub-App: Persönliches Zugriffstoken (fein granuliert, nur *Contents: Read and write* auf dieses Repo) — dann `GITHUB_TOKEN` setzen und Schritt 7 überspringen.

## Schritt 8 — Secrets in Netlify eintragen

Netlify → deine Site → **Environment variables → Add a variable**. Lege an:

| Variable | Wert |
|---|---|
| `GITHUB_OAUTH_CLIENT_ID` | Client ID aus Schritt 6 |
| `GITHUB_OAUTH_CLIENT_SECRET` | Secret aus Schritt 6 |
| `ADMIN_GITHUB_LOGINS` | dein GitHub-Name (z. B. `mido`), Komma-Liste erlaubt |
| `SESSION_SECRET` | Zufallsstring ≥ 32 Zeichen — erzeugen z. B. mit `openssl rand -hex 32` (Termux/PC) oder einem Passwort-Generator |
| `GITHUB_APP_ID` | App ID aus Schritt 7 |
| `GITHUB_APP_INSTALLATION_ID` | Installation ID aus Schritt 7 |
| `GITHUB_APP_PRIVATE_KEY` | Inhalt der `.pem`-Datei aus Schritt 7 (Zeilenumbrüche als `\n` erlaubt) |
| `GITHUB_OWNER` | dein GitHub-Name |
| `GITHUB_REPO` | `MidoGameVerse` |
| `GITHUB_BRANCH` | `main` |
| `SITE_URL` | `https://DEINE-NETLIFY-URL` |

## Schritt 9 — Neu deployen + Admin testen

1. Netlify → **Deploys → Trigger deploy → Deploy site**
2. Live-URL öffnen → `/admin` → **Mit GitHub anmelden** → mit deinem Account bestätigen
3. Test: Im Admin ein Spiel kurz bearbeiten/speichern → in GitHub im Repo prüfen, ob ein neuer Commit „Admin: Spielekatalog aktualisiert“ erscheint → Website aktualisiert sich automatisch
4. ⚠️ Sicherheitstest: Mit einem **zweiten** GitHub-Account ohne Allowlist einloggen versuchen → muss **403** zeigen. Erst dann ist alles sicher.
5. **Abmelden**-Knopf funktioniert? (oben rechts im Admin)

## Schritt 10 — Eigene Daten eintragen (2 Minuten)

Im Repo folgende Platzhalter ersetzen (über GitHub-Dateiansicht → Stift-Symbol, oder im Admin):

1. `data/settings.json`: `catalogUrl` → `https://raw.githubusercontent.com/DEINNAME/MidoGameVerse/main/data/games.json`, `social.github` → deine Repo-URL
2. `data/settings.json` → Footer-Text anpassen wenn gewünscht
3. Seite **Impressum** und **Datenschutz** auf der Live-Website: echte Betreiberangaben (Name, Adresse, E-Mail) eintragen — steht als Hinweis auf den Seiten; vor echtem Livegang Pflicht.

Nach jedem Commit baut Netlify automatisch neu.

## Schritt 11 — Android-App live testen & Release (optional)

1. APK aus Schritt 4 auf dem Handy installieren, Katalog lädt (Einstellungen → „Katalog: live aus GitHub“), ein Spiel starten
2. In der App: **Einstellungen → Website-Basis** auf deine Netlify-URL setzen (damit lokale Spiele in der App funktionieren)
3. Für eine **signierte Release-APK** (echtes Release):
   ```bash
   keytool -genkey -v -keystore mido-keystore.jks -alias mgv -keyalg RSA -keysize 2048 -validity 10000
   base64 -w0 mido-keystore.jks        # → Wert A
   ```
   `key.properties` mit `storeFile=../app/keystore.jks`, `keyAlias=mgv`, `storePassword=…`, `keyPassword=…` füllen → `base64 -w0 key.properties` → Wert B
4. GitHub → Repo → *Settings → Secrets and variables → Actions* → zwei Secrets: `ANDROID_KEYSTORE_BASE64` = Wert A, `ANDROID_KEY_PROPERTIES` = Wert B
5. *Actions → android-build → Run workflow* → danach Artefakt `app-release-apk` mit echter Signatur herunterladen
6. ⚠️ **Keystore + Passwörter offline sicher aufbewahren** (Verlust = künftige Updates brauchen neue Signatur). Niemals ins Repo!

## Schritt 12 — Spiele erweitern (jederzeit)

- **Admin → Import-Manager:** JSON/CSV hochladen (Vorlagen gibt es dort), Vorschau prüfen, als Entwurf übernehmen, dann im Spiele-Tab veröffentlichen
- **Eigene HTML5-Spiele:** Ordner nach `website/public/games-local/<slug>/` committen + Eintrag im Admin anlegen
- Details: `docs/GAMES.md`

## Schritt 13 — Finale Abnahme (Checkliste)

- [ ] Startseite zeigt Hero, Leaderboard, Schnellspiele; alle Spiel-Karten öffnen Detailseiten
- [ ] Mindestens 3 Spiele laufen (lokal + extern), Player-Fullscreen funktioniert
- [ ] Suche, Kategorien, Favoriten, Verlauf, Einstellungen (DE/EN/AR inkl. RTL) geprüft
- [ ] Admin: Login nur mit deinem Account, Speichern erzeugt GitHub-Commit, Logout funktioniert
- [ ] Fremd-Account wird mit 403 abgewiesen
- [ ] PWA: Website im Browser „Zum Startbildschirm hinzufügen“ testen
- [ ] Android-APK installiert, Katalog live, Spiel läuft, Zurück-Button korrekt
- [ ] Impressum/Datenschutz mit echten Daten befüllt
- [ ] Backup: Keystore + `.pem` sicher offline gespeichert

**Geschafft — MidoGameVerse ist live. 🎮**
