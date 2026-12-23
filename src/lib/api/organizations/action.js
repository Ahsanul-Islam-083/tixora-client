"use server";

import { revalidatePath } from "next/cache";
import { serverMutation } from "../server";
import {
  extractOrganizationFieldErrors,
  getOrganizationMutationError,
  isValidOrganizationId,
  normalizeOrganizationRecord,
} from "@/utils/organization";

const INVALID_RESPONSE_MESSAGE =
  "Your organization profile may have been saved, but the response could not be verified. Refresh the page before trying again.";

const getErrorCode = (error) =>
  typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

const getErrorStatus = (error) => {
  const status = Number(error?.status ?? error?.statusCode);
  return Number.isInteger(status) ? status : 0;
};

const getOrganizationPayload = (data) => ({
  organizationName:
    typeof data?.organizationName === "string"
      ? data.organizationName.trim()
      : "",
  logo: typeof data?.logo === "string" ? data.logo.trim() : "",
  website: typeof data?.website === "string" ? data.website.trim() : "",
  description:
    typeof data?.description === "string" ? data.description.trim() : "",
});

const buildFailure = (error) => {
  const fieldErrors = extractOrganizationFieldErrors(error?.data?.errors);
  return {
    ok: false,
    status: getErrorStatus(error) || 500,
    code: getErrorCode(error) || "REQUEST_FAILED",
    message: getOrganizationMutationError(error, { fieldErrors }),
    fieldErrors,
  };
};

const buildSuccess = (result, fallbackMessage) => {
  const rawOrganization = result?.organization;
  const record =
    rawOrganization &&
    typeof rawOrganization === "object" &&
    !Array.isArray(rawOrganization) &&
    !rawOrganization._id &&
    result?.insertedId
      ? { ...rawOrganization, _id: String(result.insertedId) }
      : rawOrganization;
  const organization = normalizeOrganizationRecord(record);

  if (!organization) {
    return {
      ok: false,
      status: 502,
      code: "INVALID_RESPONSE",
      message: INVALID_RESPONSE_MESSAGE,
      fieldErrors: {},
    };
  }

  revalidatePath("/dashboard/organizer/organization");
  revalidatePath("/");

  const message =
    typeof result?.message === "string" && result.message.trim()
      ? result.message.trim().slice(0, 200)
      : fallbackMessage;

  return { ok: true, message, organization };
};

export const createOrganization = async (data) => {
  try {
    const result = await serverMutation(
      "/api/organizations",
      "POST",
      getOrganizationPayload(data)
    );
    return buildSuccess(result, "Organization profile created successfully.");
  } catch (error) {
    return buildFailure(error);
  }
};

export const updateOrganization = async (id, data) => {
  if (!isValidOrganizationId(id)) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_ORGANIZATION_ID",
      message:
        "This organization profile reference is invalid. Refresh the page and try again.",
      fieldErrors: {},
    };
  }

  try {
    const result = await serverMutation(
      `/api/organizations/${encodeURIComponent(id.trim())}`,
      "PATCH",
      getOrganizationPayload(data)
    );
    return buildSuccess(result, "Organization profile updated successfully.");
  } catch (error) {
    return buildFailure(error);
  }
};
