import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { isAuthenticated } from "@/lib/auth";

// ──────────────────────────────────────────────
// DELETE /api/admin/delete
// Supprime une vidéo de la base + des deux buckets Storage.
// Body JSON : { id: "uuid-de-la-video" }
// ──────────────────────────────────────────────

export async function DELETE(request: NextRequest) {
  if (!isAuthenticated(request)) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { error: "Champ requis : id." },
        { status: 400 },
      );
    }

    const supabase = getAdminClient();

    // 1. Récupérer la vidéo pour connaître les URLs des fichiers
    const { data: video, error: fetchError } = await supabase
      .from("videos")
      .select("url, thumbnail")
      .eq("id", id)
      .single();

    if (fetchError || !video) {
      return NextResponse.json(
        { error: "Vidéo introuvable." },
        { status: 404 },
      );
    }

    // 2. Extraire les noms de fichiers depuis les URLs
    //    URL format : https://xxx.supabase.co/storage/v1/object/public/bucket/filename.ext
    const extractFilename = (url: string) => {
      const parts = url.split("/");
      return parts[parts.length - 1];
    };

    const videoFilename = extractFilename(video.url);
    const thumbFilename = extractFilename(video.thumbnail);

    // 3. Supprimer les fichiers du Storage
    await supabase.storage.from("videos").remove([videoFilename]);
    await supabase.storage.from("thumbnails").remove([thumbFilename]);

    // 4. Supprimer la ligne en base
    const { error: deleteError } = await supabase
      .from("videos")
      .delete()
      .eq("id", id);

    if (deleteError) {
      console.error("Erreur delete DB:", deleteError);
      return NextResponse.json(
        { error: "Échec de la suppression: " + deleteError.message },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Erreur inattendue:", err);
    return NextResponse.json(
      { error: "Erreur serveur inattendue." },
      { status: 500 },
    );
  }
}
