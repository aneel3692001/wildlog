import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:go_router/go_router.dart';
import 'package:geolocator/geolocator.dart';
import '../services/api_service.dart';

class AddSightingScreen extends ConsumerStatefulWidget {
  const AddSightingScreen({super.key});

  @override
  ConsumerState<AddSightingScreen> createState() => _AddSightingScreenState();
}

class _AddSightingScreenState extends ConsumerState<AddSightingScreen> {
  final _formKey = GlobalKey<FormState>();
  bool _isInsidePark = true;
  String? _selectedPA;
  String? _selectedGate;
  String? _selectedSpecies;
  String? _selectedSession;
  int _count = 1;
  String? _notes;
  double? _latitude;
  double? _longitude;
  bool _isSubmitting = false;

  List<dynamic> _speciesList = [];
  List<dynamic> _paList = [];
  List<dynamic> _gateList = [];

  final List<String> _sessions = [
    'MORNING',
    'AFTERNOON',
    'EVENING',
    'NIGHT',
    'FULL_DAY'
  ];

  @override
  void initState() {
    super.initState();
    _loadMetadata();
  }

  Future<void> _getCurrentLocation() async {
    bool serviceEnabled;
    LocationPermission permission;

    serviceEnabled = await Geolocator.isLocationServiceEnabled();
    if (!serviceEnabled) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Location services are disabled.')));
      }
      return;
    }

    permission = await Geolocator.checkPermission();
    if (permission == LocationPermission.denied) {
      permission = await Geolocator.requestPermission();
      if (permission == LocationPermission.denied) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(const SnackBar(
              content: Text('Location permissions are denied.')));
        }
        return;
      }
    }

    if (permission == LocationPermission.deniedForever) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(
            content: Text('Location permissions are permanently denied.')));
      }
      return;
    }

    final position = await Geolocator.getCurrentPosition();
    if (mounted) {
      setState(() {
        _latitude = position.latitude;
        _longitude = position.longitude;
      });
    }
  }

  Future<void> _loadMetadata() async {
    final api = ref.read(apiServiceProvider);
    try {
      final species = await api.getSpecies();
      final pas = await api.getProtectedAreas();
      setState(() {
        _speciesList = species;
        _paList = pas;
      });
    } catch (e) {
      print('Err loading metadata: $e');
    }
  }

  Future<void> _loadGates(String paId) async {
    final api = ref.read(apiServiceProvider);
    try {
      final gates = await api.getGates(paId);
      setState(() {
        _gateList = gates;
        _selectedGate = null;
      });
    } catch (e) {
      print('Err loading gates: $e');
    }
  }

  Future<void> _submitSighting() async {
    if (!_formKey.currentState!.validate()) return;
    if (_selectedSpecies == null) return;
    if (_isInsidePark &&
        (_selectedPA == null ||
            _selectedGate == null ||
            _selectedSession == null)) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(
          content: Text('Please select Park, Gate, and Session')));
      return;
    }
    if (!_isInsidePark && (_latitude == null || _longitude == null)) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(
          content: Text('Please get your location coordinates')));
      return;
    }

    setState(() => _isSubmitting = true);

    try {
      final api = ref.read(apiServiceProvider);
      final data = {
        'speciesId': _selectedSpecies,
        'count': _count,
        'observedAt': DateTime.now().toIso8601String(),
        'notes': _notes,
        'isInsideProtectedArea': _isInsidePark,
        if (_isInsidePark) ...{
          'protectedAreaId': _selectedPA,
          'protectedAreaGateId': _selectedGate,
          'safariSession': _selectedSession,
        } else ...{
          'latitude': _latitude,
          'longitude': _longitude,
        },
      };

      await api.createSighting(data);

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Sighting logged successfully!')));
        context.pop();
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text('Failed to log sighting: $e')));
      }
    } finally {
      if (mounted) setState(() => _isSubmitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('New Sighting', style: GoogleFonts.outfit())),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              DropdownButtonFormField<String>(
                decoration: const InputDecoration(
                    labelText: 'Species', border: OutlineInputBorder()),
                items: _speciesList
                    .map((s) => DropdownMenuItem<String>(
                        value: s['id'], child: Text(s['commonName'])))
                    .toList(),
                onChanged: (val) => setState(() => _selectedSpecies = val),
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  const Text('Count: ', style: TextStyle(fontSize: 16)),
                  IconButton(
                      onPressed: () => setState(
                          () => _count = (_count > 1 ? _count - 1 : 1)),
                      icon: const Icon(Icons.remove)),
                  Text('$_count',
                      style: const TextStyle(
                          fontSize: 20, fontWeight: FontWeight.bold)),
                  IconButton(
                      onPressed: () => setState(() => _count++),
                      icon: const Icon(Icons.add)),
                ],
              ),
              const SizedBox(height: 16),
              SwitchListTile(
                title: const Text('Inside Protected Area?'),
                value: _isInsidePark,
                onChanged: (val) => setState(() => _isInsidePark = val),
              ),
              if (_isInsidePark) ...[
                DropdownButtonFormField<String>(
                  decoration: const InputDecoration(
                      labelText: 'Protected Area',
                      border: OutlineInputBorder()),
                  items: _paList
                      .map((p) => DropdownMenuItem<String>(
                          value: p['id'], child: Text(p['name'])))
                      .toList(),
                  onChanged: (val) {
                    setState(() => _selectedPA = val);
                    if (val != null) _loadGates(val);
                  },
                ),
                const SizedBox(height: 16),
                DropdownButtonFormField<String>(
                  decoration: const InputDecoration(
                      labelText: 'Gate', border: OutlineInputBorder()),
                  items: _gateList
                      .map((g) => DropdownMenuItem<String>(
                          value: g['id'], child: Text(g['name'])))
                      .toList(),
                  onChanged: (val) => setState(() => _selectedGate = val),
                ),
                const SizedBox(height: 16),
                DropdownButtonFormField<String>(
                  decoration: const InputDecoration(
                      labelText: 'Safari Session',
                      border: OutlineInputBorder()),
                  items: _sessions
                      .map((s) =>
                          DropdownMenuItem<String>(value: s, child: Text(s)))
                      .toList(),
                  onChanged: (val) => setState(() => _selectedSession = val),
                ),
              ] else ...[
                OutlinedButton.icon(
                  onPressed: _getCurrentLocation,
                  icon: const Icon(Icons.my_location),
                  label: const Text('Get My Location'),
                  style: OutlinedButton.styleFrom(
                    minimumSize: const Size(double.infinity, 56),
                  ),
                ),
                if (_latitude != null && _longitude != null)
                  Padding(
                    padding: const EdgeInsets.only(top: 8.0),
                    child: Text(
                      'Location: ${_latitude!.toStringAsFixed(4)}, ${_longitude!.toStringAsFixed(4)}',
                      style: const TextStyle(color: Colors.grey),
                    ),
                  ),
              ],
              const SizedBox(height: 16),
              TextFormField(
                decoration: const InputDecoration(
                    labelText: 'Notes (Optional)',
                    border: OutlineInputBorder()),
                maxLines: 3,
                onChanged: (val) => _notes = val,
              ),
              const SizedBox(height: 32),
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
      ),
    );
  }
}
