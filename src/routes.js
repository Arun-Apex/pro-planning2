import express from "express";
import { PrismaClient } from "@prisma/client";
import { computeKpis } from "./kpis.js";

const prisma = new PrismaClient();
const router = express.Router();

router.get("/api/tasks", async (_req, res) => {
  const tasks = await prisma.task.findMany();
  res.json(tasks);
});

router.get("/api/kpis", async (_req, res) => {
  const tasks = await prisma.task.findMany();
  res.json(computeKpis(tasks));
});

router.get("/", async (_req, res) => {
  const tasks = await prisma.task.findMany({ orderBy: { updatedAt: "desc" } });
  const kpis = computeKpis(tasks);
  res.render("dashboard", { tasks, kpis });
});

export default router;
