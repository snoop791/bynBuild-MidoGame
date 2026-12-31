import 'package:flutter/material.dart';

import '../l10n/app_strings.dart';
import '../models/game.dart';
import '../widgets/game_card.dart';

class FavoritesScreen extends StatelessWidget {
  final AppStrings strings;
  final List<Game> games;
  final Map<String, GameCategory> categoriesBySlug;
  final void Function(Game) onOpen;
  final void Function(Game) onFavorite;

  const FavoritesScreen({
    super.key,
    required this.strings,
    required this.games,
    required this.categoriesBySlug,
    required this.onOpen,
    required this.onFavorite,
  });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(strings.t('favorites'))),
      body: games.isEmpty
          ? Center(child: Text(strings.t('emptyFav')))
          : GridView.builder(
              padding: const EdgeInsets.all(16),
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                mainAxisSpacing: 10,
                crossAxisSpacing: 10,
                childAspectRatio: .82,
              ),
              itemCount: games.length,
              itemBuilder: (context, i) {
                final g = games[i];
                return GameCard(
                  game: g,
                  category: categoriesBySlug[g.category],
                  isFavorite: true,
                  onTap: () => onOpen(g),
                  onFavorite: () => onFavorite(g),
                );
              },
            ),
    );
  }
}

class HistoryScreen extends StatelessWidget {
  final AppStrings strings;
  final List<Game> games;
  final Map<String, GameCategory> categoriesBySlug;
  final Set<String> favorites;
  final void Function() onClear;
  final void Function(Game) onOpen;
  final void Function(Game) onFavorite;

  const HistoryScreen({
    super.key,
    required this.strings,
    required this.games,
    required this.categoriesBySlug,
    required this.favorites,
    required this.onClear,
    required this.onOpen,
    required this.onFavorite,
  });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(strings.t('history')),
        actions: [
          if (games.isNotEmpty)
            IconButton(
              icon: const Icon(Icons.delete_outline),
              tooltip: strings.t('clearHistory'),
              onPressed: onClear,
            ),
        ],
      ),
      body: games.isEmpty
          ? Center(child: Text(strings.t('emptyHist')))
          : GridView.builder(
              padding: const EdgeInsets.all(16),
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                mainAxisSpacing: 10,
                crossAxisSpacing: 10,
                childAspectRatio: .82,
              ),
              itemCount: games.length,
              itemBuilder: (context, i) {
                final g = games[i];
                return GameCard(
                  game: g,
                  category: categoriesBySlug[g.category],
                  isFavorite: favorites.contains(g.slug),
                  onTap: () => onOpen(g),
                  onFavorite: () => onFavorite(g),
                );
              },
            ),
    );
  }
}
