"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import {
  FaBuilding,
  FaCloudUploadAlt,
  FaExclamationTriangle,
  FaGlobe,
  FaImage,
  FaRedo,
  FaSave,
} from "react-icons/fa";
import {
  createOrganization,
  updateOrganization,
} from "@/lib/api/organizations/action";
import { organizationSchema } from "@/lib/validations/organization";
import {
  formatOrganizationStatus,
  formatOrganizationUpdatedAt,
  getOrganizationFormValues,
  getSafeOrganizationImageUrl,
  ORGANIZATION_LIMITS,
} from "@/utils/organization";
import { uploadImage } from "@/utils/uploadImage";

const MAX_LOGO_SIZE = 5 * 1024 * 1024;
const ALLOWED_LOGO_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
]);
const CLIENT_FIELDS = new Set([
  "organizationName",
  "logo",
  "website",
  "description",
]);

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

function OrganizationLoadError({ message }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleRetry = () => {
    startTransition(() => {
      router.refresh();
    });
  };

  return (
    <div className="mt-6 max-w-3xl">
      <section
        role="alert"
        className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.04] p-6 text-center sm:p-8"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10 text-amber-300">
          <FaExclamationTriangle size={22} aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-white">
          Organization profile unavailable
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">
          {message}
        </p>
        <button
          type="button"
          onClick={handleRetry}
          disabled={isPending}
          className="mt-5 inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 text-sm font-semibold text-slate-200 transition-colors hover:border-white/20 hover:bg-white/[0.07] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FaRedo
            size={11}
            aria-hidden="true"
            className={isPending ? "animate-spin" : ""}
          />
          {isPending ? "Refreshing..." : "Try Again"}
        </button>
      </section>
    </div>
  );
}

function OrganizationEditor({ organization }) {
  const router = useRouter();
  const initialValues = getOrganizationFormValues(organization);
  const [savedOrganization, setSavedOrganization] = useState(
    organization || null
  );
  const [logoFile, setLogoFile] = useState(null);
  const [logoUrl, setLogoUrl] = useState(
    () => getSafeOrganizationImageUrl(organization?.logo) || ""
  );
  const [logoPreview, setLogoPreview] = useState(
    () => getSafeOrganizationImageUrl(organization?.logo) || ""
  );
  const [logoError, setLogoError] = useState("");
  const [formError, setFormError] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [descriptionCount, setDescriptionCount] = useState(
    () => initialValues.description.length
  );
  const [logoObjectUrl, setLogoObjectUrl] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(organizationSchema),
    defaultValues: initialValues,
    shouldFocusError: true,
  });

  useEffect(() => {
    if (!logoObjectUrl) return undefined;
    return () => URL.revokeObjectURL(logoObjectUrl);
  }, [logoObjectUrl]);

  const isEditing = Boolean(savedOrganization?._id);
  const isBusy = isSubmitting || isUploading;
  const logoErrorMessage = logoError || errors.logo?.message;
  const updatedAtLabel = formatOrganizationUpdatedAt(
    savedOrganization?.updatedAt
  );
  const resetFileInput = () => {
    setFileInputKey((value) => value + 1);
  };

  const showLogoError = (message) => {
    setLogoError(message);
    setError("logo", { type: "validate", message });
  };

  const handleLogoChange = (event) => {
    const file = event.target.files?.[0] || null;

    setLogoError("");
    clearErrors("logo");

    if (!file) {
      setLogoFile(null);
      setLogoObjectUrl(null);
      setLogoPreview(logoUrl);
      return;
    }

    if (!ALLOWED_LOGO_TYPES.has(file.type)) {
      resetFileInput();
      setLogoFile(null);
      setLogoObjectUrl(null);
      setLogoPreview(logoUrl);
      showLogoError("Choose a PNG, JPG, GIF, or WebP image.");
      return;
    }

    if (file.size > MAX_LOGO_SIZE) {
      resetFileInput();
      setLogoFile(null);
      setLogoObjectUrl(null);
      setLogoPreview(logoUrl);
      showLogoError("Organization logo must be 5 MB or smaller.");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setLogoObjectUrl(previewUrl);
    setLogoFile(file);
    setLogoPreview(previewUrl);
  };

  const handleRemoveSelectedLogo = () => {
    setLogoObjectUrl(null);
    setLogoFile(null);
    setLogoPreview(logoUrl);
    setLogoError("");
    clearErrors("logo");
    resetFileInput();
  };

  const handleResetForm = () => {
    if (isBusy) return;

    setLogoObjectUrl(null);
    clearErrors();
    setLogoError("");
    setFormError("");
    setLogoFile(null);
    resetFileInput();

    if (isEditing) {
      const savedLogo =
        getSafeOrganizationImageUrl(savedOrganization?.logo) || "";
      const savedValues = getOrganizationFormValues(savedOrganization);
      setLogoUrl(savedLogo);
      setLogoPreview(savedLogo);
      setDescriptionCount(savedValues.description.length);
      reset(savedValues);
    } else {
      setLogoUrl("");
      setLogoPreview("");
      setDescriptionCount(0);
      reset({ organizationName: "", website: "", description: "" });
    }
  };

  const applyServerFieldErrors = (fieldErrors) => {
    for (const [field, message] of Object.entries(fieldErrors || {})) {
      if (!CLIENT_FIELDS.has(field) || !message) continue;
      setError(field, { type: "server", message });
    }
  };

  const onSubmit = async (values) => {
    const editing = Boolean(savedOrganization?._id);
    setFormError("");
    setLogoError("");
    clearErrors("logo");

    let resolvedLogoUrl = logoUrl;

    if (logoFile) {
      if (!ALLOWED_LOGO_TYPES.has(logoFile.type)) {
        const message = "Choose a PNG, JPG, GIF, or WebP image.";
        showLogoError(message);
        toast.error(message);
        return;
      }

      if (logoFile.size > MAX_LOGO_SIZE) {
        const message = "Organization logo must be 5 MB or smaller.";
        showLogoError(message);
        toast.error(message);
        return;
      }

      setIsUploading(true);
      try {
        resolvedLogoUrl = await uploadImage(logoFile);
        setLogoObjectUrl(null);
        setLogoFile(null);
        setLogoUrl(resolvedLogoUrl);
        setLogoPreview(resolvedLogoUrl);
        resetFileInput();
      } catch (error) {
        const message =
          error instanceof Error && error.message
            ? error.message
            : "Logo upload failed. Please try a different image or continue without one.";
        showLogoError(message);
        toast.error(message);
        return;
      } finally {
        setIsUploading(false);
      }
    }

    const payload = {
      organizationName: values.organizationName.trim(),
      website: values.website.trim(),
      description: values.description.trim(),
      logo: resolvedLogoUrl,
    };

    let result;
    try {
      result = editing
        ? await updateOrganization(savedOrganization._id, payload)
        : await createOrganization(payload);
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
        "Unable to save your organization profile right now. Please try again.";
      applyServerFieldErrors(result?.fieldErrors);
      setFormError(message);
      toast.error(message);
      return;
    }

    const nextOrganization = result.organization;
    const nextValues = getOrganizationFormValues(nextOrganization);
    setSavedOrganization(nextOrganization);
    setLogoObjectUrl(null);
    setLogoUrl(getSafeOrganizationImageUrl(nextOrganization.logo) || "");
    setLogoPreview(getSafeOrganizationImageUrl(nextOrganization.logo) || "");
    setLogoFile(null);
    setLogoError("");
    setDescriptionCount(nextValues.description.length);
    resetFileInput();
    reset(nextValues);
    toast.success(
      result.message ||
        (editing
          ? "Organization profile updated successfully."
          : "Organization profile created successfully.")
    );
    router.refresh();
  };

  const statusLabel = formatOrganizationStatus(savedOrganization?.status);
  const isActiveStatus = String(savedOrganization?.status || "active")
    .toLowerCase()
    .includes("active");

  return (
    <div className="mt-6 max-w-3xl">
      <section
        aria-labelledby="organization-details-heading"
        className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/40 shadow-2xl shadow-black/20 backdrop-blur-xl"
      >
        <div className="flex flex-col gap-3 border-b border-white/5 p-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-pink-500/20 bg-pink-500/10 text-pink-400">
                <FaBuilding size={15} aria-hidden="true" />
              </span>
              <h2
                id="organization-details-heading"
                className="text-xl font-bold text-white"
              >
                Organization Details
              </h2>
            </div>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-400">
              {isEditing
                ? "Update the public profile attendees see when they discover your events."
                : "Create your organization profile to start hosting events on Tixora."}
            </p>
          </div>
          <span
            className={`inline-flex shrink-0 items-center self-start rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
              isEditing
                ? "border-indigo-500/20 bg-indigo-500/10 text-indigo-300"
                : "border-pink-500/20 bg-pink-500/10 text-pink-300"
            }`}
          >
            {isEditing ? "Editing Profile" : "New Profile"}
          </span>
        </div>

        <div className="p-6">
          {isEditing && (
            <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-white/5 bg-slate-950/40 px-4 py-3 text-xs text-slate-400">
              <span className="inline-flex items-center gap-2 font-semibold text-slate-200">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${
                    isActiveStatus ? "bg-green-400" : "bg-amber-400"
                  }`}
                />
                {statusLabel}
              </span>
              {updatedAtLabel && (
                <span>
                  Last updated{" "}
                  <span className="font-medium text-slate-300">
                    {updatedAtLabel}
                  </span>
                </span>
              )}
            </div>
          )}

          <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
          >
            <div className="flex flex-col gap-1.5">
              <label htmlFor="organizationName" className={labelClassName}>
                Organization Name
              </label>
              <input
                {...register("organizationName")}
                id="organizationName"
                type="text"
                autoComplete="organization"
                defaultValue={initialValues.organizationName}
                placeholder="e.g. Nova Sound Collective"
                disabled={isBusy}
                aria-invalid={errors.organizationName ? "true" : "false"}
                aria-describedby={
                  errors.organizationName
                    ? "organizationName-error"
                    : "organizationName-hint"
                }
                className={inputClassName}
              />
              <p id="organizationName-hint" className={hintClassName}>
                The name attendees will see on your events and public organizer
                profile.
              </p>
              <FieldError
                id="organizationName-error"
                message={errors.organizationName?.message}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="website" className={labelClassName}>
                Website{" "}
                <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <div className="relative">
                <FaGlobe
                  size={13}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  {...register("website")}
                  id="website"
                  type="url"
                  inputMode="url"
                  autoComplete="url"
                  defaultValue={initialValues.website}
                  placeholder="https://yourorganization.com"
                  disabled={isBusy}
                  aria-invalid={errors.website ? "true" : "false"}
                  aria-describedby={
                    errors.website ? "website-error" : "website-hint"
                  }
                  className={`${inputClassName} pl-9`}
                />
              </div>
              <p id="website-hint" className={hintClassName}>
                Include the full URL starting with http:// or https://.
              </p>
              <FieldError id="website-error" message={errors.website?.message} />
            </div>

            <div className="flex flex-col gap-2">
              <p className={labelClassName}>
                Organization Logo{" "}
                <span className="font-normal text-slate-500">(optional)</span>
              </p>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-indigo-500/30 bg-gradient-to-br from-indigo-500/15 to-pink-500/15 text-indigo-200 shadow-lg shadow-indigo-500/10">
                  {logoPreview ? (
                    <Image
                      key={logoPreview}
                      src={logoPreview}
                      alt="Organization logo preview"
                      width={96}
                      height={96}
                      unoptimized
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <FaBuilding size={30} aria-hidden="true" />
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <label
                    htmlFor="logo"
                    className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-slate-950/40 px-4 py-4 text-center transition-colors hover:border-pink-500/40 hover:bg-pink-500/[0.03] focus-within:border-pink-500"
                  >
                    <FaCloudUploadAlt
                      size={20}
                      aria-hidden="true"
                      className="text-pink-400"
                    />
                    <span className="text-sm font-semibold text-slate-200">
                      {logoFile
                        ? "Choose a different logo"
                        : logoPreview
                          ? "Replace organization logo"
                          : "Upload organization logo"}
                    </span>
                    <span className="max-w-full truncate text-xs text-slate-500">
                      {logoFile
                        ? logoFile.name
                        : "PNG, JPG, GIF, or WebP up to 5 MB."}
                    </span>
                    <input
                      key={fileInputKey}
                      id="logo"
                      name="logo"
                      type="file"
                      accept="image/png,image/jpeg,image/gif,image/webp"
                      onChange={handleLogoChange}
                      disabled={isBusy}
                      aria-invalid={logoErrorMessage ? "true" : "false"}
                      aria-describedby={
                        logoErrorMessage
                          ? "logo-error"
                          : "logo-hint"
                      }
                      className="sr-only"
                    />
                  </label>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p id="logo-hint" className={hintClassName}>
                      {logoPreview && !logoFile
                        ? "Upload a new image to replace your current logo."
                        : "Optional. You can add or update your logo later."}
                    </p>
                    {logoFile && (
                      <button
                        type="button"
                        onClick={handleRemoveSelectedLogo}
                        disabled={isBusy}
                        className="cursor-pointer rounded-lg px-2 py-1 text-xs font-semibold text-slate-400 transition-colors hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Remove selection
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <FieldError id="logo-error" message={logoErrorMessage} />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="description" className={labelClassName}>
                  Description
                </label>
                <span
                  className={`text-[11px] font-medium tabular-nums ${
                    descriptionCount > ORGANIZATION_LIMITS.descriptionMax
                      ? "text-red-400"
                      : "text-slate-500"
                  }`}
                >
                  {descriptionCount}/{ORGANIZATION_LIMITS.descriptionMax}
                </span>
              </div>
              <textarea
                {...register("description", {
                  onChange: (event) =>
                    setDescriptionCount(event.target.value.length),
                })}
                id="description"
                rows={6}
                defaultValue={initialValues.description}
                placeholder="Tell attendees who you are, what kind of events you host, and what makes your organization unique."
                disabled={isBusy}
                aria-invalid={errors.description ? "true" : "false"}
                aria-describedby={
                  errors.description
                    ? "description-error"
                    : "description-hint"
                }
                className={textAreaClassName}
              />
              <p id="description-hint" className={hintClassName}>
                Use at least {ORGANIZATION_LIMITS.descriptionMin} characters.
                This appears on your public organizer profile.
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
                <p>{formError}</p>
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-white/5 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={handleResetForm}
                disabled={isBusy}
                className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-5 text-sm font-semibold text-slate-300 transition-colors hover:border-white/20 hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isEditing ? "Reset Changes" : "Clear Form"}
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
                ) : isEditing ? (
                  <FaSave size={12} aria-hidden="true" />
                ) : (
                  <FaImage size={12} aria-hidden="true" />
                )}
                {isUploading
                  ? "Uploading Logo..."
                  : isSubmitting
                    ? isEditing
                      ? "Saving Changes..."
                      : "Creating Profile..."
                    : isEditing
                      ? "Save Changes"
                      : "Create Organization"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}

export default function OrganizationForm({
  organization = null,
  loadError = "",
}) {
  if (loadError) {
    return <OrganizationLoadError message={loadError} />;
  }

  return <OrganizationEditor organization={organization} />;
}
