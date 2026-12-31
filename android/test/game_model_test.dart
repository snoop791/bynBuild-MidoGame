import 'package:flutter_test/flutter_test.dart';
import 'package:midogameverse/models/game.dart';

void main() {
  test('Game.fromJson parst lokalisierte Beschreibung', () {
    final g = Game.fromJson({
      'id': 'g1',
      'slug': 'test-game',
      'title': 'Test Game',
      'description': {'de': 'Deutsch', 'en': 'English', 'ar': 'عربي'},
      'category': 'arcade',
      'tags': ['retro'],
      'developer': 'Studio',
      'source': 'Eigene Website',
      'license': 'MIT',
      'playUrl': '/games-local/test/index.html',
      'embedType': 'local',
      'thumbnail': 'https://example.com/thumb.png',
      'rating': 4.5,
      'plays': 1234,
      'status': 'published',
      'featured': true,
      'trending': false,
      'devices': ['mobile', 'desktop'],
      'createdAt': '2026-01-01',
    });
    expect(g.title, 'Test Game');
    expect(g.isPublished, isTrue);
    expect(g.isLocal, isTrue);
    expect(g.describe('en'), 'English');
    expect(g.describe('ar'), 'عربي');
  });

  test('searchGames findet Titel, Tags und Beschreibung', () {
    final games = parseGamesJson([
      {
        'slug': 'a',
        'title': 'Snake',
        'category': 'arcade',
        'tags': ['retro'],
        'description': {'de': 'Klassiker'},
        'playUrl': '/x',
        'status': 'published',
      },
      {
        'slug': 'b',
        'title': 'Puzzle Pro',
        'category': 'puzzle',
        'tags': ['brain'],
        'description': {'de': 'Rätsel'},
        'playUrl': '/y',
        'status': 'published',
      },
    ]);
    expect(searchGames(games, 'snake'), hasLength(1));
    expect(searchGames(games, 'retro'), hasLength(1));
    expect(searchGames(games, 'rätsel'), hasLength(1));
    expect(searchGames(games, ''), hasLength(2));
  });

  test('sortGames sortiert nach Aufrufen und Bewertung', () {
    final games = parseGamesJson([
      {
        'slug': 'a',
        'title': 'A',
        'plays': 1,
        'rating': 5.0,
        'playUrl': '/a',
        'status': 'published',
        'category': 'arcade',
        'description': {},
      },
      {
        'slug': 'b',
        'title': 'B',
        'plays': 99,
        'rating': 1.0,
        'playUrl': '/b',
        'status': 'published',
        'category': 'arcade',
        'description': {},
      },
    ]);
    expect(sortGames(games, 'popular').first.slug, 'b');
    expect(sortGames(games, 'toprated').first.slug, 'a');
  });
}
