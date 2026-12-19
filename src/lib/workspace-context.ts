export const ORGANISATION_CONTEXT_COOKIE = "agroos_organisation";
export const FARM_CONTEXT_COOKIE = "agroos_farm";

export type WorkspaceContextInput = {
  organisationId: string;
  farmId?: string | null;
};

export function validateWorkspaceContext(
  input: WorkspaceContextInput,
  allowedOrganisationIds: readonly string[],
  allowedFarmIds: readonly string[],
) {
  if (!allowedOrganisationIds.includes(input.organisationId)) {
    return { ok: false as const, code: "ORGANISATION_ACCESS_DENIED" as const };
  }
  if (input.farmId && !allowedFarmIds.includes(input.farmId)) {
    return { ok: false as const, code: "FARM_ACCESS_DENIED" as const };
  }
  return { ok: true as const, context: { organisationId: input.organisationId, farmId: input.farmId || null } };
}
