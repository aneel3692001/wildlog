import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';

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
                DropdownMenuItem(value: 'unknown', child: Text('Unknown')),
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
              onPressed: () {
                // Submit logic
                print(
                    'Logging sighting: $_selectedSpecies at $_selectedPark/$_selectedGate');
              },
              style: ElevatedButton.styleFrom(
                minimumSize: const Size(double.infinity, 56),
                backgroundColor: const Color(0xFF40916C),
                foregroundColor: Colors.white,
              ),
              child: const Text('Log Sighting'),
            ),
          ],
        ),
      ),
    );
  }
}
