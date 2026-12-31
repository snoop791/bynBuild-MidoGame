import 'package:flutter/material.dart';

import '../models/game.dart';

String formatPlays(int n) {
  if (n >= 1000) {
    final v = n / 1000;
    return '${v.toStringAsFixed(1).replaceAll(RegExp(r'\.0$'), '')}k';
  }
  return '$n';
}

class GameCard extends StatelessWidget {
  final Game game;
  final GameCategory? category;
  final bool isFavorite;
  final VoidCallback? onTap;
  final VoidCallback? onFavorite;

  const GameCard({
    super.key,
    required this.game,
    this.category,
    this.isFavorite = false,
    this.onTap,
    this.onFavorite,
  });

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return Card(
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            AspectRatio(
              aspectRatio: 16 / 10,
              child: Stack(
                fit: StackFit.expand,
                children: [
                  Image.network(
                    game.thumbnail,
                    fit: BoxFit.cover,
                    errorBuilder: (context, error, stack) => Container(
                      color: scheme.surfaceContainerHighest,
                      alignment: Alignment.center,
                      child: Text(
                        category?.icon ?? '🎮',
                        style: const TextStyle(fontSize: 40),
                      ),
                    ),
                    loadingBuilder: (context, child, progress) =>
                        progress == null
                        ? child
                        : Container(color: scheme.surfaceContainerHighest),
                  ),
                  if (game.featured)
                    PositionedDirectional(
                      top: 6,
                      start: 6,
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 6,
                          vertical: 2,
                        ),
                        decoration: BoxDecoration(
                          color: scheme.primary,
                          borderRadius: BorderRadius.circular(99),
                        ),
                        child: const Text(
                          '★',
                          style: TextStyle(color: Colors.white, fontSize: 12),
                        ),
                      ),
                    ),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(10),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          game.title,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(fontWeight: FontWeight.w700),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          '${category?.icon ?? ''} ${game.category} · ★ ${game.rating.toStringAsFixed(1)} · ${formatPlays(game.plays)}',
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(
                            fontSize: 12,
                            color: scheme.onSurfaceVariant,
                          ),
                        ),
                      ],
                    ),
                  ),
                  IconButton(
                    visualDensity: VisualDensity.compact,
                    onPressed: onFavorite,
                    icon: Icon(
                      isFavorite ? Icons.favorite : Icons.favorite_border,
                      color: isFavorite ? Colors.pink : scheme.onSurfaceVariant,
                      size: 20,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Horizontale Spielreihe für die Startseite.
class GameRow extends StatelessWidget {
  final String title;
  final List<Game> games;
  final Map<String, GameCategory> categoriesBySlug;
  final Set<String> favorites;
  final void Function(Game) onOpen;
  final void Function(Game) onFavorite;

  const GameRow({
    super.key,
    required this.title,
    required this.games,
    required this.categoriesBySlug,
    required this.favorites,
    required this.onOpen,
    required this.onFavorite,
  });

  @override
  Widget build(BuildContext context) {
    if (games.isEmpty) return const SizedBox.shrink();
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 20, 16, 8),
          child: Text(
            title,
            style: Theme.of(context).textTheme.titleLarge
                ?.copyWith(fontWeight: FontWeight.w800),
          ),
        ),
        SizedBox(
          height: 196,
          child: ListView.separated(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            scrollDirection: Axis.horizontal,
            itemCount: games.length,
            separatorBuilder: (_, __) => const SizedBox(width: 10),
            itemBuilder: (context, i) {
              final g = games[i];
              return SizedBox(
                width: 176,
                child: GameCard(
                  game: g,
                  category: categoriesBySlug[g.category],
                  isFavorite: favorites.contains(g.slug),
                  onTap: () => onOpen(g),
                  onFavorite: () => onFavorite(g),
                ),
              );
            },
          ),
        ),
      ],
    );
  }
}
