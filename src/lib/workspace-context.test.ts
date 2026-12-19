import { describe, expect, it } from "vitest";
import { validateWorkspaceContext } from "./workspace-context";

describe("workspace context", () => {
  it("accepts an organisation and farm the server granted", () => {
    expect(validateWorkspaceContext({ organisationId: "org-1", farmId: "farm-1" }, ["org-1"], ["farm-1"])).toMatchObject({ ok: true });
  });

  it("denies cross-organisation context", () => {
    expect(validateWorkspaceContext({ organisationId: "org-2" }, ["org-1"], [])).toEqual({ ok: false, code: "ORGANISATION_ACCESS_DENIED" });
  });

  it("denies a farm outside the user's scope", () => {
    expect(validateWorkspaceContext({ organisationId: "org-1", farmId: "farm-2" }, ["org-1"], ["farm-1"])).toEqual({ ok: false, code: "FARM_ACCESS_DENIED" });
  });
});
