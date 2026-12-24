"use server";

import { revalidatePath } from "next/cache";
import { serverMutation } from "../server";
import {
  getAdminUserBlockError,
  getAdminUserRoleError,
  isValidAdminUserId,
  normalizeAdminUserMutationResponse,
  normalizeAdminUserRole,
} from "@/utils/adminUsers";

const INVALID_ROLE_RESPONSE_MESSAGE =
  "This user's role may have been updated, but the response could not be verified. Refresh the page to confirm.";

const INVALID_BLOCK_RESPONSE_MESSAGE =
  "This user's access may have been updated, but the response could not be verified. Refresh the page to confirm.";

const getErrorCode = (error) =>
  typeof error?.code === "string" ? error.code.trim().toUpperCase() : "";

const getErrorStatus = (error) => {
  const status = Number(error?.status ?? error?.statusCode);
  return Number.isInteger(status) ? status : 0;
};

const getSuccessMessage = (result, fallback) =>
  typeof result?.message === "string" && result.message.trim()
    ? result.message.trim().slice(0, 200)
    : fallback;

const revalidateAdminPaths = () => {
  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/admin/users");
};

export const updateUserRole = async (id, role) => {
  const normalizedId = typeof id === "string" ? id.trim() : "";
  if (!isValidAdminUserId(normalizedId)) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_ID",
      message:
        "This user reference is invalid. Refresh the page and try again.",
    };
  }

  const normalizedRole = normalizeAdminUserRole(role);
  if (!normalizedRole) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_ROLE",
      message: "Select a valid role and try again.",
    };
  }

  try {
    const result = await serverMutation(
      `/api/admin/users/${encodeURIComponent(normalizedId)}/role`,
      "PATCH",
      { role: normalizedRole }
    );
    const user = normalizeAdminUserMutationResponse(result, {
      expectedId: normalizedId,
      expectedRole: normalizedRole,
    });

    if (!user) {
      return {
        ok: false,
        status: 502,
        code: "INVALID_RESPONSE",
        message: INVALID_ROLE_RESPONSE_MESSAGE,
      };
    }

    revalidateAdminPaths();
    return {
      ok: true,
      message: getSuccessMessage(
        result,
        `User role updated to ${normalizedRole}.`
      ),
      user,
    };
  } catch (error) {
    return {
      ok: false,
      status: getErrorStatus(error) || 500,
      code: getErrorCode(error) || "REQUEST_FAILED",
      message: getAdminUserRoleError(error),
    };
  }
};

export const setUserBlocked = async (id, blocked) => {
  const normalizedId = typeof id === "string" ? id.trim() : "";
  if (!isValidAdminUserId(normalizedId)) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_ID",
      message:
        "This user reference is invalid. Refresh the page and try again.",
    };
  }

  if (typeof blocked !== "boolean") {
    return {
      ok: false,
      status: 400,
      code: "INVALID_BLOCK_STATE",
      message: "Select a valid access status and try again.",
    };
  }

  try {
    const result = await serverMutation(
      `/api/admin/users/${encodeURIComponent(normalizedId)}/block`,
      "PATCH",
      { blocked }
    );
    const user = normalizeAdminUserMutationResponse(result, {
      expectedId: normalizedId,
      expectedBlocked: blocked,
    });

    if (!user) {
      return {
        ok: false,
        status: 502,
        code: "INVALID_RESPONSE",
        message: INVALID_BLOCK_RESPONSE_MESSAGE,
      };
    }

    revalidateAdminPaths();
    return {
      ok: true,
      message: getSuccessMessage(
        result,
        blocked ? "User blocked successfully." : "User unblocked successfully."
      ),
      user,
    };
  } catch (error) {
    return {
      ok: false,
      status: getErrorStatus(error) || 500,
      code: getErrorCode(error) || "REQUEST_FAILED",
      message: getAdminUserBlockError(error),
    };
  }
};
