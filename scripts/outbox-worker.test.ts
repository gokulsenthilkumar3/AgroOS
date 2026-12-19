import type { PrismaClient } from "@prisma/client";
import { describe, expect, it, vi } from "vitest";
import { processOutboxBatch, type ClaimedOutboxEvent } from "./outbox-worker";

const event: ClaimedOutboxEvent = { id: "evt-1", topic: "order.created", aggregateId: "order-1", payload: {}, attempts: 0 };

function databaseStub() {
  return { outboxEvent: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) } } as unknown as PrismaClient;
}

describe("outbox worker", () => {
  it("marks successfully delivered events as processed", async () => {
    const database = databaseStub();
    const result = await processOutboxBatch(database, vi.fn().mockResolvedValue(undefined), {
      workerId: "test-worker",
      claim: async () => [event],
    });
    expect(result).toEqual({ claimed: 1, processed: 1, failed: 0 });
    expect(database.outboxEvent.updateMany).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ processedAt: expect.any(Date) }) }));
  });

  it("releases failed events for a later retry and records a safe error", async () => {
    const database = databaseStub();
    const result = await processOutboxBatch(database, vi.fn().mockRejectedValue(new Error("Provider unavailable")), {
      workerId: "test-worker",
      claim: async () => [event],
    });
    expect(result).toEqual({ claimed: 1, processed: 0, failed: 1 });
    expect(database.outboxEvent.updateMany).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ lastError: "Provider unavailable", lockedBy: null }) }));
  });

  it("does no writes when there is no pending work", async () => {
    const database = databaseStub();
    await expect(processOutboxBatch(database, vi.fn(), { claim: async () => [] })).resolves.toEqual({ claimed: 0, processed: 0, failed: 0 });
    expect(database.outboxEvent.updateMany).not.toHaveBeenCalled();
  });
});
