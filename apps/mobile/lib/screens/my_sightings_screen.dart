import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';
import '../services/api_service.dart';

final mySightingsProvider = FutureProvider((ref) async {
  final api = ref.watch(apiServiceProvider);
  return api.getMySightings();
});

class MySightingsScreen extends ConsumerWidget {
  const MySightingsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final sightingsAsync = ref.watch(mySightingsProvider);

    return Scaffold(
      appBar: AppBar(
        title: Text('My Sightings', style: GoogleFonts.outfit()),
      ),
      body: sightingsAsync.when(
        data: (sightings) {
          if (sightings.isEmpty) {
            return Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Icon(Icons.history, size: 64, color: Colors.white24),
                  const SizedBox(height: 16),
                  Text('No sightings logged yet.',
                      style: GoogleFonts.outfit(color: Colors.white54)),
                ],
              ),
            );
          }

          return ListView.separated(
            padding: const EdgeInsets.all(16),
            itemCount: sightings.length,
            separatorBuilder: (context, index) => const SizedBox(height: 12),
            itemBuilder: (context, index) {
              final s = sightings[index];
              final species = s['species']?['commonName'] ?? 'Unknown Species';
              final date = DateTime.parse(s['observedAt']).toLocal();
              final location = s['publicAreaLabel'] ??
                  (s['protectedArea'] != null
                      ? "${s['protectedArea']['name']}, ${s['protectedArea']['state']}"
                      : "Unknown Location");

              return Card(
                // ignore: deprecated_member_use
                color: Colors.white.withOpacity(0.05),
                child: ListTile(
                  leading: (s['media'] != null &&
                          (s['media'] as List).isNotEmpty)
                      ? ClipRRect(
                          borderRadius: BorderRadius.circular(4),
                          child: (s['media'][0]['thumbStatus'] == 'DONE')
                              ? Image.network(
                                  "/api/v1/media/${s['media'][0]['id']}/thumb", // Simplified for MVP
                                  width: 48,
                                  height: 48,
                                  fit: BoxFit.cover,
                                  errorBuilder: (c, e, s) =>
                                      const Icon(Icons.photo),
                                )
                              : const Icon(Icons.sync, color: Colors.blueGrey),
                        )
                      : const Icon(Icons.photo, color: Colors.white10),
                  title: Text(species,
                      style: const TextStyle(fontWeight: FontWeight.bold)),
                  subtitle: Text(location),
                  trailing: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      Text('x${s['count']}',
                          style: const TextStyle(
                              fontWeight: FontWeight.bold,
                              color: Color(0xFF52B788))),
                      Text(
                        "${date.day}/${date.month} ${date.hour}:${date.minute.toString().padLeft(2, '0')}",
                        style: const TextStyle(
                            fontSize: 12, color: Colors.white38),
                      ),
                    ],
                  ),
                ),
              );
            },
          );
        },
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, stack) => Center(child: Text('Error: $err')),
      ),
    );
  }
}
