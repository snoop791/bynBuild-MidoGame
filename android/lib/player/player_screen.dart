import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:webview_flutter/webview_flutter.dart';

import '../models/game.dart';
import '../services/catalog_service.dart';
import '../l10n/app_strings.dart';

/// Sicherer Spieleplayer:
/// - Domain-Allowlist (Hosts aus dem Katalog + Website-Basis)
/// - Ladefortschritt, Fehlerzustand mit "Extern öffnen"
/// - Vollbild via immersiver System-UI + Landscape (HTML5-internes Fullscreen der Quelle wird bestmöglich unterstützt)
class PlayerScreen extends StatefulWidget {
  final Game game;
  final AppStrings? strings;

  const PlayerScreen({super.key, required this.game, this.strings});

  @override
  State<PlayerScreen> createState() => _PlayerScreenState();
}

class _PlayerScreenState extends State<PlayerScreen> {
  late final WebViewController _controller;
  int _progress = 0;
  bool _error = false;
  bool _fullscreen = false;
  String _url = '';
  Set<String> _allowed = {};
  Timer? _timeout;

  AppStrings get _s => widget.strings ?? const AppStrings('de');

  @override
  void initState() {
    super.initState();
    _prepare();
  }

  Future<void> _prepare() async {
    final resolved = await CatalogService.instance.resolvePlayUrl(widget.game);
    final hosts = await CatalogService.instance.allowedHosts([widget.game]);
    if (!mounted) return;
    setState(() {
      _url = resolved;
      _allowed = hosts;
    });
    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(Colors.black)
      ..setNavigationDelegate(
        NavigationDelegate(
          onProgress: (p) => setState(() => _progress = p),
          onPageStarted: (_) {
            _error = false;
            _timeout?.cancel();
            _timeout = Timer(const Duration(seconds: 15), () {
              if (mounted && _progress < 100) setState(() => _error = true);
            });
          },
          onPageFinished: (_) => _timeout?.cancel(),
          onWebResourceError: (e) => setState(() => _error = true),
          onNavigationRequest: (req) {
            final uri = Uri.tryParse(req.url);
            if (uri == null) {
              return NavigationDecision.prevent;
            }
            if (uri.scheme != 'https' && uri.scheme != 'http') {
              return NavigationDecision.prevent;
            }
            if (_allowed.isEmpty || _allowed.contains(uri.host)) {
              return NavigationDecision.navigate;
            }
            // Nicht erlaubte Domain: blockieren + extern anbieten
            Future.microtask(() => _showBlocked(req.url));
            return NavigationDecision.prevent;
          },
        ),
      )
      ..loadRequest(Uri.parse(resolved));
    if (mounted) setState(() {});
  }

  Future<void> _showBlocked(String url) async {
    if (!mounted) return;
    final open = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(_s.t('blocked')),
        content: Text(url, style: const TextStyle(fontSize: 12)),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: Text(_s.t('back')),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, true),
            child: Text(_s.t('openExternal')),
          ),
        ],
      ),
    );
    if (open == true) {
      await _launch(Uri.parse(url));
    }
  }

  Future<void> _launch(Uri uri) async {
    try {
      await launchUrl(uri, mode: LaunchMode.externalApplication);
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text(_s.t('error'))));
      }
    }
  }

  Future<void> _toggleFullscreen() async {
    if (_fullscreen) {
      await SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
      await SystemChrome.setPreferredOrientations([
        DeviceOrientation.portraitUp,
        DeviceOrientation.portraitDown,
        DeviceOrientation.landscapeLeft,
        DeviceOrientation.landscapeRight,
      ]);
    } else {
      await SystemChrome.setEnabledSystemUIMode(SystemUiMode.immersiveSticky);
      await SystemChrome.setPreferredOrientations([
        DeviceOrientation.landscapeLeft,
        DeviceOrientation.landscapeRight,
      ]);
    }
    if (mounted) setState(() => _fullscreen = !_fullscreen);
  }

  @override
  void dispose() {
    _timeout?.cancel();
    SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
    SystemChrome.setPreferredOrientations(DeviceOrientation.values);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final loading = _url.isEmpty || _progress < 100;
    return Scaffold(
      appBar: _fullscreen
          ? null
          : AppBar(
              title: Text(
                widget.game.title,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
              actions: [
                IconButton(
                  icon: const Icon(Icons.refresh),
                  tooltip: _s.t('restart'),
                  onPressed: () => _controller.reload(),
                ),
                IconButton(
                  icon: const Icon(Icons.open_in_new),
                  tooltip: _s.t('openExternal'),
                  onPressed: () =>
                      _url.isNotEmpty ? _launch(Uri.parse(_url)) : null,
                ),
                IconButton(
                  icon: Icon(
                    _fullscreen ? Icons.fullscreen_exit : Icons.fullscreen,
                  ),
                  tooltip: _s.t('fullscreen'),
                  onPressed: _toggleFullscreen,
                ),
              ],
            ),
      body: Stack(
        children: [
          if (_url.isNotEmpty)
            Positioned.fill(child: WebViewWidget(controller: _controller))
          else
            const Center(child: CircularProgressIndicator()),
          if (loading && !_error)
            PositionedDirectional(
              top: 0,
              start: 0,
              end: 0,
              child: LinearProgressIndicator(
                value: _progress == 0 ? null : _progress / 100,
              ),
            ),
          if (_error)
            Positioned.fill(
              child: ColoredBox(
                color: Colors.black.withValues(alpha: .82),
                child: Center(
                  child: Padding(
                    padding: const EdgeInsets.all(24),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(
                          Icons.warning_amber,
                          color: Colors.amber,
                          size: 44,
                        ),
                        const SizedBox(height: 12),
                        Text(
                          _s.t('playerError'),
                          textAlign: TextAlign.center,
                          style: const TextStyle(color: Colors.white),
                        ),
                        const SizedBox(height: 16),
                        Wrap(
                          spacing: 8,
                          children: [
                            FilledButton.icon(
                              onPressed: () {
                                setState(() => _error = false);
                                _controller.reload();
                              },
                              icon: const Icon(Icons.refresh),
                              label: Text(_s.t('restart')),
                            ),
                            OutlinedButton.icon(
                              onPressed: () => _url.isNotEmpty
                                  ? _launch(Uri.parse(_url))
                                  : null,
                              icon: const Icon(Icons.open_in_new),
                              label: Text(_s.t('openExternal')),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          if (_fullscreen)
            PositionedDirectional(
              top: 8,
              end: 8,
              child: IconButton.filledTonal(
                onPressed: _toggleFullscreen,
                icon: const Icon(Icons.fullscreen_exit),
              ),
            ),
        ],
      ),
    );
  }
}
