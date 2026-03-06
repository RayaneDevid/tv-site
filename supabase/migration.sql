-- ============================================================
-- MIGRATION SUPABASE — À exécuter dans le SQL Editor du dashboard
-- Dashboard > SQL Editor > New Query > colle ce fichier > Run
-- ============================================================

-- 1. Table "videos" : stocke les métadonnées de chaque vidéo
CREATE TABLE IF NOT EXISTS public.videos (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title      TEXT NOT NULL,
  url        TEXT NOT NULL,       -- URL publique du fichier vidéo (Supabase Storage)
  thumbnail  TEXT NOT NULL,       -- URL publique de la thumbnail (Supabase Storage)
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index pour trier par date (l'API retourne les plus récentes en premier)
CREATE INDEX IF NOT EXISTS idx_videos_created_at ON public.videos (created_at DESC);

-- 2. Activer Row Level Security (RLS)
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;

-- 3. Policy : lecture publique (pour l'API /api/videos appelée par GMod)
-- Tout le monde peut LIRE, seule la service_role key peut écrire/supprimer.
CREATE POLICY "Public read access"
  ON public.videos
  FOR SELECT
  USING (true);

-- 4. Policy : écriture via service_role uniquement
-- La service_role key bypass le RLS par défaut, donc pas besoin de policy INSERT/DELETE.
-- Mais si tu veux être explicite :
CREATE POLICY "Service role full access"
  ON public.videos
  FOR ALL
  USING (auth.role() = 'service_role');

-- ============================================================
-- STORAGE BUCKETS
-- À créer manuellement dans le dashboard si le SQL ne fonctionne pas :
-- Dashboard > Storage > New Bucket
-- ============================================================

-- Bucket "videos" — stocke les fichiers .mp4/.webm
INSERT INTO storage.buckets (id, name, public)
VALUES ('videos', 'videos', true)
ON CONFLICT (id) DO NOTHING;

-- Bucket "thumbnails" — stocke les images .jpg/.png/.webp
INSERT INTO storage.buckets (id, name, public)
VALUES ('thumbnails', 'thumbnails', true)
ON CONFLICT (id) DO NOTHING;

-- 5. Policies Storage : lecture publique sur les deux buckets
CREATE POLICY "Public read videos"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'videos');

CREATE POLICY "Public read thumbnails"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'thumbnails');

-- 6. Policies Storage : upload/delete via service_role uniquement
-- (La service_role key bypass le RLS, ces policies sont un filet de sécurité)
CREATE POLICY "Service upload videos"
  ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'videos' AND auth.role() = 'service_role');

CREATE POLICY "Service delete videos"
  ON storage.objects
  FOR DELETE
  USING (bucket_id = 'videos' AND auth.role() = 'service_role');

CREATE POLICY "Service upload thumbnails"
  ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'thumbnails' AND auth.role() = 'service_role');

CREATE POLICY "Service delete thumbnails"
  ON storage.objects
  FOR DELETE
  USING (bucket_id = 'thumbnails' AND auth.role() = 'service_role');