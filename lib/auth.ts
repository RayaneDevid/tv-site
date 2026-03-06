import { NextRequest } from "next/server";
import { activeSessions } from "@/app/api/admin/login/route";

/**
 * Vérifie que la requête contient un token admin valide.
 * Le token est envoyé dans le header Authorization: Bearer <token>
 */
export function isAuthenticated(request: NextRequest): boolean {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return false;

  const token = authHeader.slice(7);
  return activeSessions.has(token);
}