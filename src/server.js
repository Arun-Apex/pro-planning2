import "dotenv/config";
import express from "express";
import bodyParser from "body-parser";
import { PrismaClient } from "@prisma/client";
import { fetchListTasks, createWebhook } from "./clickup.js";
import { webhookHandler } from "./webhook.js";
import routes from "./routes.js";

const app = express();
app.set("view engine", "ejs");
app.set("views", "src/views");
app.use(bodyParser.json());

const prisma = new PrismaClient();

app.post("/webhooks/clickup", webhookHandler({
  lineAdminId: process.env.LINE_ADMIN_USER_ID,
  lineToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
  secret: process.env.WEBHOOK_SECRET
}));

app.use(routes);

app.post("/admin/sync", async (_req, res) => {
  try:
    listIds = (process.env.CLICKUP_LIST_IDS || "").split(",").map(s => s.trim()).filter(Boolean)
    if not listIds:
        return res.status(400).json({ error: "CLICKUP_LIST_IDS is empty" })
    count = 0
    for listId in listIds:
        tasks = await fetchListTasks(listId, process.env.CLICKUP_TOKEN)
        for t in tasks:
            record = {
              id: t.id,
              name: t.name,
              status: t.status?.status || t.status || "",
              priority: t.priority?.priority || null,
              dueDate: t.due_date ? new Date(Number(t.due_date)) : null,
              startDate: t.start_date ? new Date(Number(t.start_date)) : null,
              assignee: t.assignees?.[0]?.username || t.assignees?.[0]?.id || null,
              listId: t.list?.id || "",
              customFields: t.custom_fields || [],
              updatedAt: new Date(Number(t.date_updated || Date.now())),
              createdAt: new Date(Number(t.date_created || Date.now()))
            }
            await prisma.task.upsert({
              where: { id: record.id },
              update: record,
              create: record
            })
            count += 1
    res.json({ synced: count })
  } catch (e) {
    console.error("sync error", e);
    res.status(500).json({ error: "sync failed" });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, async () => {
  console.log(`Listening on ${port}`);
  // Run once to auto-create webhook, then comment out.
  // await createWebhook(process.env.CLICKUP_TEAM_ID, `${process.env.PUBLIC_BASE_URL}/webhooks/clickup`, process.env.WEBHOOK_SECRET, process.env.CLICKUP_TOKEN);
});
