import 'dart:async';

import 'package:flutter/material.dart';

import '../l10n/app_strings.dart';
import '../models/game.dart';
import '../widgets/game_card.dart';

class HomeScreen extends StatefulWidget {
  final AppStrings strings;
  final List<Game> games;
  final Map<String, GameCategory> categoriesBySlug;
  final Set<String> favorites;
  final bool fromRemote;
  final Future<void> Function() onRefresh;
  final void Function(Game) onOpen;
  final void Function(Game) onFavorite;
  final void Function(String) onOpenCategory;

  const HomeScreen({
    super.key,
    required this.strings,
    required this.games,
    required this.categoriesBySlug,
    required this.favorites,
    required this.fromRemote,
    required this.onRefresh,
    required this.onOpen,
    required this.onFavorite,
    required this.onOpenCategory,
  });

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _heroIndex = 0;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(seconds: 5), (_) {
      final featured = widget.games.where((g) => g.featured).toList();
      if (featured.length < 2 || !mounted) return;
      setState(() => _heroIndex = (_heroIndex + 1) % featured.length);
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = widget.strings;
    final games = widget.games;
    final featured = games.where((g) => g.featured).toList();
    final scheme = Theme.of(context).colorScheme;
    return RefreshIndicator(
      onRefresh: widget.onRefresh,
      child: ListView(
        padding: const EdgeInsets.only(bottom: 24),
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 16, 16, 0),
            child: Container(
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(24),
                gradient: LinearGradient(
                  colors: [scheme.primary, scheme.secondary],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
              ),
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'MidoGameVerse',
                    style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                      color: Colors.white,
                      fontWeight: FontWeight.w900,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Your World. Your Games.',
                    style: TextStyle(
                      color: Colors.white.withValues(alpha: .85),
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    s.t(widget.fromRemote ? 'remoteHint' : 'offlineHint'),
                    style: TextStyle(
                      color: Colors.white.withValues(alpha: .75),
                      fontSize: 12,
                    ),
                  ),
                ],
              ),
            ),
          ),
          if (featured.isNotEmpty) ...[
            const SizedBox(height: 16),
            SizedBox(
              height: 200,
              child: PageView.builder(
                itemCount: featured.length,
                controller: PageController(viewportFraction: .88),
                onPageChanged: (i) => setState(() => _heroIndex = i),
                itemBuilder: (context, i) {
                  final g = featured[i];
                  return Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 6),
                    child: ClipRRect(
                      borderRadius: BorderRadius.circular(20),
                      child: Stack(
                        fit: StackFit.expand,
                        children: [
                          Image.network(
                            g.thumbnail,
                            fit: BoxFit.cover,
                            errorBuilder: (_, __, ___) => Container(
                              color: scheme.surfaceContainerHighest,
                              alignment: Alignment.center,
                              child: const Text(
                                '🎮',
                                style: TextStyle(fontSize: 48),
                              ),
                            ),
                          ),
                          Container(
                            decoration: BoxDecoration(
                              gradient: LinearGradient(
                                colors: [
                                  Colors.transparent,
                                  Colors.black.withValues(alpha: .75),
                                ],
                                begin: Alignment.topCenter,
                                end: Alignment.bottomCenter,
                              ),
                            ),
                          ),
                          PositionedDirectional(
                            bottom: 12,
                            start: 16,
                            end: 16,
                            child: Row(
                              children: [
                                Expanded(
                                  child: Text(
                                    g.title,
                                    style: const TextStyle(
                                      color: Colors.white,
                                      fontSize: 20,
                                      fontWeight: FontWeight.w900,
                                    ),
                                  ),
                                ),
                                FilledButton.icon(
                                  onPressed: () => widget.onOpen(g),
                                  icon: const Icon(Icons.play_arrow),
                                  label: Text(s.t('play')),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  );
                },
              ),
            ),
            const SizedBox(height: 8),
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: List.generate(
                featured.length,
                (i) => Container(
                  margin: const EdgeInsets.symmetric(horizontal: 3),
                  width: i == _heroIndex ? 20 : 8,
                  height: 8,
                  decoration: BoxDecoration(
                    color: i == _heroIndex
                        ? scheme.primary
                        : scheme.outlineVariant,
                    borderRadius: BorderRadius.circular(99),
                  ),
                ),
              ),
            ),
          ],
          GameRow(
            title: s.t('featured'),
            games: featured,
            categoriesBySlug: widget.categoriesBySlug,
            favorites: widget.favorites,
            onOpen: widget.onOpen,
            onFavorite: widget.onFavorite,
          ),
          GameRow(
            title: s.t('trending'),
            games: games.where((g) => g.trending).toList(),
            categoriesBySlug: widget.categoriesBySlug,
            favorites: widget.favorites,
            onOpen: widget.onOpen,
            onFavorite: widget.onFavorite,
          ),
          GameRow(
            title: s.t('popular'),
            games: sortGames(games, 'popular').take(10).toList(),
            categoriesBySlug: widget.categoriesBySlug,
            favorites: widget.favorites,
            onOpen: widget.onOpen,
            onFavorite: widget.onFavorite,
          ),
          GameRow(
            title: s.t('new'),
            games: sortGames(games, 'new').take(10).toList(),
            categoriesBySlug: widget.categoriesBySlug,
            favorites: widget.favorites,
            onOpen: widget.onOpen,
            onFavorite: widget.onFavorite,
          ),
          GameRow(
            title: s.t('toprated'),
            games: sortGames(games, 'toprated').take(10).toList(),
            categoriesBySlug: widget.categoriesBySlug,
            favorites: widget.favorites,
            onOpen: widget.onOpen,
            onFavorite: widget.onFavorite,
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 24, 16, 8),
            child: Text(
              s.t('categories'),
              style: Theme.of(context).textTheme.titleLarge
                  ?.copyWith(fontWeight: FontWeight.w800),
            ),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Wrap(
              spacing: 8,
              runSpacing: 8,
              children: widget.categoriesBySlug.values
                  .map(
                    (c) => ActionChip(
                      avatar: Text(c.icon),
                      label: Text(c.label(s.lang)),
                      onPressed: () => widget.onOpenCategory(c.slug),
                    ),
                  )
                  .toList(),
            ),
          ),
          if (games.isEmpty)
            Padding(
              padding: const EdgeInsets.all(24),
              child: Text(s.t('noGames'), textAlign: TextAlign.center),
            ),
        ],
      ),
    );
  }
}
