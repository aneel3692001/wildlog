import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:go_router/go_router.dart';
import 'screens/login_screen.dart';
import 'screens/register_screen.dart';
import 'screens/verify_screen.dart';
import 'screens/add_sighting_screen.dart';
import 'screens/my_sightings_screen.dart';

void main() {
  runApp(
    const ProviderScope(
      child: WildLogApp(),
    ),
  );
}

final _router = GoRouter(
  initialLocation: '/login',
  routes: [
    GoRoute(
      path: '/',
      builder: (context, state) => const HomeScreen(),
    ),
    GoRoute(
      path: '/login',
      builder: (context, state) => const LoginScreen(),
    ),
    GoRoute(
      path: '/register',
      builder: (context, state) => const RegisterScreen(),
    ),
    GoRoute(
      path: '/verify',
      builder: (context, state) => const VerifyScreen(),
    ),
    GoRoute(
      path: '/add-sighting',
      builder: (context, state) => const AddSightingScreen(),
    ),
    GoRoute(
      path: '/my-sightings',
      builder: (context, state) => const MySightingsScreen(),
    ),
  ],
);

class WildLogApp extends StatelessWidget {
  const WildLogApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'WildLog',
      routerConfig: _router,
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF1B4332), // Forest Green
          brightness: Brightness.dark,
          surface: const Color(0xFF081C15), // Deep Dark Green
        ),
        textTheme: GoogleFonts.outfitTextTheme(
          ThemeData.dark().textTheme,
        ),
      ),
      debugShowCheckedModeBanner: false,
    );
  }
}

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(
          'WILDLOG',
          style: GoogleFonts.outfit(
            fontWeight: FontWeight.bold,
            letterSpacing: 2.0,
          ),
        ),
        centerTitle: true,
      ),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.terrain, size: 64, color: Color(0xFF40916C)),
            const SizedBox(height: 16),
            Text(
              'India\'s Mammal Logbook',
              style:
                  GoogleFonts.outfit(fontSize: 18, fontWeight: FontWeight.w500),
            ),
            const SizedBox(height: 8),
            const Text(
              'Conservation First. Always.',
              style: TextStyle(color: Colors.white70),
            ),
            const SizedBox(height: 48),
            ElevatedButton.icon(
              onPressed: () => context.push('/add-sighting'),
              icon: const Icon(Icons.add_location_alt),
              label: const Text('LOG SIGHTING'),
              style: ElevatedButton.styleFrom(
                minimumSize: const Size(220, 56),
                backgroundColor: const Color(0xFF40916C),
                foregroundColor: Colors.white,
              ),
            ),
            const SizedBox(height: 16),
            TextButton.icon(
              onPressed: () => context.push('/my-sightings'),
              icon: const Icon(Icons.history),
              label: const Text('MY SIGHTINGS'),
              style: TextButton.styleFrom(
                foregroundColor: Colors.white70,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
