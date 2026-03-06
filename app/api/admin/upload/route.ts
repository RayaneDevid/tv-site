import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { isAuthenticated } from "@/lib/auth";
import { v4 as uuidv4 } from "uuid";

// ──────────────────────────────────────────────
// POST /api/admin/upload
// Upload d'une vidéo + thumbnail vers Supabase Storage,
// puis insertion d'une ligne dans la table "videos".
//
// Body : FormData avec les champs :
//   - title     (string)
//   - video     (File, .mp4)
//   - thumbnail (File, .jpg/.png/.webp)
// ──────────────────────────────────────────────

export async function POST(request: NextRequest) {
  // 1. Vérifier l'authentification admin
  if (!isAuthenticated(request)) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    const formData = await request.formData();

    const title = formData.get("title") as string;
    const videoFile = formData.get("video") as File | null;
    const thumbFile = formData.get("thumbnail") as File | null;

    // Validation
    if (!title || !videoFile || !thumbFile) {
      return NextResponse.json(
        { error: "Champs requis : title, video, thumbnail." },
        { status: 400 },
      );
    }

    // Vérifier les types MIME
    if (!videoFile.type.startsWith("video/")) {
      return NextResponse.json(
        { error: "Le fichier vidéo doit être un format vidéo (mp4, webm...)." },
        { status: 400 },
      );
    }

    if (!thumbFile.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "La thumbnail doit être une image (jpg, png, webp...)." },
        { status: 400 },
      );
    }

    const supabase = getAdminClient();
    const id = uuidv4();

    // 2. Upload de la vidéo dans le bucket "videos"
    const videoExt = videoFile.name.split(".").pop() || "mp4";
    const videoPath = `${id}.${videoExt}`;
    const videoBuffer = Buffer.from(await videoFile.arrayBuffer());

    const { error: videoError } = await supabase.storage
      .from("videos")
      .upload(videoPath, videoBuffer, {
        contentType: videoFile.type,
        upsert: false,
      });

    if (videoError) {
      console.error("Erreur upload vidéo:", videoError);
      return NextResponse.json(
        { error: "Échec de l'upload vidéo: " + videoError.message },
        { status: 500 },
      );
    }

    // 3. Upload de la thumbnail dans le bucket "thumbnails"
    const thumbExt = thumbFile.name.split(".").pop() || "jpg";
    const thumbPath = `${id}.${thumbExt}`;
    const thumbBuffer = Buffer.from(await thumbFile.arrayBuffer());

    const { error: thumbError } = await supabase.storage
      .from("thumbnails")
      .upload(thumbPath, thumbBuffer, {
        contentType: thumbFile.type,
        upsert: false,
      });

    if (thumbError) {
      // Cleanup : supprime la vidéo déjà uploadée
      await supabase.storage.from("videos").remove([videoPath]);
      console.error("Erreur upload thumbnail:", thumbError);
      return NextResponse.json(
        { error: "Échec de l'upload thumbnail: " + thumbError.message },
        { status: 500 },
      );
    }

    // 4. Construire les URLs publiques
    const { data: videoUrlData } = supabase.storage
      .from("videos")
      .getPublicUrl(videoPath);

    const { data: thumbUrlData } = supabase.storage
      .from("thumbnails")
      .getPublicUrl(thumbPath);

    // 5. Insérer dans la table "videos"
    const { data: insertData, error: insertError } = await supabase
      .from("videos")
      .insert({
        id,
        title,
        url: videoUrlData.publicUrl,
        thumbnail: thumbUrlData.publicUrl,
      })
      .select()
      .single();

    if (insertError) {
      // Cleanup : supprime les fichiers uploadés
      await supabase.storage.from("videos").remove([videoPath]);
      await supabase.storage.from("thumbnails").remove([thumbPath]);
      console.error("Erreur insert DB:", insertError);
      return NextResponse.json(
        { error: "Échec de l'insertion en base: " + insertError.message },
        { status: 500 },
      );
    }

    return NextResponse.json({ video: insertData }, { status: 201 });
  } catch (err) {
    console.error("Erreur inattendue:", err);
    return NextResponse.json(
      { error: "Erreur serveur inattendue." },
      { status: 500 },
    );
  }
}
