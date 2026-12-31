# Shared Models

Gemeinsames Datenmodell für Website (TypeScript) und Android (Dart):

- Schema: `../schemas/game.schema.json` (JSON Schema, Draft 2020-12)
- Website-Typen: `website/src/types.ts`
- Flutter-Modelle: `android/lib/models/game.dart`

Alle drei beschreiben exakt die Felder von `data/games.json`. Änderungen am Schema an allen drei Stellen spiegeln (Single Source of Truth ist das Schema + `scripts/validate-data.mjs`).
