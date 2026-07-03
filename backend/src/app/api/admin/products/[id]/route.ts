import type { NextRequest } from "next/server";
import { forbidden, handleRouteError, notFound, ok, optionsResponse, readJson } from "@/lib/http";
import { requireAdmin } from "@/lib/auth";
import { productInputSchema } from "@/modules/products/schemas";
import { deactivateProduct, getProductById, updateProduct } from "@/modules/products/repository";

export const OPTIONS = optionsResponse;

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) return forbidden("Admin access required.");

    const { id } = await context.params;
    const product = await getProductById(Number(id), true);
    if (!product) return notFound("Product not found.");
    return ok({ item: product });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) return forbidden("Admin access required.");

    const { id } = await context.params;
    const input = productInputSchema.parse(await readJson(request));
    const product = await updateProduct(Number(id), input);
    if (!product) return notFound("Product not found.");
    return ok({ item: product });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) return forbidden("Admin access required.");

    const { id } = await context.params;
    const success = await deactivateProduct(Number(id));
    if (!success) return notFound("Product not found.");
    return ok({ message: "Product deactivated." });
  } catch (error) {
    return handleRouteError(error);
  }
}
