import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import Deployment from "../models/Deployment.js";

const router = Router();

router.use(requireAuth);

router.get("/", async (_request, response) => {
  const deployments = await Deployment.find()
    .populate("service", "name")
    .sort({ deployedAt: -1 });
  response.json(deployments);
});

router.post("/", async (request, response) => {
  const deployment = await Deployment.create(request.body);
  response.status(201).json(deployment);
});

export default router;
