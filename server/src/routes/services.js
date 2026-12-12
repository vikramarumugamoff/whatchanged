import { Router } from "express";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
import Service from "../models/Service.js";

const router = Router();

router.use(requireAuth);

router.get("/", async (_request, response) => {
  const services = await Service.find().populate("dependsOn", "name").sort("name");
  response.json(services);
});

router.post("/", requireAdmin, async (request, response) => {
  const service = await Service.create(request.body);
  response.status(201).json(service);
});

export default router;
