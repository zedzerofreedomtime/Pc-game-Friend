import { ZodError } from "zod";
import { NextResponse } from "next/server";

const corsHeaders = {
  "Access-Control-Allow-Origin": process.env.CORS_ORIGIN ?? "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export function jsonResponse(body: unknown, init: ResponseInit = {}) {
  return NextResponse.json(body, {
    ...init,
    headers: {
      ...corsHeaders,
      ...(init.headers ?? {}),
    },
  });
}

export function optionsResponse() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export function ok(data: unknown = {}) {
  return jsonResponse(data);
}

export function created(data: unknown = {}) {
  return jsonResponse(data, { status: 201 });
}

export function badRequest(message: string, details?: unknown) {
  return jsonResponse({ message, details }, { status: 400 });
}

export function unauthorized(message = "Unauthorized") {
  return jsonResponse({ message }, { status: 401 });
}

export function forbidden(message = "Forbidden") {
  return jsonResponse({ message }, { status: 403 });
}

export function notFound(message = "Not found") {
  return jsonResponse({ message }, { status: 404 });
}

export function conflict(message: string) {
  return jsonResponse({ message }, { status: 409 });
}

export function tooManyRequests(message: string) {
  return jsonResponse({ message }, { status: 429 });
}

export function serverError(error: unknown) {
  console.error(error);
  return jsonResponse({ message: "Internal server error" }, { status: 500 });
}

export async function readJson<T>(request: Request): Promise<T> {
  try {
    return (await request.json()) as T;
  } catch {
    throw new Error("Invalid JSON body.");
  }
}

export function handleRouteError(error: unknown) {
  if (error instanceof ZodError) {
    return badRequest("Validation failed", error.flatten());
  }

  if (error instanceof Error && error.message === "Invalid JSON body.") {
    return badRequest(error.message);
  }

  return serverError(error);
}
