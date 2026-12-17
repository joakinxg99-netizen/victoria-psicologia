import { socialImage } from "@/app/social-image";

export const dynamic = "force-static";

export function GET() {
  return socialImage("es");
}
