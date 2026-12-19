import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

let sandboxDirectory = "";

describe("workspace record sandbox repository", () => {
  beforeEach(async () => {
    sandboxDirectory = await mkdtemp(path.join(tmpdir(), "agroos-records-"));
    process.env.AGROOS_DATA_ADAPTER = "sandbox";
    process.env.AGROOS_SANDBOX_DATA_DIR = sandboxDirectory;
  });

  afterEach(async () => {
    delete process.env.AGROOS_DATA_ADAPTER;
    delete process.env.AGROOS_SANDBOX_DATA_DIR;
    await rm(sandboxDirectory, { recursive: true, force: true });
  });

  it("creates versioned records and persists them atomically", async () => {
    const { createRecord } = await import("./record-repository");
    const record = await createRecord({ organisationId: "org-1", module: "crops", title: "Lettuce", detail: "Bay 2", status: "ACTIVE" });
    expect(record).toMatchObject({ version: 1, title: "Lettuce" });
    const stored = await readFile(path.join(sandboxDirectory, "workspace-records.json"), "utf8");
    expect(stored).toContain('"version": 1');
  });

  it("enforces tenant scope when listing records", async () => {
    await writeFile(path.join(sandboxDirectory, "workspace-records.json"), JSON.stringify([
      { id: "1", organisationId: "org-1", module: "crops", title: "A", detail: "", status: "ACTIVE", version: 1, updatedAt: "2026-01-01T00:00:00.000Z" },
      { id: "2", organisationId: "org-2", module: "crops", title: "B", detail: "", status: "ACTIVE", version: 1, updatedAt: "2026-01-01T00:00:00.000Z" },
    ]));
    const { listRecords } = await import("./record-repository");
    await expect(listRecords("org-1", "crops")).resolves.toEqual([expect.objectContaining({ id: "1" })]);
  });

  it("rejects stale optimistic-concurrency updates", async () => {
    await writeFile(path.join(sandboxDirectory, "workspace-records.json"), JSON.stringify([
      { id: "1", organisationId: "org-1", module: "crops", title: "A", detail: "", status: "ACTIVE", version: 2, updatedAt: "2026-01-01T00:00:00.000Z" },
    ]));
    const { updateRecord } = await import("./record-repository");
    await expect(updateRecord("org-1", "1", { title: "Changed", detail: "", status: "COMPLETED", expectedVersion: 1 })).resolves.toBeNull();
    const stored = await readFile(path.join(sandboxDirectory, "workspace-records.json"), "utf8");
    expect(stored).not.toContain("Changed");
  });
});
