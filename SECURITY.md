# Sicherheit — MidoGameVerse

## Grundsatz

Das Repository ist **öffentlich**. Es enthält **keine** Passwörter, OAuth-Secrets, GitHub-App-Private-Keys, Zugriffstoken, Zertifikate oder Produktionszugänge. Alle Secrets leben ausschließlich in Netlify-Environment-Variablen und GitHub-Actions-Secrets.

## Bedrohungsmodell & Maßnahmen

| Risiko | Maßnahme |
|---|---|
| Fremde übernehmen den Admin | GitHub-OAuth serverseitig + `ADMIN_GITHUB_LOGINS`-Allowlist (öffentlicher GitHub-Account ≢ Admin). Session = HMAC-signierter HttpOnly/Secure/SameSite-Lax-Cookie (8 h). Alle Admin-Routen und die Content-Function prüfen die Session. |
| Schreiben auf beliebige Repo-Pfade | `github-content`-Function erlaubt nur eine Pfad-Allowlist (`data/*.json`), Größenlimit 2 MB, nur POST/GET mit Session. GitHub-App-Permissions sind minimal (Metadata R + Contents RW auf dieses Repo). |
| Gestohlene/leaked Secrets | Secrets nur in Env; `quality-check`-Workflow scannt jeden Push auf PEM-Schlüssel/`SESSION_SECRET=`/Tokens; `.gitignore` schützt `.env*`, `key.properties`, Keystores. Rotation: Netlify-Env ändern + Redeploy, GitHub-App-Key neu erzeugen. |
| XSS über Werbecodes | Werbe-Slots werden ausschließlich vom allowlist-geprüften Admin serverseitig gespeichert und nur dann gerendert, wenn global aktiviert. Keine nutzergenerierten Inhalte. SDK-Fehler des Werbeanbieters liegen in dessen Verantwortung — nur vertrauenswürdige Anbieter-Codes eintragen. |
| Spiel-iFrames (Fremdinhalte) | Spieler-iframe mit `sandbox` (scripts/same-origin/forms/pointer-lock/modals), `referrerPolicy`, ohne `allow-same-origin`-Missbrauch für externe Hosts zu lockern; Fehler-Fallback ohne Datenverlust. In der Android-App zusätzlich Domain-Allowlist aus dem Katalog — andere Hosts werden blockiert und nur per Bestätigung extern geöffnet. |
| Cookies/Transport | Nur HTTPS (Netlify erzwungen), `cross-site` Cookies vermeiden (SameSite=Lax), `X-Content-Type-Options: nosniff`, Referrer-Policy in `netlify.toml`. |
| Demo-Modus-Fehlgebrauch | Die Vorschau ohne Server-Konfiguration zeigt ein deutliches Warnbanner: lokale Daten nur im Browser, **keine** echte Authentifizierung. Für Produktion OAuth/App konfigurieren (CONFIGURATION.md). |
| Missbrauch des Importers | Import läuft im Browser des Admins; URLs werden validiert (nur http/https oder `/`), Duplikate/Lizenzen werden markiert; fremde Spiele dürfen nicht importiert werden (nur eigene/freigegebene). |

## Verantwortliche Offenlegung

Sicherheitsprobleme an den Betreiber (Kontakt im Impressum der Live-Site) melden — bitte ohne öffentliche Details, bis ein Fix bereitsteht.

## Checkliste vor Livegang

- [ ] OAuth-App + GitHub-App angelegt, `SESSION_SECRET` ≥ 32 Zeichen gesetzt, `ADMIN_GITHUB_LOGINS` ohne Fremdaccounts
- [ ] Keine Secrets im Git-Re-Verlauf (`git log -p | grep -i "BEGIN.*PRIVATE KEY"` muss leer sein)
- [ ] Release-Keystore nur als GitHub-Secret, Backups des Keystore offline sicher verwahren (Verlust = neue App-Signatur)
- [ ] Impressum/Datenschutz mit echten Betreiberangaben; Werbung nur mit Freischaltung + Consent
- [ ] Upstream-Lizenzen aller externen Spiele auf den Spielseiten geprüft
