# Tests

- **Website:** `website/src/utils.test.ts` (Vitest) — slugify, Suche, Sortierung, Import-Parser (JSON/CSV, Duplikate, Lizenzwarnung, URL-Validierung). Ausführen: `pnpm --dir website test`
- **Android:** `android/test/game_model_test.dart` (Modelle, Suche, Sortierung) und `android/test/widget_test.dart` (Smoke-Test Splash→Shell). Ausführen: `cd android && flutter test`
- **Daten:** `node scripts/validate-data.mjs` (Pflichtfelder, Kategorien, Duplikate)
- **CI:** `.github/workflows/website-ci.yml`, `android-build.yml`, `quality-check.yml` führen alle Suites aus.
