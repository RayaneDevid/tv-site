import { NextRequest } from "next/server";

/**
 * Vérifie que la requête contient le bon token admin.
 * Stateless : compare directement avec ADMIN_PASSWORD.
 * Fonctionne sur Vercel serverless (pas de mémoire partagée).
 */
export function isAuthenticated(request: NextRequest): boolean {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return false;

  const token = authHeader.slice(7);
  return token === process.env.ADMIN_PASSWORD;
}