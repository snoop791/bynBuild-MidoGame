import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

/// Lokale Einstellungen, Favoriten und Spielverlauf (SharedPreferences).
class StorageService {
  StorageService._();
  static final StorageService instance = StorageService._();

  static const _favKey = 'mgv.favorites';
  static const _histKey = 'mgv.history';
  static const _langKey = 'mgv.lang';
  static const _themeKey = 'mgv.theme';
  static const _catalogKey = 'mgv.catalogUrl';
  static const _siteBaseKey = 'mgv.siteBaseUrl';

  /// Standard-Katalog: zentrale JSON-Datei im GitHub-Repo (in Einstellungen änderbar).
  /// Nach dem ersten Push OWNER/REPO anpassen (siehe CONFIGURATION.md).
  static const defaultCatalogUrl =
      'https://raw.githubusercontent.com/OWNER/MidoGameVerse/main/data/games.json';
  static const defaultSiteBaseUrl = 'https://midogameverse.example.com';

  Future<List<String>> _readList(String key) async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(key);
    if (raw == null || raw.isEmpty) return [];
    try {
      final v = jsonDecode(raw);
      if (v is List) return v.map((e) => e.toString()).toList();
    } catch (_) {}
    return [];
  }

  Future<void> _writeList(String key, List<String> v) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(key, jsonEncode(v));
  }

  Future<List<String>> favorites() => _readList(_favKey);
  Future<List<String>> history() => _readList(_histKey);

  Future<void> toggleFavorite(String slug) async {
    final favs = await favorites();
    if (favs.contains(slug)) {
      favs.remove(slug);
    } else {
      favs.insert(0, slug);
    }
    await _writeList(_favKey, favs);
  }

  Future<void> pushHistory(String slug) async {
    final hist = await history();
    hist.remove(slug);
    hist.insert(0, slug);
    await _writeList(_histKey, hist.take(30).toList());
  }

  Future<void> clearHistory() => _writeList(_histKey, []);

  Future<String> setting(String key, String fallback) async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(key) ?? fallback;
  }

  Future<void> setSetting(String key, String value) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(key, value);
  }

  Future<String> language() => setting(_langKey, 'de');
  Future<void> setLanguage(String v) => setSetting(_langKey, v);
  Future<String> theme() => setting(_themeKey, 'midnight');
  Future<void> setTheme(String v) => setSetting(_themeKey, v);
  Future<String> catalogUrl() => setting(_catalogKey, defaultCatalogUrl);
  Future<void> setCatalogUrl(String v) => setSetting(_catalogKey, v);
  Future<String> siteBaseUrl() => setting(_siteBaseKey, defaultSiteBaseUrl);
  Future<void> setSiteBaseUrl(String v) => setSetting(_siteBaseKey, v);
}
