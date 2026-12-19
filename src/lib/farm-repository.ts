import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { db } from "@/lib/db";
import { managedFarms, type FarmType, type ManagedFarm } from "@/lib/farms";

type StoredFarm = ManagedFarm & { organisationId: string; version: number };
type FarmInput = { name: string; type: FarmType; location: string; area: string };
let queue = Promise.resolve();

function mode() {
  if (process.env.AGROOS_DATA_ADAPTER === "sandbox") {
    if (process.env.NODE_ENV === "production") throw new Error("The sandbox farm repository is disabled in production.");
    return "sandbox" as const;
  }
  if (process.env.AGROOS_DATA_ADAPTER === "postgres" || process.env.DATABASE_URL) return "postgres" as const;
  if (process.env.NODE_ENV === "production") throw new Error("DATABASE_URL is required in production.");
  return "sandbox" as const;
}

function paths() {
  const directory = process.env.AGROOS_SANDBOX_DATA_DIR ?? path.join(process.cwd(), "data");
  return { directory, file: path.join(directory, "farms.json") };
}

function parseArea(area: string) {
  const match = area.trim().match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
  return match ? { areaValue: Number(match[1]), areaUnit: match[2] || "acre" } : { areaValue: undefined, areaUnit: area };
}

function presentFarm(farm: { id: string; name: string; type: string; location: string | null; areaValue: unknown; areaUnit: string | null; status: string; version: number; updatedAt: Date }): ManagedFarm {
  const amount = farm.areaValue === null || farm.areaValue === undefined ? "" : String(farm.areaValue);
  return { id: farm.id, name: farm.name, type: farm.type as FarmType, location: farm.location ?? "Location not set", area: `${amount} ${farm.areaUnit ?? ""}`.trim() || "Area not set", status: farm.status === "planning" ? "Planning" : "Active", updatedAt: farm.updatedAt.toISOString(), version: farm.version };
}

async function readAll(): Promise<StoredFarm[]> {
  try { return JSON.parse(await readFile(paths().file, "utf8")); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return managedFarms.map((farm) => ({ ...farm, organisationId: "org-hydrogrow", version: farm.version ?? 1 }));
  }
}

async function persist(items: StoredFarm[]) {
  const { directory, file } = paths();
  await mkdir(directory, { recursive: true });
  const temp = `${file}.${process.pid}.tmp`;
  await writeFile(temp, JSON.stringify(items, null, 2), "utf8");
  await rename(temp, file);
}

function exclusive<T>(work: () => Promise<T>) { const run = queue.then(work, work); queue = run.then(() => undefined, () => undefined); return run; }

export async function listFarms(organisationId: string) {
  if (mode() === "sandbox") return (await readAll()).filter((farm) => farm.organisationId === organisationId);
  const farms = await db.farm.findMany({ where: { organisationId, deletedAt: null }, orderBy: { name: "asc" }, select: { id: true, name: true, type: true, location: true, areaValue: true, areaUnit: true, status: true, version: true, updatedAt: true } });
  return farms.map(presentFarm);
}

export async function createFarm(organisationId: string, input: FarmInput, actorId?: string) {
  if (mode() === "sandbox") return exclusive(async () => { const all = await readAll(); const farm: StoredFarm = { id: crypto.randomUUID(), organisationId, ...input, status: "Active", updatedAt: new Date().toISOString(), version: 1 }; all.unshift(farm); await persist(all); return farm; });
  const area = parseArea(input.area);
  const farm = await db.$transaction(async (transaction) => {
    const created = await transaction.farm.create({ data: { organisationId, name: input.name, type: input.type, location: input.location, ...area } });
    await transaction.auditEvent.create({ data: { organisationId, action: "farm.created", entityType: "Farm", entityId: created.id, metadata: { actorId } } });
    await transaction.outboxEvent.create({ data: { topic: "farm.created", aggregateId: created.id, payload: { organisationId } } });
    return created;
  });
  return presentFarm(farm);
}

export async function updateFarm(organisationId: string, id: string, input: FarmInput, expectedVersion?: number, actorId?: string) {
  if (mode() === "sandbox") return exclusive(async () => { const all = await readAll(); const index = all.findIndex((farm) => farm.id === id && farm.organisationId === organisationId); if (index < 0 || (expectedVersion && all[index].version !== expectedVersion)) return null; all[index] = { ...all[index], ...input, version: all[index].version + 1, updatedAt: new Date().toISOString() }; await persist(all); return all[index]; });
  const area = parseArea(input.area);
  const farm = await db.$transaction(async (transaction) => { const current = await transaction.farm.findFirst({ where: { id, organisationId, deletedAt: null } }); if (!current || (expectedVersion && current.version !== expectedVersion)) return null; const updated = await transaction.farm.update({ where: { id }, data: { name: input.name, type: input.type, location: input.location, ...area, version: { increment: 1 } } }); await transaction.auditEvent.create({ data: { organisationId, action: "farm.updated", entityType: "Farm", entityId: id, metadata: { actorId, previousVersion: current.version } } }); return updated; });
  return farm ? presentFarm(farm) : null;
}

export async function deleteFarm(organisationId: string, id: string, actorId?: string) {
  if (mode() === "sandbox") return exclusive(async () => { const all = await readAll(); const next = all.filter((farm) => !(farm.id === id && farm.organisationId === organisationId)); if (next.length === all.length) return false; await persist(next); return true; });
  return db.$transaction(async (transaction) => { const current = await transaction.farm.findFirst({ where: { id, organisationId, deletedAt: null }, select: { id: true } }); if (!current) return false; await transaction.farm.update({ where: { id }, data: { deletedAt: new Date(), version: { increment: 1 } } }); await transaction.auditEvent.create({ data: { organisationId, action: "farm.archived", entityType: "Farm", entityId: id, metadata: { actorId } } }); return true; });
}
