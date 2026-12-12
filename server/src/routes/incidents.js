import { Router } from "express";
import Incident from "../models/Incident.js";

const router = Router();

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
