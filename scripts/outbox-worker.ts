import { Prisma, PrismaClient } from "@prisma/client";

export type ClaimedOutboxEvent = {
  id: string;
  topic: string;
  aggregateId: string;
  payload: Prisma.JsonValue;
  attempts: number;
};

export type OutboxHandler = (event: ClaimedOutboxEvent) => Promise<void>;
type ClaimFunction = (database: PrismaClient, workerId: string, limit: number) => Promise<ClaimedOutboxEvent[]>;

export async function claimOutboxBatch(database: PrismaClient, workerId: string, limit = 20) {
  return database.$transaction(async (transaction) => {
    const events = await transaction.$queryRaw<ClaimedOutboxEvent[]>(Prisma.sql`
      SELECT "id", "topic", "aggregateId", "payload", "attempts"
      FROM "OutboxEvent"
      WHERE "processedAt" IS NULL
        AND ("lockedAt" IS NULL OR "lockedAt" < NOW() - INTERVAL '5 minutes')
      ORDER BY "createdAt" ASC
      LIMIT ${limit}
      FOR UPDATE SKIP LOCKED
    `);
    if (!events.length) return events;
    await transaction.outboxEvent.updateMany({
      where: { id: { in: events.map((event) => event.id) }, processedAt: null },
      data: { lockedAt: new Date(), lockedBy: workerId, attempts: { increment: 1 }, lastError: null },
    });
    return events;
  });
}

export async function processOutboxBatch(
  database: PrismaClient,
  handler: OutboxHandler,
  options: { workerId?: string; limit?: number; claim?: ClaimFunction } = {},
) {
  const workerId = options.workerId ?? `worker-${process.pid}`;
  const events = await (options.claim ?? claimOutboxBatch)(database, workerId, options.limit ?? 20);
  let processed = 0;
  let failed = 0;

  for (const event of events) {
    try {
      await handler(event);
      await database.outboxEvent.updateMany({
        where: { id: event.id, lockedBy: workerId, processedAt: null },
        data: { processedAt: new Date(), lockedAt: null, lockedBy: null, lastError: null },
      });
      processed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown outbox delivery error";
      await database.outboxEvent.updateMany({
        where: { id: event.id, lockedBy: workerId, processedAt: null },
        data: { lockedAt: null, lockedBy: null, lastError: message.slice(0, 500) },
      });
      failed += 1;
    }
  }
  return { claimed: events.length, processed, failed };
}

async function run() {
  const database = new PrismaClient();
  const stop = { requested: false };
  process.on("SIGINT", () => { stop.requested = true; });
  process.on("SIGTERM", () => { stop.requested = true; });

  try {
    while (!stop.requested) {
      const result = await processOutboxBatch(database, async (event) => {
        // Sandbox and production adapters subscribe to topics here. Logging keeps
        // development deterministic without pretending a provider was contacted.
        console.info(JSON.stringify({ event: "outbox.delivery", id: event.id, topic: event.topic, mode: "sandbox" }));
      });
      if (!result.claimed) await new Promise((resolve) => setTimeout(resolve, 1_000));
    }
  } finally {
    await database.$disconnect();
  }
}

if (process.argv[1]?.endsWith("outbox-worker.ts")) {
  run().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
