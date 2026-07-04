import { ok } from "@/lib/http";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function GET() {
  return ok({
    name: "PC Builder Serverless API",
    runtime: "nodejs",
    provider: "vercel",
    type: "serverless-function",
    region: process.env.VERCEL_REGION ?? "local",
    timestamp: new Date().toISOString(),
  });
}
