/// Datenmodelle passend zu data/games.json + data/categories.json (Web/Flutter teilen sich den Katalog).
class Game {
  final String id;
  final String slug;
  final String title;
  final Map<String, String> description;
  final String category;
  final List<String> tags;
  final String developer;
  final String source;
  final String license;
  final String playUrl;
  final String embedType; // local | external
  final String thumbnail;
  final double rating;
  final int plays;
  final String status;
  final bool featured;
  final bool trending;
  final List<String> devices;
  final String createdAt;

  const Game({
    required this.id,
    required this.slug,
    required this.title,
    required this.description,
    required this.category,
    required this.tags,
    required this.developer,
    required this.source,
    required this.license,
    required this.playUrl,
    required this.embedType,
    required this.thumbnail,
    required this.rating,
    required this.plays,
    required this.status,
    required this.featured,
    required this.trending,
    required this.devices,
    required this.createdAt,
  });

  factory Game.fromJson(Map<String, dynamic> j) {
    Map<String, String> loc(dynamic v) {
      if (v is Map) {
        return v.map((k, val) => MapEntry(k.toString(), val?.toString() ?? ''));
      }
      final s = v?.toString() ?? '';
      return {'de': s, 'en': s, 'ar': s};
    }

    List<String> strList(dynamic v) =>
        v is List ? v.map((e) => e.toString()).toList() : <String>[];

    return Game(
      id: j['id']?.toString() ?? '',
      slug: j['slug']?.toString() ?? '',
      title: j['title']?.toString() ?? 'Game',
      description: loc(j['description']),
      category: j['category']?.toString() ?? 'arcade',
      tags: strList(j['tags']),
      developer: j['developer']?.toString() ?? '',
      source: j['source']?.toString() ?? '',
      license: j['license']?.toString() ?? '',
      playUrl: j['playUrl']?.toString() ?? '',
      embedType: j['embedType']?.toString() ?? 'external',
      thumbnail: j['thumbnail']?.toString() ?? '',
      rating: (j['rating'] as num?)?.toDouble() ?? 0,
      plays: (j['plays'] as num?)?.toInt() ?? 0,
      status: j['status']?.toString() ?? 'draft',
      featured: j['featured'] == true,
      trending: j['trending'] == true,
      devices: strList(j['devices']),
      createdAt: j['createdAt']?.toString() ?? '',
    );
  }

  bool get isPublished => status == 'published';
  bool get isLocal => embedType == 'local' || playUrl.startsWith('/');

  String describe(String lang) =>
      description[lang] ?? description['de'] ?? description['en'] ?? '';
}

class GameCategory {
  final String slug;
  final Map<String, String> name;
  final String icon;
  final Map<String, String> description;

  const GameCategory({
    required this.slug,
    required this.name,
    required this.icon,
    required this.description,
  });

  factory GameCategory.fromJson(Map<String, dynamic> j) {
    Map<String, String> loc(dynamic v) => v is Map
        ? v.map((k, val) => MapEntry(k.toString(), val?.toString() ?? ''))
        : {
            'de': v?.toString() ?? '',
            'en': v?.toString() ?? '',
            'ar': v?.toString() ?? '',
          };
    return GameCategory(
      slug: j['slug']?.toString() ?? '',
      name: loc(j['name']),
      icon: j['icon']?.toString() ?? '🎮',
      description: loc(j['description']),
    );
  }

  String label(String lang) => name[lang] ?? name['de'] ?? slug;
}

List<Game> parseGamesJson(List<dynamic> list) =>
    list.whereType<Map<String, dynamic>>().map(Game.fromJson).toList();

List<GameCategory> parseCategoriesJson(List<dynamic> list) =>
    list.whereType<Map<String, dynamic>>().map(GameCategory.fromJson).toList();

/// Fallback-Kategorien, falls das Asset fehlt.
const fallbackCategories = <GameCategory>[
  GameCategory(
    slug: 'arcade',
    name: {'de': 'Arcade', 'en': 'Arcade', 'ar': 'آركيد'},
    icon: '🕹️',
    description: {},
  ),
  GameCategory(
    slug: 'puzzle',
    name: {'de': 'Puzzle', 'en': 'Puzzle', 'ar': 'ألغاز'},
    icon: '🧩',
    description: {},
  ),
  GameCategory(
    slug: 'action',
    name: {'de': 'Action', 'en': 'Action', 'ar': 'أكشن'},
    icon: '🎮',
    description: {},
  ),
  GameCategory(
    slug: 'brain',
    name: {'de': 'Denkspiele', 'en': 'Brain Games', 'ar': 'ذهنية'},
    icon: '🧠',
    description: {},
  ),
];

List<Game> searchGames(List<Game> games, String query) {
  final q = query.trim().toLowerCase();
  if (q.isEmpty) return games;
  return games.where((g) {
    return g.title.toLowerCase().contains(q) ||
        g.category.toLowerCase().contains(q) ||
        g.developer.toLowerCase().contains(q) ||
        g.tags.any((t) => t.toLowerCase().contains(q)) ||
        g.description.values.any((d) => d.toLowerCase().contains(q));
  }).toList();
}

List<Game> sortGames(List<Game> games, String mode) {
  final arr = [...games];
  switch (mode) {
    case 'popular':
      arr.sort((a, b) => b.plays.compareTo(a.plays));
      break;
    case 'toprated':
      arr.sort((a, b) => b.rating.compareTo(a.rating));
      break;
    case 'new':
      arr.sort((a, b) => b.createdAt.compareTo(a.createdAt));
      break;
    case 'az':
      arr.sort((a, b) => a.title.compareTo(b.title));
      break;
  }
  return arr;
}
