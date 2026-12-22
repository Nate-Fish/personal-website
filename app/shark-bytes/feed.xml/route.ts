import { sharkFeed } from "@/lib/shark-feed";

export const dynamic = "force-static";

export function GET() {
  return sharkFeed();
}
