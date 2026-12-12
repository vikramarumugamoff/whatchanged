import cors from "cors";
import cookieParser from "cookie-parser";
import express from "express";
import authRouter from "./routes/auth.js";
import deploymentsRouter from "./routes/deployments.js";
import incidentsRouter from "./routes/incidents.js";
import servicesRouter from "./routes/services.js";

const app = express();

app.use(cors({
  origin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
  credentials: true,
}));
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());
app.get("/api/health", (_request, response) => response.json({ status: "ok" }));
app.use("/api/auth", authRouter);
app.use("/api/services", servicesRouter);
app.use("/api/deployments", deploymentsRouter);
app.use("/api/incidents", incidentsRouter);

app.use((error, _request, response, _next) => {
  if (error.name === "ValidationError" || error.name === "CastError") {
    return response.status(400).json({ error: error.message });
  }
  if (error.code === 11000) {
    return response.status(409).json({ error: "A record with that value already exists" });
  }
  console.error(error);
  return response.status(500).json({ error: "Internal server error" });
});

export default app;
