import { NextRequest, NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase";
import { isAuthenticated } from "@/lib/auth";

// ──────────────────────────────────────────────
// POST /api/admin/confirm
// Étape 2 : Après que le client a uploadé directement
// vers Supabase Storage, on enregistre les métadonnées en base.
// ──────────────────────────────────────────────

export async function POST(request: NextRequest) {
  if (!isAuthenticated(request)) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    const { id, title, videoPublicUrl, thumbPublicUrl } = await request.json();

    if (!id || !title || !videoPublicUrl || !thumbPublicUrl) {
      return NextResponse.json(
        { error: "Champs requis : id, title, videoPublicUrl, thumbPublicUrl." },
        { status: 400 },
      );
    }

    const supabase = getAdminClient();

    const { data, error } = await supabase
      .from("videos")
      .insert({
        id,
        title,
        url: videoPublicUrl,
        thumbnail: thumbPublicUrl,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Erreur insertion: " + error.message },
        { status: 500 },
      );
    }

    return NextResponse.json({ video: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
