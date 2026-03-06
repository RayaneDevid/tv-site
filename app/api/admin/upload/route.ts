import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { isAuthenticated } from "@/lib/auth";
import { v4 as uuidv4 } from "uuid";

// ──────────────────────────────────────────────
// POST /api/admin/upload
// Étape 1 : Génère des signed URLs pour upload direct
// vers Supabase Storage (bypass la limite 4.5Mo de Vercel).
// ──────────────────────────────────────────────

export async function POST(request: NextRequest) {
  if (!isAuthenticated(request)) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    const { title, videoExt, thumbExt } = await request.json();

    if (!title || !videoExt || !thumbExt) {
      return NextResponse.json(
        { error: "Champs requis : title, videoExt, thumbExt." },
        { status: 400 }
      );
    }

    const supabase = getAdminClient();
    const id = uuidv4();

    const videoPath = `${id}.${videoExt}`;
    const thumbPath = `${id}.${thumbExt}`;

    // Signed upload URLs (valides 10 min)
    const { data: videoSigned, error: videoErr } = await supabase.storage
      .from("videos")
      .createSignedUploadUrl(videoPath);

    if (videoErr) {
      return NextResponse.json(
        { error: "Erreur signed URL vidéo: " + videoErr.message },
        { status: 500 }
      );
    }

    const { data: thumbSigned, error: thumbErr } = await supabase.storage
      .from("thumbnails")
      .createSignedUploadUrl(thumbPath);

    if (thumbErr) {
      return NextResponse.json(
        { error: "Erreur signed URL thumbnail: " + thumbErr.message },
        { status: 500 }
      );
    }

    // URLs publiques finales
    const { data: videoPublic } = supabase.storage
      .from("videos")
      .getPublicUrl(videoPath);

    const { data: thumbPublic } = supabase.storage
      .from("thumbnails")
      .getPublicUrl(thumbPath);

    return NextResponse.json({
      id,
      videoUploadUrl: videoSigned.signedUrl,
      videoToken: videoSigned.token,
      thumbUploadUrl: thumbSigned.signedUrl,
      thumbToken: thumbSigned.token,
      videoPublicUrl: videoPublic.publicUrl,
      thumbPublicUrl: thumbPublic.publicUrl,
    });
  } catch {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}