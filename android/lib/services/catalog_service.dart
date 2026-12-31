import 'dart:convert';

import 'package:flutter/services.dart';
import 'package:http/http.dart' as http;

import '../models/game.dart';
import 'storage_service.dart';

class CatalogResult {
  final List<Game> games;
  final List<GameCategory> categories;
  final bool fromRemote;
  final String sourceLabel;
  const CatalogResult(
    this.games,
    this.categories,
    this.fromRemote,
    this.sourceLabel,
  );
}

/// Lädt den zentralen Spielekatalog zur Laufzeit (kein APK-Rebuild für neue Spiele nötig).
/// Reihenfolge: Remote-URL (Einstellungen) -> gebündeltes Asset assets/data/games.json.
class CatalogService {
  CatalogService._();
  static final CatalogService instance = CatalogService._();

  Future<CatalogResult> load() async {
    final url = await StorageService.instance.catalogUrl();
    final cats = await _loadCategories();
    // 1) Remote
    try {
      final uri = Uri.tryParse(url);
      if (uri != null && (uri.scheme == 'https' || uri.scheme == 'http')) {
        final res = await http.get(uri).timeout(const Duration(seconds: 12));
        if (res.statusCode == 200) {
          final decoded = jsonDecode(utf8.decode(res.bodyBytes));
          if (decoded is List) {
            final games = parseGamesJson(decoded)
                .where((g) => g.isPublished)
                .toList();
            return CatalogResult(games, cats, true, url);
          }
        }
      }
    } catch (_) {
      // Fallback unten
    }
    // 2) Asset-Fallback
    try {
      final raw = await rootBundle.loadString('assets/data/games.json');
      final decoded = jsonDecode(raw);
      if (decoded is List) {
        final games = parseGamesJson(decoded)
            .where((g) => g.isPublished)
            .toList();
        return CatalogResult(games, cats, false, 'assets/data/games.json');
      }
    } catch (_) {}
    return CatalogResult([], cats, false, 'leer');
  }

  Future<List<GameCategory>> _loadCategories() async {
    try {
      final raw = await rootBundle.loadString('assets/data/categories.json');
      final decoded = jsonDecode(raw);
      if (decoded is List) return parseCategoriesJson(decoded);
    } catch (_) {}
    return fallbackCategories;
  }

  /// Relative Spiel-URLs (lokale Spiele) gegen die Website-Basis auflösen.
  Future<String> resolvePlayUrl(Game game) async {
    final url = game.playUrl.trim();
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    final base = (await StorageService.instance.siteBaseUrl()).replaceAll(
      RegExp(r'/$'),
      '',
    );
    if (url.startsWith('/')) return '$base$url';
    return '$base/$url';
  }

  /// Hosts erlaubter Spiel-Domains aus dem Katalog (WebView-Allowlist).
  Future<Set<String>> allowedHosts(List<Game> games) async {
    final hosts = <String>{};
    final base = await StorageService.instance.siteBaseUrl();
    final b = Uri.tryParse(base);
    if (b != null && b.host.isNotEmpty) hosts.add(b.host);
    for (final g in games) {
      final u = Uri.tryParse(g.playUrl);
      if (u != null && u.host.isNotEmpty) hosts.add(u.host);
    }
    return hosts;
  }
}
