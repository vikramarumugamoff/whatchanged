import { Router } from "express";
import Deployment from "../models/Deployment.js";
import Incident from "../models/Incident.js";
import { requireAuth } from "../middleware/auth.js";
import { buildSuspectDeploymentQuery } from "../services/suspectDeployments.js";

const router = Router();

router.use(requireAuth);

router.get("/:id/suspects", async (request, response, next) => {
  try {
    const incident = await Incident.findById(request.params.id).populate({
      path: "service",
      select: "name dependsOn",
      populate: { path: "dependsOn", select: "name" },
    });

    if (!incident) {
      return response.status(404).json({ error: "Incident not found" });
    }

    const { filter, sort } = buildSuspectDeploymentQuery(incident);
    const deployments = await Deployment.find(filter)
      .populate("service", "name")
      .sort(sort);

    return response.json(deployments);
  } catch (error) {
    return next(error);
  }
});

router.patch("/:id/resolve", async (request, response, next) => {
  try {
    if (typeof request.body?.cause !== "string") {
      return response.status(400).json({ error: "cause must be a string" });
    }

    const incident = await Incident.findById(request.params.id);
    if (!incident) {
      return response.status(404).json({ error: "Incident not found" });
    }

    incident.status = "resolved";
    incident.cause = request.body.cause;
    await incident.save();
    return response.json(incident);
  } catch (error) {
    return next(error);
  }
});

router.get("/", async (_request, response) => {
  const incidents = await Incident.find()
    .populate("service", "name")
    .sort({ startedAt: -1 });
  response.json(incidents);
});

router.post("/", async (request, response) => {
  const incident = await Incident.create(request.body);
  response.status(201).json(incident);
});

export default router;
