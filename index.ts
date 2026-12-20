import "dotenv/config";
import express from "express";
import cors from "cors";
import { PrismaClient, PriceType, RequestStatus } from "@prisma/client";
import { z } from "zod";

const app = express();
const prisma = new PrismaClient();
app.use(cors({ origin: process.env.WEB_ORIGIN?.split(",") ?? true }));
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true, service: "nexus-business-api" }));
app.get("/api/services", async (_req, res) => {
  const services = await prisma.service.findMany({ where: { active: true }, orderBy: [{ category: "asc" }, { name: "asc" }] });
  res.json(services);
});
app.get("/api/requests", async (_req, res) => {
  const requests = await prisma.request.findMany({ include: { items: { include: { service: true } } }, orderBy: { createdAt: "desc" } });
  res.json(requests);
});
const createRequest = z.object({
  clientName: z.string().min(1),
  phone: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
  priceType: z.nativeEnum(PriceType).default(PriceType.STANDARD),
  items: z.array(z.object({ serviceId: z.string(), quantity: z.number().positive().default(1) })).min(1)
});
app.post("/api/requests", async (req, res) => {
  const parsed = createRequest.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const input = parsed.data;
  const services = await prisma.service.findMany({ where: { id: { in: input.items.map(i => i.serviceId) }, active: true } });
  if (services.length !== input.items.length) return res.status(400).json({ error: "Unknown service selected" });
  const priceKey = input.priceType === PriceType.INCREASED ? "increasedPrice" : input.priceType === PriceType.REDUCED ? "reducedPrice" : "standardPrice";
  const lines = input.items.map(item => {
    const service = services.find(s => s.id === item.serviceId)!;
    const unitPrice = Number(service[priceKey] ?? 0);
    return { serviceId: item.serviceId, quantity: item.quantity, unitPrice, lineTotal: unitPrice * item.quantity };
  });
  const total = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const created = await prisma.request.create({
    data: {
      clientName: input.clientName, phone: input.phone, address: input.address, notes: input.notes,
      priceType: input.priceType, total,
      items: { create: lines.map(({ serviceId, quantity, unitPrice }) => ({ serviceId, quantity, unitPrice })) }
    },
    include: { items: { include: { service: true } } }
  });
  res.status(201).json(created);
});
app.patch("/api/requests/:id/status", async (req, res) => {
  const parsed = z.nativeEnum(RequestStatus).safeParse(req.body.status);
  if (!parsed.success) return res.status(400).json({ error: "Invalid status" });
  const updated = await prisma.request.update({ where: { id: req.params.id }, data: { status: parsed.data } });
  res.json(updated);
});

const port = Number(process.env.PORT || 3001);
app.listen(port, "0.0.0.0", () => console.log(`NEXUS API listening on ${port}`));
