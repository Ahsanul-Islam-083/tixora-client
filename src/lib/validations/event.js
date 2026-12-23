import { z } from "zod";
import {
  EVENT_CATEGORIES,
  EVENT_LIMITS,
  EVENT_LOCATIONS,
  getSafeEventBannerUrl,
  parseEventDateInput,
} from "@/utils/eventForm";

const titleField = z
  .string()
  .trim()
  .min(1, "Event title is required.")
  .min(
    EVENT_LIMITS.titleMin,
    `Event title must be at least ${EVENT_LIMITS.titleMin} characters.`
  )
  .max(
    EVENT_LIMITS.titleMax,
    `Event title must be ${EVENT_LIMITS.titleMax} characters or fewer.`
  );

const bannerField = z
  .string()
  .trim()
  .max(
    EVENT_LIMITS.bannerUrlMax,
    `Banner URL must be ${EVENT_LIMITS.bannerUrlMax} characters or fewer.`
  )
  .refine(
    (value) => !value || Boolean(getSafeEventBannerUrl(value)),
    "Enter a valid banner image URL starting with http:// or https://."
  );

const categoryField = z
  .string()
  .trim()
  .min(1, "Category is required.")
  .refine(
    (value) => EVENT_CATEGORIES.includes(value),
    "Select a valid category."
  );

const locationField = z
  .string()
  .trim()
  .min(1, "Location is required.")
  .refine(
    (value) => EVENT_LOCATIONS.includes(value),
    "Select a valid location."
  );

const createDateField = (requireFuture) =>
  z
    .string()
    .trim()
    .min(1, "Date is required.")
    .superRefine((value, ctx) => {
      if (!value) return;

      const date = parseEventDateInput(value);
      if (!date) {
        ctx.addIssue({
          code: "custom",
          message: "Enter a valid event date.",
        });
        return;
      }

      if (requireFuture && date.getTime() <= Date.now()) {
        ctx.addIssue({
          code: "custom",
          message: "Event date must be in the future.",
        });
      }
    });

const dateField = createDateField(true);

const updateCategoryField = z
  .string()
  .trim()
  .min(1, "Category is required.")
  .min(2, "Category must be at least 2 characters.")
  .max(50, "Category must be 50 characters or fewer.");

const updateLocationField = z
  .string()
  .trim()
  .min(1, "Location is required.")
  .min(
    EVENT_LIMITS.locationMin,
    `Location must be at least ${EVENT_LIMITS.locationMin} characters.`
  )
  .max(
    EVENT_LIMITS.locationMax,
    `Location must be ${EVENT_LIMITS.locationMax} characters or fewer.`
  );

const updateCapacityField = z
  .string()
  .trim()
  .min(1, "Capacity is required.")
  .superRefine((value, ctx) => {
    if (!value) return;

    const capacity = Number(value);
    if (!Number.isFinite(capacity)) {
      ctx.addIssue({
        code: "custom",
        message: "Capacity must be a number.",
      });
      return;
    }
    if (!Number.isInteger(capacity)) {
      ctx.addIssue({
        code: "custom",
        message: "Capacity must be a whole number.",
      });
      return;
    }
    if (capacity < 0) {
      ctx.addIssue({
        code: "custom",
        message: "Capacity cannot be negative.",
      });
    }
    if (capacity > EVENT_LIMITS.capacityMax) {
      ctx.addIssue({
        code: "custom",
        message: `Capacity cannot exceed ${EVENT_LIMITS.capacityMax}.`,
      });
    }
  });

const priceField = z
  .string()
  .trim()
  .min(1, "Price is required.")
  .superRefine((value, ctx) => {
    if (!value) return;

    const price = Number(value);
    if (!Number.isFinite(price)) {
      ctx.addIssue({ code: "custom", message: "Price must be a number." });
      return;
    }
    if (price < 0) {
      ctx.addIssue({ code: "custom", message: "Price cannot be negative." });
    }
    if (price > EVENT_LIMITS.priceMax) {
      ctx.addIssue({
        code: "custom",
        message: `Price cannot exceed ${EVENT_LIMITS.priceMax}.`,
      });
    }
  });

const capacityField = z
  .string()
  .trim()
  .min(1, "Capacity is required.")
  .superRefine((value, ctx) => {
    if (!value) return;

    const capacity = Number(value);
    if (!Number.isFinite(capacity)) {
      ctx.addIssue({ code: "custom", message: "Capacity must be a number." });
      return;
    }
    if (!Number.isInteger(capacity)) {
      ctx.addIssue({
        code: "custom",
        message: "Capacity must be a whole number.",
      });
      return;
    }
    if (capacity < EVENT_LIMITS.capacityMin) {
      ctx.addIssue({
        code: "custom",
        message: `Capacity must be at least ${EVENT_LIMITS.capacityMin}.`,
      });
    }
    if (capacity > EVENT_LIMITS.capacityMax) {
      ctx.addIssue({
        code: "custom",
        message: `Capacity cannot exceed ${EVENT_LIMITS.capacityMax}.`,
      });
    }
  });

const descriptionField = z
  .string()
  .trim()
  .min(1, "Description is required.")
  .min(
    EVENT_LIMITS.descriptionMin,
    `Description must be at least ${EVENT_LIMITS.descriptionMin} characters.`
  )
  .max(
    EVENT_LIMITS.descriptionMax,
    `Description must be ${EVENT_LIMITS.descriptionMax} characters or fewer.`
  );

export const eventSchema = z.object({
  title: titleField,
  banner: bannerField,
  category: categoryField,
  location: locationField,
  date: dateField,
  price: priceField,
  capacity: capacityField,
  description: descriptionField,
});

export const eventUpdateSchema = z.object({
  title: titleField,
  banner: bannerField,
  category: updateCategoryField,
  location: updateLocationField,
  date: createDateField(false),
  price: priceField,
  capacity: updateCapacityField,
  description: descriptionField,
});
