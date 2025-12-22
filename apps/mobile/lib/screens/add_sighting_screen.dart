import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:go_router/go_router.dart';
import '../services/api_service.dart';

class AddSightingScreen extends ConsumerStatefulWidget {
  const AddSightingScreen({super.key});

  @override
  ConsumerState<AddSightingScreen> createState() => _AddSightingScreenState();
}

class _AddSightingScreenState extends ConsumerState<AddSightingScreen> {
  bool _isInsidePark = true;
  String? _selectedPark;
  String? _selectedGate;
  String? _selectedSpecies;
  int _count = 1;
  bool _isSubmitting = false;

  // Dummy UUIDs for MVP vertical slice (to match seeded data)
  final Map<String, String> _speciesIds = {
    'tiger': '00000000-0000-0000-0000-000000000001',
    'leopard': '00000000-0000-0000-0000-000000000002',
    'unknown': '00000000-0000-0000-0000-000000000000',
  };

  final Map<String, String> _parkIds = {
    'kanha': '11111111-1111-1111-1111-111111111111',
    'bandhavgarh': '11111111-1111-1111-1111-222222222222',
  };

  final Map<String, String> _gateIds = {
    'khatia': '22222222-2222-2222-2222-111111111111',
    'mukki': '22222222-2222-2222-2222-222222222222',
  };

  Future<void> _submitSighting() async {
    if (_selectedSpecies == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please select a species')),
      );
      return;
    }

    setState(() => _isSubmitting = true);

    try {
      final api = ref.read(apiServiceProvider);
      final data = {
        'speciesId': _speciesIds[_selectedSpecies],
        'count': _count,
        'observedAt': DateTime.now().toIso8601String(),
        'isInsideProtectedArea': _isInsidePark,
        if (_isInsidePark) ...{
          'protectedAreaId': _parkIds[_selectedPark],
          'protectedAreaGateId': _gateIds[_selectedGate],
        },
        'latitude': 22.33, // Target coordinates (Kanha area)
        'longitude': 80.61,
      };

      await api.createSighting(data);

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Sighting logged successfully!')),
        );
        context.pop();
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Failed to log sighting: $e')),
        );
      }
    } finally {
      if (mounted) setState(() => _isSubmitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('New Sighting', style: GoogleFonts.outfit()),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Location Information',
                style: GoogleFonts.outfit(
                    fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 16),
            SwitchListTile(
              title: const Text('Inside Protected Area?'),
              subtitle: const Text('National Parks, Sanctuaries, etc.'),
              value: _isInsidePark,
              // ignore: deprecated_member_use
              activeColor: const Color(0xFF40916C),
              onChanged: (val) => setState(() => _isInsidePark = val),
            ),
            if (_isInsidePark) ...[
              const SizedBox(height: 16),
              DropdownButtonFormField<String>(
                decoration: const InputDecoration(
                    labelText: 'Select Park', border: OutlineInputBorder()),
                items: const [
                  DropdownMenuItem(
                      value: 'kanha', child: Text('Kanha National Park')),
                  DropdownMenuItem(
                      value: 'bandhavgarh',
                      child: Text('Bandhavgarh National Park')),
                ],
                onChanged: (val) => setState(() => _selectedPark = val),
              ),
              const SizedBox(height: 16),
              DropdownButtonFormField<String>(
                decoration: const InputDecoration(
                    labelText: 'Select Gate', border: OutlineInputBorder()),
                items: const [
                  DropdownMenuItem(value: 'khatia', child: Text('Khatia')),
                  DropdownMenuItem(value: 'mukki', child: Text('Mukki')),
                ],
                onChanged: (val) => setState(() => _selectedGate = val),
              ),
            ] else ...[
              const SizedBox(height: 16),
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  // ignore: deprecated_member_use
                  color: Colors.white.withOpacity(0.05),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: const Row(
                  children: [
                    Icon(Icons.gps_fixed, color: Color(0xFF52B788)),
                    SizedBox(width: 12),
                    Expanded(
                        child: Text(
                            'GPS will be captured automatically. Location will be masked in public views.')),
                  ],
                ),
              ),
            ],
            const SizedBox(height: 32),
            Text('Sighting Details',
                style: GoogleFonts.outfit(
                    fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 16),
            DropdownButtonFormField<String>(
              decoration: const InputDecoration(
                  labelText: 'Species', border: OutlineInputBorder()),
              items: const [
                DropdownMenuItem(value: 'tiger', child: Text('Bengal Tiger')),
                DropdownMenuItem(
                    value: 'leopard', child: Text('Indian Leopard')),
                DropdownMenuItem(
                    value: 'unknown', child: Text('Unknown Species')),
              ],
              onChanged: (val) => setState(() => _selectedSpecies = val),
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                const Text('Count: ', style: TextStyle(fontSize: 16)),
                const SizedBox(width: 16),
                IconButton(
                    onPressed: () =>
                        setState(() => _count = (_count > 1 ? _count - 1 : 1)),
                    icon: const Icon(Icons.remove)),
                Text('$_count',
                    style: const TextStyle(
                        fontSize: 20, fontWeight: FontWeight.bold)),
                IconButton(
                    onPressed: () => setState(() => _count++),
                    icon: const Icon(Icons.add)),
              ],
            ),
            const SizedBox(height: 48),
            ElevatedButton(
              onPressed: _isSubmitting ? null : _submitSighting,
              style: ElevatedButton.styleFrom(
                minimumSize: const Size(double.infinity, 56),
                backgroundColor: const Color(0xFF40916C),
                foregroundColor: Colors.white,
              ),
              child: _isSubmitting
                  ? const CircularProgressIndicator(color: Colors.white)
                  : const Text('Log Sighting'),
            ),
          ],
        ),
      ),
    );
  }
}
