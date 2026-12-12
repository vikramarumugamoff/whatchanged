import { Router } from "express";
import Service from "../models/Service.js";

const router = Router();

router.get("/", async (_request, response) => {
  const services = await Service.find().populate("dependsOn", "name").sort("name");
  response.json(services);
});

router.post("/", async (request, response) => {
  const service = await Service.create(request.body);
  response.status(201).json(service);
});

export default router;
