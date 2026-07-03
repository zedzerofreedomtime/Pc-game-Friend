import type { NextRequest } from "next/server";
import { handleRouteError, ok, optionsResponse, readJson } from "@/lib/http";
import { pcBuilderSchema } from "@/modules/pc-builder/schemas";
import { recommendPcBuild } from "@/modules/pc-builder/service";

export const OPTIONS = optionsResponse;

export async function POST(request: NextRequest) {
  try {
    const input = pcBuilderSchema.parse(await readJson(request));
    return ok(await recommendPcBuild(input));
  } catch (error) {
    return handleRouteError(error);
  }
}
