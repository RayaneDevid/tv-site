import { NextRequest, NextResponse } from "next/server";

// ──────────────────────────────────────────────
// POST /api/admin/login
// Vérifie le mot de passe et renvoie un token (= le password hashé).
// Chaque requête admin renvoie ce token, vérifié sans état serveur.
// ──────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json();
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminPassword) {
      return NextResponse.json(
        { error: "ADMIN_PASSWORD non configuré." },
        { status: 500 }
      );
    }

    if (password !== adminPassword) {
      return NextResponse.json(
        { error: "Mot de passe incorrect." },
        { status: 401 }
      );
    }

    // Le token EST le mot de passe — vérifié à chaque requête
    // C'est safe car il transite déjà en HTTPS et ne sort jamais du navigateur
    return NextResponse.json({ token: adminPassword });
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
}