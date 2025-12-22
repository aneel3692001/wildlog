-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;

-- 1. Species table indexes
CREATE INDEX IF NOT EXISTS idx_species_scientific_name ON species(scientific_name);

-- 2. Protected Areas table indexes
-- TypeORM @Index({ spatial: true }) handles this usually, but explicitly:
CREATE INDEX IF NOT EXISTS idx_protected_areas_boundary ON protected_areas USING GIST (boundary);

-- 3. Gates table
-- Handled by TypeORM, but ensured here if needed.

-- 4. Sightings table indexes
CREATE INDEX IF NOT EXISTS idx_sightings_raw_point ON sightings USING GIST (raw_point);
CREATE INDEX IF NOT EXISTS idx_sightings_user_observed ON sightings(user_id, observed_at);
CREATE INDEX IF NOT EXISTS idx_sightings_species_observed ON sightings(species_id, observed_at);
CREATE INDEX IF NOT EXISTS idx_sightings_pa_gate_session ON sightings(protected_area_id, gate_id, safari_session);

-- 5. Media table indexes
CREATE INDEX IF NOT EXISTS idx_media_sighting ON media(sighting_id);
CREATE INDEX IF NOT EXISTS idx_media_user_created ON media(user_id, created_at);
CREATE UNIQUE INDEX IF NOT EXISTS idx_media_bucket_key ON media(bucket, object_key);
