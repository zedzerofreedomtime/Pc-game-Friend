import { handleRouteError, ok, optionsResponse } from "@/lib/http";
import { listCategories } from "@/modules/categories/repository";

export const OPTIONS = optionsResponse;

export async function GET() {
  try {
    return ok({ items: await listCategories() });
  } catch (error) {
    return handleRouteError(error);
  }
}
