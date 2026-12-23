"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import {
  FaArrowRight,
  FaCalendarAlt,
  FaCheckCircle,
  FaCloudUploadAlt,
  FaExclamationTriangle,
  FaImage,
  FaInfoCircle,
  FaTicketAlt,
} from "react-icons/fa";
import { createEvent } from "@/lib/api/events/actions";
import { eventSchema } from "@/lib/validations/event";
import { formatEventDate, formatEventPrice } from "@/utils/eventDisplay";
import {
  buildEventCreatePayload,
  EVENT_BANNER_MAX_SIZE,
  EVENT_BANNER_TYPES,
  EVENT_CATEGORIES,
  EVENT_FORM_DEFAULTS,
  EVENT_LIMITS,
  EVENT_LOCATIONS,
  formatEventStatus,
  getMinimumEventDateInput,
} from "@/utils/eventForm";
import { uploadImage } from "@/utils/uploadImage";

const ALLOWED_BANNER_TYPES = new Set(EVENT_BANNER_TYPES);
const EVENT_FIELDS = new Set(Object.keys(EVENT_FORM_DEFAULTS));

const inputClassName =
  "h-11 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3.5 text-sm text-white placeholder:text-slate-500 transition-colors hover:border-pink-500/40 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/15 disabled:cursor-not-allowed disabled:opacity-60";

const textAreaClassName =
  "min-h-[150px] w-full resize-y rounded-xl border border-white/10 bg-slate-950/60 px-3.5 py-3 text-sm leading-relaxed text-white placeholder:text-slate-500 transition-colors hover:border-pink-500/40 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/15 disabled:cursor-not-allowed disabled:opacity-60";

const labelClassName = "text-sm font-semibold text-slate-200";
const hintClassName = "text-xs leading-relaxed text-slate-500";
const errorClassName =
  "flex items-start gap-1.5 text-xs leading-relaxed text-red-400";

function FieldError({ id, message }) {
  if (!message) return null;

  return (
    <p id={id} role="alert" className={errorClassName}>
      <FaExclamationTriangle
        size={11}
        aria-hidden="true"
        className="mt-0.5 shrink-0"
      />
      <span>{message}</span>
    </p>
  );
}

function EventSuccessNotice({ event }) {
  const status = formatEventStatus(event.status);

  return (
    <div
      role="status"
      className="rounded-2xl border border-green-500/20 bg-green-500/[0.06] p-5 sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-green-500/20 bg-green-500/10 text-green-400">
          <FaCheckCircle size={18} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-bold text-white">
            Event submitted for admin approval
          </h2>
          <p className="mt-1 break-words text-sm leading-relaxed text-slate-300">
            <span className="font-semibold text-white">{event.title}</span> is
            saved with{" "}
            <span className="font-semibold text-amber-300">{status}</span>{" "}
            status. It will appear in the public catalog once an admin approves
            it.
          </p>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            {event.category} · {event.location} · {formatEventDate(event.date)}{" "}
            · {formatEventPrice(event.price)} · {event.capacity} seats
          </p>
          <Link
            href="/dashboard/organizer/manage-events"
            className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-green-300 transition-colors hover:text-green-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-400"
          >
            Go to Manage Events
            <FaArrowRight size={10} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AddEventForm() {
  const [bannerFile, setBannerFile] = useState(null);
  const [bannerUrl, setBannerUrl] = useState("");
  const [bannerPreview, setBannerPreview] = useState("");
  const [bannerObjectUrl, setBannerObjectUrl] = useState(null);
  const [bannerError, setBannerError] = useState("");
  const [formError, setFormError] = useState("");
  const [isLimitReached, setIsLimitReached] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [descriptionCount, setDescriptionCount] = useState(0);
  const [bannerInputKey, setBannerInputKey] = useState(0);
  const [createdEvent, setCreatedEvent] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(eventSchema),
    defaultValues: { ...EVENT_FORM_DEFAULTS },
    shouldFocusError: true,
  });

  useEffect(() => {
    if (!bannerObjectUrl) return undefined;
    return () => URL.revokeObjectURL(bannerObjectUrl);
  }, [bannerObjectUrl]);

  const isBusy = isSubmitting || isUploading;
  const bannerErrorMessage = bannerError || errors.banner?.message;
  const minimumDate = getMinimumEventDateInput();

  const resetBannerInput = () => {
    setBannerInputKey((value) => value + 1);
  };

  const showBannerError = (message) => {
    setBannerError(message);
    setError("banner", { type: "validate", message });
  };

  const handleBannerChange = (event) => {
    const file = event.target.files?.[0] || null;

    setBannerError("");
    clearErrors("banner");

    if (!file) {
      setBannerFile(null);
      setBannerObjectUrl(null);
      setBannerPreview(bannerUrl);
      return;
    }

    if (!ALLOWED_BANNER_TYPES.has(file.type)) {
      resetBannerInput();
      setBannerFile(null);
      setBannerObjectUrl(null);
      setBannerPreview(bannerUrl);
      showBannerError("Choose a PNG, JPG, GIF, or WebP image.");
      return;
    }

    if (file.size > EVENT_BANNER_MAX_SIZE) {
      resetBannerInput();
      setBannerFile(null);
      setBannerObjectUrl(null);
      setBannerPreview(bannerUrl);
      showBannerError("Event banner must be 5 MB or smaller.");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setBannerObjectUrl(previewUrl);
    setBannerFile(file);
    setBannerPreview(previewUrl);
  };

  const handleRemoveBanner = () => {
    if (isBusy) return;

    setBannerObjectUrl(null);
    setBannerError("");
    clearErrors("banner");
    resetBannerInput();

    if (bannerFile) {
      setBannerFile(null);
      setBannerPreview(bannerUrl);
      return;
    }

    setBannerFile(null);
    setBannerUrl("");
    setBannerPreview("");
    setValue("banner", "");
  };

  const handleClearForm = () => {
    if (isBusy) return;

    setBannerObjectUrl(null);
    setBannerFile(null);
    setBannerUrl("");
    setBannerPreview("");
    setBannerError("");
    setFormError("");
    setIsLimitReached(false);
    setDescriptionCount(0);
    setCreatedEvent(null);
    resetBannerInput();
    clearErrors();
    reset({ ...EVENT_FORM_DEFAULTS });
  };

  const applyServerFieldErrors = (fieldErrors) => {
    for (const [field, message] of Object.entries(fieldErrors || {})) {
      if (!EVENT_FIELDS.has(field) || !message) continue;
      if (field === "banner") setBannerError(message);
      setError(field, { type: "server", message });
    }
  };

  const onSubmit = async (values) => {
    setFormError("");
    setIsLimitReached(false);
    setBannerError("");
    clearErrors();

    let resolvedBannerUrl = bannerUrl;

    if (bannerFile) {
      if (!ALLOWED_BANNER_TYPES.has(bannerFile.type)) {
        const message = "Choose a PNG, JPG, GIF, or WebP image.";
        showBannerError(message);
        toast.error(message);
        return;
      }

      if (bannerFile.size > EVENT_BANNER_MAX_SIZE) {
        const message = "Event banner must be 5 MB or smaller.";
        showBannerError(message);
        toast.error(message);
        return;
      }

      setIsUploading(true);
      try {
        resolvedBannerUrl = await uploadImage(bannerFile);
        setBannerObjectUrl(null);
        setBannerFile(null);
        setBannerUrl(resolvedBannerUrl);
        setBannerPreview(resolvedBannerUrl);
        setValue("banner", resolvedBannerUrl);
        resetBannerInput();
      } catch (error) {
        const message =
          error instanceof Error && error.message
            ? error.message
            : "Banner upload failed. Please try a different image or continue without one.";
        showBannerError(message);
        toast.error(message);
        return;
      } finally {
        setIsUploading(false);
      }
    }

    let result;
    try {
      result = await createEvent(
        buildEventCreatePayload({ ...values, banner: resolvedBannerUrl })
      );
    } catch {
      const message =
        "Unable to reach the Tixora server. Check your connection and try again.";
      setFormError(message);
      toast.error(message);
      return;
    }

    if (!result?.ok) {
      const message =
        result?.message ||
        "Unable to create your event right now. Please try again.";
      applyServerFieldErrors(result?.fieldErrors);
      setFormError(message);
      setIsLimitReached(result?.code === "PREMIUM_LIMIT_REACHED");
      toast.error(message);
      return;
    }

    setBannerObjectUrl(null);
    setBannerFile(null);
    setBannerUrl("");
    setBannerPreview("");
    setBannerError("");
    setFormError("");
    setIsLimitReached(false);
    setDescriptionCount(0);
    resetBannerInput();
    reset({ ...EVENT_FORM_DEFAULTS });
    setCreatedEvent(result.event);
    toast.success(result.message || "Event submitted for admin approval.");
  };

  return (
    <div className="mt-6 max-w-3xl space-y-5">
      {createdEvent && <EventSuccessNotice event={createdEvent} />}

      <section
        aria-labelledby="add-event-heading"
        className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/40 shadow-2xl shadow-black/20 backdrop-blur-xl"
      >
        <div className="flex flex-col gap-3 border-b border-white/5 p-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-pink-500/20 bg-pink-500/10 text-pink-400">
                <FaCalendarAlt size={15} aria-hidden="true" />
              </span>
              <h2
                id="add-event-heading"
                className="text-xl font-bold text-white"
              >
                Host a New Event
              </h2>
            </div>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-400">
              Share the details attendees need to know. New events are reviewed
              by an admin before they appear in the public catalog.
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
            <FaInfoCircle size={10} aria-hidden="true" />
            Admin Review
          </span>
        </div>

        <div className="p-6">
          <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
          >
            <input type="hidden" {...register("banner")} />

            <div className="flex flex-col gap-1.5">
              <label htmlFor="title" className={labelClassName}>
                Event Title
              </label>
              <input
                {...register("title")}
                id="title"
                type="text"
                autoComplete="off"
                defaultValue={EVENT_FORM_DEFAULTS.title}
                maxLength={EVENT_LIMITS.titleMax}
                placeholder="e.g. Aurora Live Sessions 2027"
                disabled={isBusy}
                aria-invalid={errors.title ? "true" : "false"}
                aria-describedby={errors.title ? "title-error" : "title-hint"}
                className={inputClassName}
              />
              <p id="title-hint" className={hintClassName}>
                Use a clear name that tells attendees what the event is.
              </p>
              <FieldError id="title-error" message={errors.title?.message} />
            </div>

            <div className="flex flex-col gap-2">
              <p className={labelClassName}>
                Event Banner{" "}
                <span className="font-normal text-slate-500">(optional)</span>
              </p>
              <div className="grid gap-4 sm:grid-cols-[minmax(0,240px)_minmax(0,1fr)]">
                <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl border border-indigo-500/25 bg-gradient-to-br from-indigo-500/15 to-pink-500/15 text-indigo-200 shadow-lg shadow-indigo-500/10">
                  {bannerPreview ? (
                    <Image
                      key={bannerPreview}
                      src={bannerPreview}
                      alt="Event banner preview"
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, 240px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-center text-indigo-200/70">
                      <FaImage size={26} aria-hidden="true" />
                      <span className="text-xs font-medium">
                        No banner selected
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex min-w-0 flex-col gap-2">
                  <label
                    htmlFor="banner"
                    className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-slate-950/40 px-4 py-4 text-center transition-colors hover:border-pink-500/40 hover:bg-pink-500/[0.03] focus-within:border-pink-500"
                  >
                    <FaCloudUploadAlt
                      size={20}
                      aria-hidden="true"
                      className="text-pink-400"
                    />
                    <span className="text-sm font-semibold text-slate-200">
                      {bannerFile
                        ? "Choose a different banner"
                        : bannerPreview
                          ? "Replace event banner"
                          : "Upload event banner"}
                    </span>
                    <span className="max-w-full truncate text-xs text-slate-500">
                      {bannerFile
                        ? bannerFile.name
                        : "PNG, JPG, GIF, or WebP up to 5 MB."}
                    </span>
                    <input
                      key={bannerInputKey}
                      id="banner"
                      name="bannerFile"
                      type="file"
                      accept={EVENT_BANNER_TYPES.join(",")}
                      onChange={handleBannerChange}
                      disabled={isBusy}
                      aria-invalid={bannerErrorMessage ? "true" : "false"}
                      aria-describedby={
                        bannerErrorMessage ? "banner-error" : "banner-hint"
                      }
                      className="sr-only"
                    />
                  </label>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p id="banner-hint" className={hintClassName}>
                      A banner helps your event stand out in the catalog.
                    </p>
                    {bannerPreview && (
                      <button
                        type="button"
                        onClick={handleRemoveBanner}
                        disabled={isBusy}
                        className="cursor-pointer rounded-lg px-2 py-1 text-xs font-semibold text-slate-400 transition-colors hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {bannerFile ? "Remove selection" : "Remove banner"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <FieldError id="banner-error" message={bannerErrorMessage} />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="category" className={labelClassName}>
                  Category
                </label>
                <select
                  {...register("category")}
                  id="category"
                  defaultValue={EVENT_FORM_DEFAULTS.category}
                  disabled={isBusy}
                  aria-invalid={errors.category ? "true" : "false"}
                  aria-describedby="category-error"
                  className={`${inputClassName} cursor-pointer`}
                >
                  <option value="" disabled className="bg-slate-950 text-white">
                    Select a category
                  </option>
                  {EVENT_CATEGORIES.map((category) => (
                    <option
                      key={category}
                      value={category}
                      className="bg-slate-950 text-white"
                    >
                      {category}
                    </option>
                  ))}
                </select>
                <FieldError
                  id="category-error"
                  message={errors.category?.message}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="location" className={labelClassName}>
                  Location
                </label>
                <select
                  {...register("location")}
                  id="location"
                  defaultValue={EVENT_FORM_DEFAULTS.location}
                  disabled={isBusy}
                  aria-invalid={errors.location ? "true" : "false"}
                  aria-describedby="location-error"
                  className={`${inputClassName} cursor-pointer`}
                >
                  <option value="" disabled className="bg-slate-950 text-white">
                    Select a location
                  </option>
                  {EVENT_LOCATIONS.map((location) => (
                    <option
                      key={location}
                      value={location}
                      className="bg-slate-950 text-white"
                    >
                      {location}
                    </option>
                  ))}
                </select>
                <FieldError
                  id="location-error"
                  message={errors.location?.message}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="date" className={labelClassName}>
                  Event Date
                </label>
                <input
                  {...register("date")}
                  id="date"
                  type="date"
                  min={minimumDate}
                  defaultValue={EVENT_FORM_DEFAULTS.date}
                  disabled={isBusy}
                  aria-invalid={errors.date ? "true" : "false"}
                  aria-describedby={errors.date ? "date-error" : "date-hint"}
                  className={`${inputClassName} [color-scheme:dark]`}
                />
                <p id="date-hint" className={hintClassName}>
                  Choose a future date.
                </p>
                <FieldError id="date-error" message={errors.date?.message} />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="price" className={labelClassName}>
                  Ticket Price (USD)
                </label>
                <input
                  {...register("price")}
                  id="price"
                  type="number"
                  min="0"
                  max={EVENT_LIMITS.priceMax}
                  step="0.01"
                  inputMode="decimal"
                  defaultValue={EVENT_FORM_DEFAULTS.price}
                  placeholder="0.00"
                  disabled={isBusy}
                  aria-invalid={errors.price ? "true" : "false"}
                  aria-describedby={errors.price ? "price-error" : "price-hint"}
                  className={inputClassName}
                />
                <p id="price-hint" className={hintClassName}>
                  Set 0 for a free event.
                </p>
                <FieldError id="price-error" message={errors.price?.message} />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="capacity" className={labelClassName}>
                  Available Capacity
                </label>
                <input
                  {...register("capacity")}
                  id="capacity"
                  type="number"
                  min={EVENT_LIMITS.capacityMin}
                  max={EVENT_LIMITS.capacityMax}
                  step="1"
                  inputMode="numeric"
                  defaultValue={EVENT_FORM_DEFAULTS.capacity}
                  placeholder="100"
                  disabled={isBusy}
                  aria-invalid={errors.capacity ? "true" : "false"}
                  aria-describedby={
                    errors.capacity ? "capacity-error" : "capacity-hint"
                  }
                  className={inputClassName}
                />
                <p id="capacity-hint" className={hintClassName}>
                  Total tickets available for sale.
                </p>
                <FieldError
                  id="capacity-error"
                  message={errors.capacity?.message}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="description" className={labelClassName}>
                  Description
                </label>
                <span
                  className={`text-[11px] font-medium tabular-nums ${
                    descriptionCount > EVENT_LIMITS.descriptionMax
                      ? "text-red-400"
                      : "text-slate-500"
                  }`}
                >
                  {descriptionCount}/{EVENT_LIMITS.descriptionMax}
                </span>
              </div>
              <textarea
                {...register("description", {
                  onChange: (event) =>
                    setDescriptionCount(event.target.value.length),
                })}
                id="description"
                rows={6}
                maxLength={EVENT_LIMITS.descriptionMax}
                defaultValue={EVENT_FORM_DEFAULTS.description}
                placeholder="Outline the schedule, featured guests, venue details, and what attendees can expect."
                disabled={isBusy}
                aria-invalid={errors.description ? "true" : "false"}
                aria-describedby={
                  errors.description ? "description-error" : "description-hint"
                }
                className={textAreaClassName}
              />
              <p id="description-hint" className={hintClassName}>
                Use at least {EVENT_LIMITS.descriptionMin} characters. This
                appears on the event details page.
              </p>
              <FieldError
                id="description-error"
                message={errors.description?.message}
              />
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm leading-relaxed text-red-200"
              >
                <FaExclamationTriangle
                  size={14}
                  aria-hidden="true"
                  className="mt-1 shrink-0 text-red-300"
                />
                <div>
                  <p>{formError}</p>
                  {isLimitReached && (
                    <Link
                      href="/dashboard/organizer"
                      className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-pink-300 underline decoration-pink-400/40 underline-offset-2 transition-colors hover:text-pink-200"
                    >
                      View Premium options
                      <FaArrowRight size={9} aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-white/5 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={handleClearForm}
                disabled={isBusy}
                className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-5 text-sm font-semibold text-slate-300 transition-colors hover:border-white/20 hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                Clear Form
              </button>
              <button
                type="submit"
                disabled={isBusy}
                className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-6 text-sm font-bold text-white shadow-lg shadow-pink-500/15 transition-shadow hover:shadow-pink-500/30 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isBusy ? (
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                  />
                ) : (
                  <FaTicketAlt size={12} aria-hidden="true" />
                )}
                {isUploading
                  ? "Uploading Banner..."
                  : isSubmitting
                    ? "Submitting Event..."
                    : "Submit Event"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
