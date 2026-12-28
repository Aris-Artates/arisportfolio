import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db/client";
import { picture } from "@/db/schema";

// 31 days. The photo at an address never changes, so copies are kept and the database rests.
const CACHE = "public, max-age=2678400, s-maxage=2678400, immutable";

export async function GET(_: Request, { params }: RouteContext<"/api/pictures/[id]">) {
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) return new Response("Not found", { status: 404 });

  const [photo] = await (
    await getDb()
  )
    .select({ type: picture.type, data: picture.data })
    .from(picture)
    .where(eq(picture.id, id.data));
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(photo.data, {
    headers: { "Content-Type": photo.type, "Cache-Control": CACHE },
  });
}
