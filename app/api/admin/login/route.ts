import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";

// ──────────────────────────────────────────────
// POST /api/admin/login
// Vérifie le mot de passe admin et renvoie un token de session.
// Le token est stocké en mémoire côté serveur (simple et suffisant).
// ──────────────────────────────────────────────

// Stockage en mémoire des sessions actives.
// Note : sur Vercel serverless, chaque cold start remet à zéro.
// C'est acceptable pour un admin panel simple.
// On exporte pour que les autres routes puissent vérifier.
export const activeSessions = new Set<string>();

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json();
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminPassword) {
      return NextResponse.json(
        { error: "ADMIN_PASSWORD non configuré sur le serveur." },
        { status: 500 },
      );
    }

    if (password !== adminPassword) {
      return NextResponse.json(
        { error: "Mot de passe incorrect." },
        { status: 401 },
      );
    }

    const token = randomUUID();
    activeSessions.add(token);

    // Auto-expiration après 4 heures
    setTimeout(() => activeSessions.delete(token), 4 * 60 * 60 * 1000);

    return NextResponse.json({ token });
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
}
