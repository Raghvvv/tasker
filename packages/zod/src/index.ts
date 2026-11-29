
import { extendZodWithOpenApi } from "@anatine/zod-openapi";
import { z } from "zod";

// Zod v3 exposes ZodSchema for OpenAPI extension; Vite dev resolves zod v4 in apps/frontend
if ("ZodSchema" in z && z.ZodSchema) {
  extendZodWithOpenApi(z);
}

export * from "./utils.js";
export * from "./health.js";
export * from "./todo/index.js";
export * from "./category/index.js";
export * from "./comment/index.js";