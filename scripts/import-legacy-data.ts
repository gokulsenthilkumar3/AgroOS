import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { Prisma, PrismaClient } from "@prisma/client";
import { z } from "zod";

const db = new PrismaClient();
const organisationSlug = process.env.AGROOS_IMPORT_ORG_SLUG ?? "green-valley";

const legacyRecordSchema = z.object({
  id: z.string().min(1),
  organisationId: z.string().min(1),
  module: z.string().regex(/^[a-z-]{2,40}$/),
  title: z.string().trim().min(2).max(100),
  detail: z.string().trim().max(500).default(""),
  status: z.enum(["PLANNED", "ACTIVE", "COMPLETED"]),
  updatedAt: z.string().datetime(),
});

const recognisedModules = new Set([
  "administration", "analytics", "cold-chain", "cooperative", "crops", "eggs", "farming", "finance",
  "livestock", "marketplace", "news", "telemetry", "weather",
]);

function hashPayload(payload: unknown) {
  return createHash("sha256").update(JSON.stringify(payload)).digest("hex");
}

async function readJson(fileName: string): Promise<unknown[]> {
  try {
    const parsed = JSON.parse(await readFile(path.join(process.cwd(), "data", fileName), "utf8"));
    return Array.isArray(parsed) ? parsed : [parsed];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

async function queueReconciliation(organisationId: string, source: string, sourceKey: string, rawPayload: unknown, reason: string) {
  await db.importReconciliation.upsert({
    where: { organisationId_source_sourceKey: { organisationId, source, sourceKey } },
    update: { rawPayload: rawPayload as Prisma.InputJsonValue, reason, status: "PENDING", resolvedAt: null },
    create: { organisationId, source, sourceKey, rawPayload: rawPayload as Prisma.InputJsonValue, reason },
  });
}

async function importWorkspaceRecords(organisationId: string) {
  const records = await readJson("workspace-records.json");
  let imported = 0;
  let queued = 0;

  for (const [index, raw] of records.entries()) {
    const sourceKey = typeof raw === "object" && raw && "id" in raw ? String(raw.id) : `row-${index + 1}`;
    const parsed = legacyRecordSchema.safeParse(raw);
    if (!parsed.success) {
      await queueReconciliation(organisationId, "workspace-records.json", sourceKey, raw, parsed.error.issues.map((issue) => issue.message).join("; "));
      queued += 1;
      continue;
    }
    if (!recognisedModules.has(parsed.data.module)) {
      await queueReconciliation(organisationId, "workspace-records.json", sourceKey, raw, `Unknown module: ${parsed.data.module}`);
      queued += 1;
      continue;
    }

    const requestHash = hashPayload(parsed.data);
    const previous = await db.idempotencyRecord.findUnique({
      where: { organisationId_key_operation: { organisationId, key: sourceKey, operation: "legacy-workspace-import" } },
    });
    if (previous?.requestHash === requestHash) continue;

    await db.$transaction(async (transaction) => {
      await transaction.workspaceRecord.upsert({
        where: { id: parsed.data.id },
        update: {
          organisationId,
          module: parsed.data.module,
          title: parsed.data.title,
          detail: parsed.data.detail,
          status: parsed.data.status,
          deletedAt: null,
        },
        create: {
          id: parsed.data.id,
          organisationId,
          module: parsed.data.module,
          title: parsed.data.title,
          detail: parsed.data.detail,
          status: parsed.data.status,
        },
      });
      await transaction.idempotencyRecord.upsert({
        where: { organisationId_key_operation: { organisationId, key: sourceKey, operation: "legacy-workspace-import" } },
        update: { requestHash, responseStatus: 200, expiresAt: new Date("9999-12-31T23:59:59.999Z") },
        create: { organisationId, key: sourceKey, operation: "legacy-workspace-import", requestHash, responseStatus: 201, expiresAt: new Date("9999-12-31T23:59:59.999Z") },
      });
    });
    imported += 1;
  }

  return { imported, queued };
}

async function main() {
  const organisation = await db.organisation.findUnique({ where: { slug: organisationSlug }, select: { id: true, name: true } });
  if (!organisation) throw new Error(`Organisation '${organisationSlug}' does not exist. Run pnpm db:seed first.`);
  const result = await importWorkspaceRecords(organisation.id);
  console.log(JSON.stringify({ event: "legacy_import.completed", organisation: organisation.name, ...result }));
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : "Legacy import failed.");
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
