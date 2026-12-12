import "dotenv/config";
import app from "./app.js";
import { connectToDatabase } from "./db.js";
import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);

const port = Number(process.env.PORT ?? 4000);

try {
  await connectToDatabase();
  app.listen(port, () => {
    console.log(`WhatChanged API listening on port ${port}`);
  });
} catch (error) {
  console.error("Could not start WhatChanged API:", error);
  process.exitCode = 1;
}
