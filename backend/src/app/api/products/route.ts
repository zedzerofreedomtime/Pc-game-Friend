import type { NextRequest } from "next/server";
import { handleRouteError, ok, optionsResponse } from "@/lib/http";
import { productQuerySchema } from "@/modules/products/schemas";
import { listProducts } from "@/modules/products/repository";

export const OPTIONS = optionsResponse;

export async function GET(request: NextRequest) {
  try {
    const input = productQuerySchema.parse(
      Object.fromEntries(request.nextUrl.searchParams.entries()),
    );
    return ok(await listProducts(input));
  } catch (error) {
    return handleRouteError(error);
  }
}
