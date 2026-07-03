import type { NextRequest } from "next/server";
import { badRequest, forbidden, handleRouteError, notFound, ok, optionsResponse, readJson } from "@/lib/http";
import { requireAdmin } from "@/lib/auth";
import { categorySchema, deleteCategory, updateCategory } from "@/modules/categories/repository";

export const OPTIONS = optionsResponse;

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) return forbidden("Admin access required.");

    const { id } = await context.params;
    const input = categorySchema.parse(await readJson(request));
    const category = await updateCategory(Number(id), input.name);
    if (!category) return notFound("Category not found.");
    return ok({ item: category });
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
    const success = await deleteCategory(Number(id));
    if (!success) {
      return badRequest("Category not found or still has products.");
    }
    return ok({ message: "Category deleted." });
  } catch (error) {
    return handleRouteError(error);
  }
}
