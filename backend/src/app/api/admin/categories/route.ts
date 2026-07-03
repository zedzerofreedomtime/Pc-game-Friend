import type { NextRequest } from "next/server";
import { created, forbidden, handleRouteError, ok, optionsResponse, readJson } from "@/lib/http";
import { requireAdmin } from "@/lib/auth";
import { categorySchema, createCategory, listCategories } from "@/modules/categories/repository";

export const OPTIONS = optionsResponse;

export async function GET(request: NextRequest) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) return forbidden("Admin access required.");
    return ok({ items: await listCategories() });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) return forbidden("Admin access required.");

    const input = categorySchema.parse(await readJson(request));
    return created({ item: await createCategory(input.name) });
  } catch (error) {
    return handleRouteError(error);
  }
}
