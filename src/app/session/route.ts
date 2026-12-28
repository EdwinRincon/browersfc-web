import { getAccount } from "@/lib/auth/session";

/** Account of the current user, or `null`, for the menu of the public pages. */
export async function GET() {
  return Response.json(await getAccount(), { headers: { "Cache-Control": "private, no-store" } });
}
