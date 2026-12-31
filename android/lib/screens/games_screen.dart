import 'package:flutter/material.dart';

import '../l10n/app_strings.dart';
import '../models/game.dart';
import '../widgets/game_card.dart';

class GamesScreen extends StatefulWidget {
  final AppStrings strings;
  final List<Game> games;
  final List<GameCategory> categories;
  final Map<String, GameCategory> categoriesBySlug;
  final Set<String> favorites;
  final String initialCategory;
  final void Function(Game) onOpen;
  final void Function(Game) onFavorite;

  const GamesScreen({
    super.key,
    required this.strings,
    required this.games,
    required this.categories,
    required this.categoriesBySlug,
    required this.favorites,
    this.initialCategory = 'all',
    required this.onOpen,
    required this.onFavorite,
  });

  @override
  State<GamesScreen> createState() => _GamesScreenState();
}

class _GamesScreenState extends State<GamesScreen> {
  late String _cat;
  String _q = '';
  String _sort = 'popular';

  @override
  void initState() {
    super.initState();
    _cat = widget.initialCategory;
  }

  @override
  void didUpdateWidget(GamesScreen old) {
    super.didUpdateWidget(old);
    if (old.initialCategory != widget.initialCategory) {
      _cat = widget.initialCategory;
    }
  }

  @override
  Widget build(BuildContext context) {
    final s = widget.strings;
    var list = widget.games;
    if (_cat != 'all') list = list.where((g) => g.category == _cat).toList();
    list = searchGames(list, _q);
    list = sortGames(list, _sort);
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 0),
          child: SearchBar(
            hintText: s.t('searchHint'),
            leading: const Icon(Icons.search),
            onChanged: (v) => setState(() => _q = v),
          ),
        ),
        SizedBox(
          height: 46,
          child: ListView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
            children: [
              Padding(
                padding: const EdgeInsetsDirectional.only(end: 6),
                child: ChoiceChip(
                  label: Text(s.t('games')),
                  selected: _cat == 'all',
                  onSelected: (_) => setState(() => _cat = 'all'),
                ),
              ),
              ...widget.categories.map(
                (c) => Padding(
                  padding: const EdgeInsetsDirectional.only(end: 6),
                  child: ChoiceChip(
                    label: Text('${c.icon} ${c.label(s.lang)}'),
                    selected: _cat == c.slug,
                    onSelected: (_) => setState(() => _cat = c.slug),
                  ),
                ),
              ),
            ],
          ),
        ),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: Row(
            children: [
              Text(
                '${list.length} · ${s.t('games')}',
                style: TextStyle(
                  color: Theme.of(context).colorScheme.onSurfaceVariant,
                ),
              ),
              const Spacer(),
              DropdownButton<String>(
                value: _sort,
                underline: const SizedBox.shrink(),
                items: [
                  DropdownMenuItem(
                    value: 'popular',
                    child: Text(s.t('popular')),
                  ),
                  DropdownMenuItem(
                    value: 'toprated',
                    child: Text(s.t('toprated')),
                  ),
                  DropdownMenuItem(value: 'new', child: Text(s.t('new'))),
                  const DropdownMenuItem(value: 'az', child: Text('A–Z')),
                ],
                onChanged: (v) => setState(() => _sort = v ?? 'popular'),
              ),
            ],
          ),
        ),
        Expanded(
          child: list.isEmpty
              ? Center(child: Text(s.t('noGames')))
              : GridView.builder(
                  padding: const EdgeInsets.all(16),
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 2,
                    mainAxisSpacing: 10,
                    crossAxisSpacing: 10,
                    childAspectRatio: .82,
                  ),
                  itemCount: list.length,
                  itemBuilder: (context, i) {
                    final g = list[i];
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
    );
  }
}

class CategoriesScreen extends StatelessWidget {
  final AppStrings strings;
  final List<GameCategory> categories;
  final List<Game> games;
  final void Function(String) onOpenCategory;

  const CategoriesScreen({
    super.key,
    required this.strings,
    required this.categories,
    required this.games,
    required this.onOpenCategory,
  });

  @override
  Widget build(BuildContext context) {
    final s = strings;
    return GridView.builder(
      padding: const EdgeInsets.all(16),
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        mainAxisSpacing: 10,
        crossAxisSpacing: 10,
        childAspectRatio: 1.25,
      ),
      itemCount: categories.length,
      itemBuilder: (context, i) {
        final c = categories[i];
        final count = games.where((g) => g.category == c.slug).length;
        return Card(
          child: InkWell(
            onTap: () => onOpenCategory(c.slug),
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(c.icon, style: const TextStyle(fontSize: 34)),
                  const SizedBox(height: 8),
                  Text(
                    c.label(s.lang),
                    style: const TextStyle(
                      fontWeight: FontWeight.w800,
                      fontSize: 16,
                    ),
                  ),
                  Text(
                    '$count ${s.t('games')}',
                    style: TextStyle(
                      color: Theme.of(context).colorScheme.onSurfaceVariant,
                      fontSize: 12,
                    ),
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }
}
