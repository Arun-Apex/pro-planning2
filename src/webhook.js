import crypto from "crypto";
import { PrismaClient } from "@prisma/client";
import { pushLine } from "./line.js";

const prisma = new PrismaClient();

function verifySignature(req, secret) {
  const sig = req.header("X-Signature");
  if (!sig || !secret) return true;
  const raw = JSON.stringify(req.body);
  const hash = crypto.createHmac("sha256", secret).update(raw).digest("hex");
  return sig === hash;
}

function toTaskRecord(t) {
  return {
    id: t.id,
    name: t.name,
    status: t.status?.status || t.status || "",
    priority: t.priority?.priority || null,
    dueDate: t.due_date ? new Date(Number(t.due_date)) : null,
    startDate: t.start_date ? new Date(Number(t.start_date)) : null,
    assignee: t.assignees?.[0]?.username || t.assignees?.[0]?.id || null,
    listId: t.list?.id || "",
    customFields: t.custom_fields || [],
    updatedAt: new Date(),
    createdAt: new Date(Number(t.date_created || Date.now()))
  };
}

export function webhookHandler({ lineAdminId, lineToken, secret }) {
  return async (req, res) => {
    try {
      if (!verifySignature(req, secret)) return res.status(401).send("bad signature");
      const ev = req.body;
      const t = ev?.task;
      if (t?.id) {
        const task = toTaskRecord(t);
        await prisma.task.upsert({
          where: { id: task.id },
          update: task,
          create: task
        });
        const type = ev.event || "taskUpdated";
        await prisma.eventLog.create({ data: { taskId: task.id, type, payload: ev } });

        if (type === "taskCreated") {
          await pushLine(lineAdminId, `🆕 New job: ${task.name}`, lineToken);
        } else if (type === "taskUpdated" && /block/i.test(task.status || "")) {
          await pushLine(lineAdminId, `⛔ Blocked: ${task.name}`, lineToken);
        }
      }
      res.send("ok");
    } catch (e) {
      console.error("webhook error", e);
      res.status(500).send("error");
    }
  };
}
