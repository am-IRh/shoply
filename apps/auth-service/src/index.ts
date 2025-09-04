import { createErrorHandler } from "@repo/error-handler";
import { Hono } from "hono";
import auth from "./routes/auth";
import swagger from "./swagger-output.json";
import { swaggerUI } from "@hono/swagger-ui";

const app = new Hono();
// ==== Middlewares ====
// Swagger
app.get("/api-docs", c => c.json(swagger));
app.use("/api-ui", swaggerUI({ url: "/api-docs" }));
// auth routes
app.route("/auth", auth);

// Error handler
app.onError(createErrorHandler({ logErrors: true }));

export default {
  port: 6001,
  fetch: app.fetch,
};
