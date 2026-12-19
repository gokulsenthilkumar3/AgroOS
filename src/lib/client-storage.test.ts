import { beforeEach, describe, expect, it, vi } from "vitest";
import { readStoredValue, writeStoredValue } from "./client-storage";

describe("client storage", () => {
  beforeEach(() => window.localStorage.clear());

  it("round-trips JSON values in the AgroOS namespace", () => {
    expect(writeStoredValue("sample", { enabled: true })).toBe(true);
    expect(readStoredValue("sample", { enabled: false })).toEqual({ enabled: true });
    expect(window.localStorage.getItem("agroos:sample")).toBe('{"enabled":true}');
  });

  it("returns the fallback when stored JSON is corrupt", () => {
    window.localStorage.setItem("agroos:sample", "not-json");
    expect(readStoredValue("sample", ["fallback"])).toEqual(["fallback"]);
  });

  it("reports storage failures without throwing", () => {
    const failure = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("quota"); });
    expect(writeStoredValue("sample", 1)).toBe(false);
    failure.mockRestore();
  });
});
