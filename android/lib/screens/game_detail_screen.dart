import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../l10n/app_strings.dart';
import '../models/game.dart';
import '../widgets/game_card.dart';
import '../player/player_screen.dart';
import 'search_screen.dart';

class GameDetailScreen extends StatelessWidget {
  final AppStrings strings;
  final Game game;
  final List<Game> allGames;
  final Map<String, GameCategory> categoriesBySlug;
  final bool isFavorite;
  final void Function(Game) onFavorite;
  final void Function(Game) onPushHistory;

  const GameDetailScreen({
    super.key,
    required this.strings,
    required this.game,
    required this.allGames,
    required this.categoriesBySlug,
    required this.isFavorite,
    required this.onFavorite,
    required this.onPushHistory,
  });

  @override
  Widget build(BuildContext context) {
    final s = strings;
    final scheme = Theme.of(context).colorScheme;
    final cat = categoriesBySlug[game.category];
    final related = allGames
        .where((g) => g.category == game.category && g.slug != game.slug)
        .take(8)
        .toList();
    return Scaffold(
      appBar: AppBar(
        title: Text(game.title),
        actions: [
          IconButton(
            icon: Icon(
              isFavorite ? Icons.favorite : Icons.favorite_border,
              color: isFavorite ? Colors.pink : null,
            ),
            onPressed: () => onFavorite(game),
          ),
          IconButton(
            icon: const Icon(Icons.share),
            onPressed: () async {
              await Clipboard.setData(
                ClipboardData(
                  text: '${game.title} — MidoGameVerse\n${game.playUrl}',
                ),
              );
              if (context.mounted) {
                ScaffoldMessenger.of(context)
                    .showSnackBar(SnackBar(content: Text('${s.t('share')} ✓')));
              }
            },
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.only(bottom: 24),
        children: [
          AspectRatio(
            aspectRatio: 16 / 9,
            child: Stack(
              fit: StackFit.expand,
              children: [
                Image.network(
                  game.thumbnail,
                  fit: BoxFit.cover,
                  errorBuilder: (_, __, ___) => Container(
                    color: scheme.surfaceContainerHighest,
                    alignment: Alignment.center,
                    child: Text(
                      cat?.icon ?? '🎮',
                      style: const TextStyle(fontSize: 64),
                    ),
                  ),
                ),
                Material(
                  color: Colors.black.withOpacity(.35),
                  child: InkWell(
                    onTap: () {
                      onPushHistory(game);
                      Navigator.of(context).push(
                        MaterialPageRoute(
                          builder: (_) => PlayerScreen(game: game),
                        ),
                      );
                    },
                    child: const Center(
                      child: Icon(
                        Icons.play_circle_fill,
                        size: 76,
                        color: Colors.white,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Wrap(
                  spacing: 8,
                  children: [
                    Chip(
                      avatar: Text(cat?.icon ?? '🎮'),
                      label: Text(cat?.label(s.lang) ?? game.category),
                    ),
                    Chip(
                      label: Text(
                        '★ ${game.rating.toStringAsFixed(1)} · ${formatPlays(game.plays)} ${s.t('plays')}',
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                Text(
                  game.title,
                  style: Theme.of(context).textTheme.headlineSmall
                      ?.copyWith(fontWeight: FontWeight.w900),
                ),
                const SizedBox(height: 8),
                Text(
                  game.describe(s.lang),
                  style: TextStyle(color: scheme.onSurfaceVariant, height: 1.5),
                ),
                const SizedBox(height: 16),
                FilledButton.icon(
                  onPressed: () {
                    onPushHistory(game);
                    Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) => PlayerScreen(game: game),
                      ),
                    );
                  },
                  icon: const Icon(Icons.play_arrow),
                  label: Text(s.t('play')),
                ),
                const SizedBox(height: 20),
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      children: [
                        _row(s.t('developer'), game.developer, scheme),
                        _row(s.t('source'), game.source, scheme),
                        _row(s.t('license'), game.license, scheme),
                        _row('URL', game.playUrl, scheme),
                      ],
                    ),
                  ),
                ),
                if (game.tags.isNotEmpty) ...[
                  const SizedBox(height: 12),
                  Wrap(
                    spacing: 6,
                    children: game.tags
                        .map((t) => Chip(label: Text('#$t')))
                        .toList(),
                  ),
                ],
              ],
            ),
          ),
          if (related.isNotEmpty)
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 0),
              child: Text(
                s.t('related'),
                style: Theme.of(context).textTheme.titleLarge
                    ?.copyWith(fontWeight: FontWeight.w800),
              ),
            ),
          const SizedBox(height: 8),
          SizedBox(
            height: 196,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 16),
              itemCount: related.length,
              separatorBuilder: (_, __) => const SizedBox(width: 10),
              itemBuilder: (context, i) {
                final g = related[i];
                return SizedBox(
                  width: 176,
                  child: GameCard(
                    game: g,
                    category: categoriesBySlug[g.category],
                    onTap: () => Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) => GameDetailScreen(
                          strings: s,
                          game: g,
                          allGames: allGames,
                          categoriesBySlug: categoriesBySlug,
                          isFavorite: isFavorite,
                          onFavorite: onFavorite,
                          onPushHistory: onPushHistory,
                        ),
                      ),
                    ),
                    onFavorite: () => onFavorite(g),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _row(String k, String v, ColorScheme scheme) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 110,
            child: Text(
              k,
              style: TextStyle(
                color: scheme.onSurfaceVariant,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
          Expanded(child: Text(v.isEmpty ? '—' : v, textAlign: TextAlign.end)),
        ],
      ),
    );
  }
}
