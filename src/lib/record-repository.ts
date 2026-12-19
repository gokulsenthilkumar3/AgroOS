import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { db } from "./db";

export type WorkspaceRecordStatus = "PLANNED" | "ACTIVE" | "COMPLETED";
export type WorkspaceRecord = {
  id: string;
  organisationId: string;
  module: string;
  title: string;
  detail: string;
  status: WorkspaceRecordStatus;
  metadata?: Record<string, string>;
  version: number;
  updatedAt: string;
};

type CreateInput = Omit<WorkspaceRecord, "id" | "version" | "updatedAt">;
type UpdateInput = Pick<WorkspaceRecord, "title" | "detail" | "status" | "metadata"> & { expectedVersion?: number };

let queue = Promise.resolve();

function sandboxPaths() {
  const directory = process.env.AGROOS_SANDBOX_DATA_DIR ?? path.join(process.cwd(), "data");
  return { directory, file: path.join(directory, "workspace-records.json") };
}

function repositoryMode() {
  const configured = process.env.AGROOS_DATA_ADAPTER;
  if (configured === "sandbox") {
    if (process.env.NODE_ENV === "production") throw new Error("AGROOS_DATA_ADAPTER=sandbox is not allowed in production.");
    return "sandbox" as const;
  }
  if (configured === "postgres" || process.env.DATABASE_URL) return "postgres" as const;
  if (process.env.NODE_ENV === "production") throw new Error("DATABASE_URL is required in production.");
  return "sandbox" as const;
}

function toWorkspaceRecord(record: {
  id: string; organisationId: string; module: string; title: string; detail: string; status: string; metadata: unknown; version: number; updatedAt: Date;
}): WorkspaceRecord {
  return {
    ...record,
    status: record.status as WorkspaceRecordStatus,
    metadata: record.metadata && typeof record.metadata === "object" && !Array.isArray(record.metadata) ? record.metadata as Record<string, string> : undefined,
    updatedAt: record.updatedAt.toISOString(),
  };
}

async function readAll(): Promise<WorkspaceRecord[]> {
  try {
    const { file } = sandboxPaths();
    const parsed = JSON.parse(await readFile(file, "utf8")) as Array<Partial<WorkspaceRecord>>;
    return parsed.map((item) => ({ ...item, version: item.version ?? 1 } as WorkspaceRecord));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

async function persist(items: WorkspaceRecord[]) {
  const { directory, file } = sandboxPaths();
  await mkdir(directory, { recursive: true });
  const temp = `${file}.${process.pid}.tmp`;
  await writeFile(temp, JSON.stringify(items, null, 2), "utf8");
  await rename(temp, file);
}

function exclusive<T>(work: () => Promise<T>): Promise<T> {
  const run = queue.then(work, work);
  queue = run.then(() => undefined, () => undefined);
  return run;
}

export async function listRecords(organisationId: string, module: string) {
  if (repositoryMode() === "sandbox") {
    return (await readAll()).filter((item) => item.organisationId === organisationId && item.module === module);
  }
  const records = await db.workspaceRecord.findMany({
    where: { organisationId, module, deletedAt: null },
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    take: 100,
    select: { id: true, organisationId: true, module: true, title: true, detail: true, status: true, metadata: true, version: true, updatedAt: true },
  });
  return records.map(toWorkspaceRecord);
}

export async function createRecord(input: CreateInput, actorId?: string) {
  if (repositoryMode() === "sandbox") {
    return exclusive(async () => {
      const items = await readAll();
      const record: WorkspaceRecord = { ...input, id: crypto.randomUUID(), version: 1, updatedAt: new Date().toISOString() };
      items.unshift(record);
      await persist(items);
      return record;
    });
  }
  const record = await db.$transaction(async (transaction) => {
    const created = await transaction.workspaceRecord.create({ data: input });
    await transaction.auditEvent.create({
      data: { organisationId: input.organisationId, action: "workspace_record.created", entityType: "WorkspaceRecord", entityId: created.id, metadata: { module: input.module, actorId } },
    });
    await transaction.outboxEvent.create({ data: { topic: "workspace-record.created", aggregateId: created.id, payload: { organisationId: input.organisationId, module: input.module } } });
    return created;
  });
  return toWorkspaceRecord(record);
}

export async function updateRecord(organisationId: string, id: string, input: UpdateInput, actorId?: string) {
  if (repositoryMode() === "sandbox") {
    return exclusive(async () => {
      const items = await readAll();
      const index = items.findIndex((item) => item.id === id && item.organisationId === organisationId);
      if (index < 0 || (input.expectedVersion && items[index].version !== input.expectedVersion)) return null;
      const { expectedVersion: _expectedVersion, ...changes } = input;
      items[index] = { ...items[index], ...changes, version: items[index].version + 1, updatedAt: new Date().toISOString() };
      await persist(items);
      return items[index];
    });
  }
  const record = await db.$transaction(async (transaction) => {
    const current = await transaction.workspaceRecord.findFirst({ where: { id, organisationId, deletedAt: null } });
    if (!current || (input.expectedVersion && current.version !== input.expectedVersion)) return null;
    const updated = await transaction.workspaceRecord.update({
      where: { id },
      data: { title: input.title, detail: input.detail, status: input.status, metadata: input.metadata, version: { increment: 1 } },
    });
    await transaction.auditEvent.create({ data: { organisationId, action: "workspace_record.updated", entityType: "WorkspaceRecord", entityId: id, metadata: { actorId, previousVersion: current.version } } });
    return updated;
  });
  return record ? toWorkspaceRecord(record) : null;
}

export async function deleteRecord(organisationId: string, id: string, actorId?: string) {
  if (repositoryMode() === "sandbox") {
    return exclusive(async () => {
      const items = await readAll();
      const next = items.filter((item) => !(item.id === id && item.organisationId === organisationId));
      if (next.length === items.length) return false;
      await persist(next);
      return true;
    });
  }
  return db.$transaction(async (transaction) => {
    const current = await transaction.workspaceRecord.findFirst({ where: { id, organisationId, deletedAt: null }, select: { id: true } });
    if (!current) return false;
    await transaction.workspaceRecord.update({ where: { id }, data: { deletedAt: new Date(), version: { increment: 1 } } });
    await transaction.auditEvent.create({ data: { organisationId, action: "workspace_record.archived", entityType: "WorkspaceRecord", entityId: id, metadata: { actorId } } });
    return true;
  });
}
