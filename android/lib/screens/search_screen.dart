import 'package:flutter/material.dart';

import '../l10n/app_strings.dart';
import '../models/game.dart';
import '../widgets/game_card.dart';

/// Dedizierte Suche (auch als Ziel des Home-Suchicons).
class SearchScreen extends StatefulWidget {
  final AppStrings strings;
  final List<Game> games;
  final Map<String, GameCategory> categoriesBySlug;
  final Set<String> favorites;
  final void Function(Game) onOpen;
  final void Function(Game) onFavorite;

  const SearchScreen({
    super.key,
    required this.strings,
    required this.games,
    required this.categoriesBySlug,
    required this.favorites,
    required this.onOpen,
    required this.onFavorite,
  });

  @override
  State<SearchScreen> createState() => _SearchScreenState();
}

class _SearchScreenState extends State<SearchScreen> {
  String _q = '';

  @override
  Widget build(BuildContext context) {
    final s = widget.strings;
    final results = searchGames(widget.games, _q);
    return Scaffold(
      appBar: AppBar(title: Text(s.t('search'))),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(16),
            child: SearchBar(
              autofocus: true,
              hintText: s.t('searchHint'),
              leading: const Icon(Icons.search),
              onChanged: (v) => setState(() => _q = v),
            ),
          ),
          Expanded(
            child: results.isEmpty
                ? Center(child: Text(s.t('noGames')))
                : GridView.builder(
                    padding: const EdgeInsets.all(16),
                    gridDelegate:
                        const SliverGridDelegateWithFixedCrossAxisCount(
                          crossAxisCount: 2,
                          mainAxisSpacing: 10,
                          crossAxisSpacing: 10,
                          childAspectRatio: .82,
                        ),
                    itemCount: results.length,
                    itemBuilder: (context, i) {
                      final g = results[i];
                      return GameCard(
                        game: g,
                        category: widget.categoriesBySlug[g.category],
                        isFavorite: widget.favorites.contains(g.slug),
                        onTap: () => widget.onOpen(g),
                        onFavorite: () => widget.onFavorite(g),
                      );
                    },
                  ),
          ),
        ],
      ),
    );
  }
}
