import { ok, optionsResponse } from "@/lib/http";

export const OPTIONS = optionsResponse;

export async function GET() {
  return ok({
    name: "PC Builder E-Commerce API",
    status: "ok",
  });
}
