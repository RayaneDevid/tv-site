export interface Video {
  id: string;
  title: string;
  thumbnail: string; // URL publique Supabase Storage
  url: string; // URL publique du fichier vidéo
  created_at: string;
}

export interface APIVideosResponse {
  videos: Video[];
}
