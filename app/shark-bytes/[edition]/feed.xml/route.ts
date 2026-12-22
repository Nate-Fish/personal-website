import { getEditions } from "@/lib/shark-bytes";
import { sharkFeed } from "@/lib/shark-feed";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getEditions().map((e) => ({ edition: e.id }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ edition: string }> }) {
  return sharkFeed((await params).edition);
}
