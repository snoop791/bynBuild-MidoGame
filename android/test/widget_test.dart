import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'package:midogameverse/main.dart';

void main() {
  testWidgets('App startet und zeigt MidoGameVerse (Splash -> Shell)', (
    tester,
  ) async {
    SharedPreferences.setMockInitialValues({});
    await tester.pumpWidget(const MidoGameVerseApp());

    // Splash erscheint zuerst
    expect(find.text('Your World. Your Games.'), findsWidgets);

    // Boot-Vorgang (Katalog-Fallback aus Assets) abwarten
    await tester.pump(const Duration(seconds: 2));
    await tester.pumpAndSettle(const Duration(seconds: 5));

    // AppBar-Titel + Bottom-Navigation
    expect(find.textContaining('MidoGameVerse'), findsWidgets);
    expect(find.byType(NavigationBar), findsOneWidget);
  });
}
