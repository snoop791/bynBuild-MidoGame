import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';

import 'l10n/app_strings.dart';
import 'models/game.dart';
import 'screens/favorites_history.dart';
import 'screens/game_detail_screen.dart';
import 'screens/games_screen.dart';
import 'screens/home_screen.dart';
import 'screens/search_screen.dart';
import 'screens/settings_screen.dart';
import 'screens/splash_screen.dart';
import 'services/catalog_service.dart';
import 'services/storage_service.dart';

void main() {
  runApp(const MidoGameVerseApp());
}

ThemeData _themeFor(String name, Brightness brightness) {
  final base = switch (name) {
    'cyber' => ColorScheme.fromSeed(
      seedColor: const Color(0xFF22D3EE),
      brightness: brightness,
    ),
    'royal' => ColorScheme.fromSeed(
      seedColor: const Color(0xFFE879F9),
      brightness: brightness,
    ),
    _ => ColorScheme.fromSeed(
      seedColor: const Color(0xFFA855F7),
      brightness: brightness,
    ),
  };
  return ThemeData(colorScheme: base, useMaterial3: true);
}

class MidoGameVerseApp extends StatefulWidget {
  const MidoGameVerseApp({super.key});

  @override
  State<MidoGameVerseApp> createState() => _MidoGameVerseAppState();
}

class _MidoGameVerseAppState extends State<MidoGameVerseApp> {
  String _lang = 'de';
  String _theme = 'midnight';
  bool _ready = false;
  List<Game> _games = [];
  List<GameCategory> _categories = fallbackCategories;
  bool _fromRemote = false;
  Set<String> _favorites = {};
  List<String> _history = [];
  int _tab = 0;
  String _gamesCategory = 'all';

  Map<String, GameCategory> get _bySlug => {
    for (final c in _categories) c.slug: c,
  };
  AppStrings get _s => AppStrings(_lang);

  @override
  void initState() {
    super.initState();
    _boot();
  }

  Future<void> _boot() async {
    _lang = await StorageService.instance.language();
    _theme = await StorageService.instance.theme();
    await _reloadCatalog(first: true);
    if (mounted) setState(() => _ready = true);
  }

  Future<void> _reloadCatalog({bool first = false}) async {
    final result = await CatalogService.instance.load();
    _favorites = (await StorageService.instance.favorites()).toSet();
    _history = await StorageService.instance.history();
    if (!mounted) return;
    setState(() {
      _games = result.games;
      _categories = result.categories;
      _fromRemote = result.fromRemote;
      if (first) _ready = true;
    });
  }

  Future<void> _toggleFavorite(Game g) async {
    await StorageService.instance.toggleFavorite(g.slug);
    _favorites = (await StorageService.instance.favorites()).toSet();
    if (mounted) setState(() {});
  }

  Future<void> _pushHistory(Game g) async {
    await StorageService.instance.pushHistory(g.slug);
    _history = await StorageService.instance.history();
  }

  void _openGame(Game g) {
    _pushHistory(g);
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => GameDetailScreen(
          strings: _s,
          game: g,
          allGames: _games,
          categoriesBySlug: _bySlug,
          isFavorite: _favorites.contains(g.slug),
          onFavorite: _toggleFavorite,
          onPushHistory: _pushHistory,
        ),
      ),
    );
  }

  void _openCategory(String slug) {
    setState(() {
      _gamesCategory = slug;
      _tab = 1;
    });
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'MidoGameVerse',
      debugShowCheckedModeBanner: false,
      theme: _themeFor(_theme, Brightness.dark),
      locale: Locale(_lang),
      supportedLocales: const [Locale('de'), Locale('en'), Locale('ar')],
      localizationsDelegates: const [
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      home: !_ready
          ? const SplashScreen()
          : Scaffold(
              appBar: AppBar(
                title: const Text('🎮 MidoGameVerse'),
                actions: [
                  IconButton(
                    icon: const Icon(Icons.search),
                    onPressed: () => Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) => SearchScreen(
                          strings: _s,
                          games: _games,
                          categoriesBySlug: _bySlug,
                          favorites: _favorites,
                          onOpen: _openGame,
                          onFavorite: _toggleFavorite,
                        ),
                      ),
                    ),
                  ),
                  IconButton(
                    icon: const Icon(Icons.favorite),
                    onPressed: () => Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) => FavoritesScreen(
                          strings: _s,
                          games: _games
                              .where((g) => _favorites.contains(g.slug))
                              .toList(),
                          categoriesBySlug: _bySlug,
                          onOpen: _openGame,
                          onFavorite: _toggleFavorite,
                        ),
                      ),
                    ),
                  ),
                ],
              ),
              body: IndexedStack(
                index: _tab,
                children: [
                  HomeScreen(
                    strings: _s,
                    games: _games,
                    categoriesBySlug: _bySlug,
                    favorites: _favorites,
                    fromRemote: _fromRemote,
                    onRefresh: _reloadCatalog,
                    onOpen: _openGame,
                    onFavorite: _toggleFavorite,
                    onOpenCategory: _openCategory,
                  ),
                  GamesScreen(
                    strings: _s,
                    games: _games,
                    categories: _categories,
                    categoriesBySlug: _bySlug,
                    favorites: _favorites,
                    initialCategory: _gamesCategory,
                    onOpen: _openGame,
                    onFavorite: _toggleFavorite,
                  ),
                  CategoriesScreen(
                    strings: _s,
                    categories: _categories,
                    games: _games,
                    onOpenCategory: _openCategory,
                  ),
                  HistoryScreen(
                    strings: _s,
                    games: _history
                        .map((s) => _games.where((g) => g.slug == s))
                        .where((l) => l.isNotEmpty)
                        .map((l) => l.first)
                        .toList(),
                    categoriesBySlug: _bySlug,
                    favorites: _favorites,
                    onClear: () async {
                      await StorageService.instance.clearHistory();
                      _history = [];
                      if (mounted) setState(() {});
                    },
                    onOpen: _openGame,
                    onFavorite: _toggleFavorite,
                  ),
                  SettingsScreen(
                    strings: _s,
                    theme: _theme,
                    onLanguageChanged: (l) async {
                      await StorageService.instance.setLanguage(l);
                      if (mounted) setState(() => _lang = l);
                    },
                    onThemeChanged: (t) async {
                      await StorageService.instance.setTheme(t);
                      if (mounted) setState(() => _theme = t);
                    },
                    onCatalogChanged: _reloadCatalog,
                  ),
                ],
              ),
              bottomNavigationBar: NavigationBar(
                selectedIndex: _tab,
                onDestinationSelected: (i) => setState(() => _tab = i),
                destinations: [
                  NavigationDestination(
                    icon: const Icon(Icons.home_outlined),
                    selectedIcon: const Icon(Icons.home),
                    label: _s.t('home'),
                  ),
                  NavigationDestination(
                    icon: const Icon(Icons.sports_esports_outlined),
                    selectedIcon: const Icon(Icons.sports_esports),
                    label: _s.t('games'),
                  ),
                  NavigationDestination(
                    icon: const Icon(Icons.category_outlined),
                    selectedIcon: const Icon(Icons.category),
                    label: _s.t('categories'),
                  ),
                  NavigationDestination(
                    icon: const Icon(Icons.history),
                    label: _s.t('history'),
                  ),
                  NavigationDestination(
                    icon: const Icon(Icons.settings_outlined),
                    selectedIcon: const Icon(Icons.settings),
                    label: _s.t('settings'),
                  ),
                ],
              ),
            ),
    );
  }
}
