import { NextResponse } from "next/server";
import { getPublicClient } from "@/lib/supabase";

// ──────────────────────────────────────────────
// GET /api/videos
// C'est cet endpoint que l'addon GMod appelle via http.Fetch.
// Renvoie la liste de toutes les vidéos avec CORS ouvert.
// ──────────────────────────────────────────────

export async function GET() {
  const supabase = getPublicClient();

  const { data, error } = await supabase
    .from("videos")
    .select("id, title, thumbnail, url, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Erreur lors de la récupération des vidéos." },
      { status: 500 },
    );
  }

  // Format attendu par l'addon GMod
  const response = NextResponse.json({ videos: data ?? [] });

  // Headers CORS — indispensables pour que GMod (Chromium) puisse fetch
  response.headers.set("Access-Control-Allow-Origin", "*");
  response.headers.set("Access-Control-Allow-Methods", "GET, OPTIONS");
  response.headers.set("Access-Control-Allow-Headers", "Content-Type, Accept");

  return response;
}

// Gère les requêtes OPTIONS (preflight CORS)
export async function OPTIONS() {
  const response = new NextResponse(null, { status: 204 });
  response.headers.set("Access-Control-Allow-Origin", "*");
  response.headers.set("Access-Control-Allow-Methods", "GET, OPTIONS");
  response.headers.set("Access-Control-Allow-Headers", "Content-Type, Accept");
  return response;
}
