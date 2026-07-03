import type { NextRequest } from "next/server";
import { handleRouteError, notFound, ok, optionsResponse } from "@/lib/http";
import { getProductById } from "@/modules/products/repository";

export const OPTIONS = optionsResponse;

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const product = await getProductById(Number(id));
    if (!product) return notFound("Product not found.");
    return ok({ item: product });
  } catch (error) {
    return handleRouteError(error);
  }
}
