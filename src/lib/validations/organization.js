import { z } from "zod";
import {
  ORGANIZATION_LIMITS,
  getSafeOrganizationUrl,
} from "@/utils/organization";

const optionalWebsiteField = z
  .string()
  .trim()
  .max(
    ORGANIZATION_LIMITS.urlMax,
    `Website must be ${ORGANIZATION_LIMITS.urlMax} characters or fewer.`
  )
  .refine(
    (value) => !value || Boolean(getSafeOrganizationUrl(value)),
    "Enter a valid URL starting with http:// or https://."
  );

export const organizationSchema = z.object({
  organizationName: z
    .string()
    .trim()
    .min(1, "Organization name is required.")
    .min(
      ORGANIZATION_LIMITS.nameMin,
      `Organization name must be at least ${ORGANIZATION_LIMITS.nameMin} characters.`
    )
    .max(
      ORGANIZATION_LIMITS.nameMax,
      `Organization name must be ${ORGANIZATION_LIMITS.nameMax} characters or fewer.`
    ),
  website: optionalWebsiteField,
  description: z
    .string()
    .trim()
    .min(1, "Description is required.")
    .min(
      ORGANIZATION_LIMITS.descriptionMin,
      `Description must be at least ${ORGANIZATION_LIMITS.descriptionMin} characters.`
    )
    .max(
      ORGANIZATION_LIMITS.descriptionMax,
      `Description must be ${ORGANIZATION_LIMITS.descriptionMax} characters or fewer.`
    ),
});
