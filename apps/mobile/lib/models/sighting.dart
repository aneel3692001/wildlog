class Sighting {
  final String id;
  final String speciesId;
  final String commonName;
  final int count;
  final DateTime observedAt;
  final String? notes;
  final bool? isInsideProtectedArea;
  final String? parkName;
  final String? gateName;
  final String? thumbnailUrl;
  final List<String>? behaviorTags;

  Sighting({
    required this.id,
    required this.speciesId,
    required this.commonName,
    required this.count,
    required this.observedAt,
    this.notes,
    this.isInsideProtectedArea,
    this.parkName,
    this.gateName,
    this.thumbnailUrl,
    this.behaviorTags,
  });

  factory Sighting.fromJson(Map<String, dynamic> json) {
    return Sighting(
      id: json['id'],
      speciesId: json['speciesId'],
      commonName: json['commonName'],
      count: json['count'],
      observedAt: DateTime.parse(json['observedAt']),
      notes: json['notes'],
      isInsideProtectedArea: json['isInsideProtectedArea'],
      parkName: json['parkName'],
      gateName: json['gateName'],
      thumbnailUrl: json['thumbnailUrl'],
      behaviorTags: json['behaviorTags'] != null
          ? List<String>.from(json['behaviorTags'])
          : null,
    );
  }
}
