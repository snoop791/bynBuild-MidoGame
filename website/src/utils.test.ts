import { describe, expect, it } from 'vitest';
import { normalizeImported, parseImportFile, searchGames, slugify, sortGames } from './utils';
import type { Game } from './types';

const mk = (over: Partial<Game>): Game => ({
  id: 'x', slug: 'x', title: 'X', description: { de: '', en: '', ar: '' }, category: 'arcade',
  tags: [], developer: '', source: '', license: '', playUrl: '/g', embedType: 'local',
  thumbnail: '', rating: 4, plays: 0, status: 'published', featured: false, trending: false,
  devices: ['mobile'], createdAt: '2026-01-01', ...over,
});

describe('slugify', () => {
  it('normalizes umlauts and spaces', () => {
    expect(slugify('Café Racing 2!')).toBe('cafe-racing-2');
  });
});

describe('searchGames', () => {
  it('matches title, tags and developer', () => {
    const games = [mk({ title: 'Snake', tags: ['retro'] }), mk({ title: 'Puzzle Pro', developer: 'Studio' })];
    expect(searchGames(games, 'snake')).toHaveLength(1);
    expect(searchGames(games, 'retro')).toHaveLength(1);
    expect(searchGames(games, 'studio')).toHaveLength(1);
    expect(searchGames(games, '')).toHaveLength(2);
  });
});

describe('sortGames', () => {
  it('sorts by plays and rating', () => {
    const games = [mk({ slug: 'a', plays: 1, rating: 5 }), mk({ slug: 'b', plays: 99, rating: 1 })];
    expect(sortGames(games, 'popular')[0].slug).toBe('b');
    expect(sortGames(games, 'toprated')[0].slug).toBe('a');
  });
});

describe('import', () => {
  it('parses JSON and flags duplicates + missing license', () => {
    const existing = [mk({ slug: 'snake', playUrl: '/games-local/snake/index.html' })];
    const rows = parseImportFile(JSON.stringify([{ title: 'Snake', playUrl: '/games-local/snake/index.html' }]), 'games.json', existing);
    expect(rows).toHaveLength(1);
    expect(rows[0].duplicate).toBe(true);
    expect(rows[0].warnings.join(' ')).toContain('Lizenz');
  });
  it('parses CSV and reports missing playUrl', () => {
    const rows = parseImportFile('title,category\nBroken Game,arcade', 'x.csv', []);
    expect(rows[0].errors.join(' ')).toContain('playUrl');
  });
  it('rejects bad URLs', () => {
    const row = normalizeImported({ title: 'Bad', playUrl: 'javascript:alert(1)' }, []);
    expect(row.errors.length).toBeGreaterThan(0);
  });
});
