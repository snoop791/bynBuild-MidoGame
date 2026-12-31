import 'package:flutter/material.dart';

import '../l10n/app_strings.dart';
import '../services/storage_service.dart';

class SettingsScreen extends StatefulWidget {
  final AppStrings strings;
  final String theme;
  final void Function(String lang) onLanguageChanged;
  final void Function(String theme) onThemeChanged;
  final Future<void> Function() onCatalogChanged;

  const SettingsScreen({
    super.key,
    required this.strings,
    required this.theme,
    required this.onLanguageChanged,
    required this.onThemeChanged,
    required this.onCatalogChanged,
  });

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  final _catalog = TextEditingController();
  final _siteBase = TextEditingController();
  bool _loaded = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    _catalog.text = await StorageService.instance.catalogUrl();
    _siteBase.text = await StorageService.instance.siteBaseUrl();
    if (mounted) setState(() => _loaded = true);
  }

  @override
  void dispose() {
    _catalog.dispose();
    _siteBase.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    await StorageService.instance.setCatalogUrl(_catalog.text.trim());
    await StorageService.instance.setSiteBaseUrl(_siteBase.text.trim());
    await widget.onCatalogChanged();
    if (mounted) {
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text('${widget.strings.t('saved')} ✓')));
    }
  }

  @override
  Widget build(BuildContext context) {
    final s = widget.strings;
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text(
          s.t('language'),
          style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16),
        ),
        const SizedBox(height: 8),
        SegmentedButton<String>(
          segments: const [
            ButtonSegment(value: 'de', label: Text('Deutsch')),
            ButtonSegment(value: 'en', label: Text('English')),
            ButtonSegment(value: 'ar', label: Text('العربية')),
          ],
          selected: {s.lang},
          onSelectionChanged: (v) => widget.onLanguageChanged(v.first),
        ),
        const SizedBox(height: 20),
        Text(
          s.t('theme'),
          style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16),
        ),
        const SizedBox(height: 8),
        SegmentedButton<String>(
          segments: const [
            ButtonSegment(value: 'midnight', label: Text('🌌 Midnight')),
            ButtonSegment(value: 'cyber', label: Text('🛰️ Cyber')),
            ButtonSegment(value: 'royal', label: Text('👑 Royal')),
          ],
          selected: {widget.theme},
          onSelectionChanged: (v) => widget.onThemeChanged(v.first),
        ),
        const SizedBox(height: 24),
        TextField(
          controller: _catalog,
          enabled: _loaded,
          decoration: InputDecoration(
            labelText: s.t('catalogUrl'),
            border: const OutlineInputBorder(),
            hintText: 'https://raw.githubusercontent.com/…/data/games.json',
          ),
          keyboardType: TextInputType.url,
        ),
        const SizedBox(height: 12),
        TextField(
          controller: _siteBase,
          enabled: _loaded,
          decoration: InputDecoration(
            labelText: s.t('siteBaseUrl'),
            border: const OutlineInputBorder(),
            hintText: 'https://deine-site.netlify.app',
          ),
          keyboardType: TextInputType.url,
        ),
        const SizedBox(height: 16),
        FilledButton.icon(
          onPressed: _loaded ? _save : null,
          icon: const Icon(Icons.save),
          label: Text(s.t('saved')),
        ),
        const SizedBox(height: 8),
        Text(
          'Tipp: Nach OWNER/REPO-Änderungen im GitHub-Repo hier die echte raw-URL eintragen. Neue Spiele erscheinen dann ohne APK-Update.',
          style: TextStyle(
            fontSize: 12,
            color: Theme.of(context).colorScheme.onSurfaceVariant,
          ),
        ),
      ],
    );
  }
}
