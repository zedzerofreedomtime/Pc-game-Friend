import type { NextRequest } from "next/server";
import { created, forbidden, handleRouteError, ok, optionsResponse, readJson } from "@/lib/http";
import { requireAdmin } from "@/lib/auth";
import { productInputSchema, productQuerySchema } from "@/modules/products/schemas";
import { createProduct, listProducts } from "@/modules/products/repository";

export const OPTIONS = optionsResponse;

export async function GET(request: NextRequest) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) return forbidden("Admin access required.");

    const input = productQuerySchema.parse(
      Object.fromEntries(request.nextUrl.searchParams.entries()),
    );
    return ok(await listProducts(input, true));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) return forbidden("Admin access required.");

    const input = productInputSchema.parse(await readJson(request));
    return created({ item: await createProduct(input) });
  } catch (error) {
    return handleRouteError(error);
  }
}
