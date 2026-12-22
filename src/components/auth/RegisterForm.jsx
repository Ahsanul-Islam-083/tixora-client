"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Button,
  Card,
  CardContent as CardBody,
  CardHeader,
  Form,
  Input,
  Label,
} from "@heroui/react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { FaChevronDown, FaGoogle } from "react-icons/fa";
import Logo from "@/components/Logo";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/authErrors";
import { buildAuthHref, getAuthRole, getSafeRedirect } from "@/lib/authRedirect";
import { registerSchema } from "@/lib/validations/auth";
import { uploadImage } from "@/utils/uploadImage";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const inputClassName =
  "h-11 w-full rounded-xl border border-white/10 bg-slate-900/50 px-3 text-sm text-white placeholder:text-slate-500 transition-colors hover:border-pink-500/50 focus:border-pink-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60";

const fileInputClassName =
  "block w-full cursor-pointer rounded-xl border border-dashed border-white/15 bg-slate-900/40 px-3 py-2.5 text-xs text-slate-400 transition-colors file:mr-3 file:rounded-lg file:border-0 file:bg-pink-500/15 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-pink-300 hover:border-pink-500/40 focus:border-pink-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60";

const getSelectedFile = (value) => {
  if (!value) return null;

  if (typeof value === "string") return null;
  if (typeof value.length === "number") return value[0] || null;
  return value;
};

export default function RegisterForm({
  defaultRole = "attendee",
  redirectTo = "/",
}) {
  const router = useRouter();
  const [formError, setFormError] = useState("");
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const destination = getSafeRedirect(redirectTo);
  const loginHref = buildAuthHref("/login", { redirect: destination });

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      image: undefined,
      password: "",
      confirmPassword: "",
      role: getAuthRole(defaultRole),
    },
  });

  const imageField = register("image");
  const isBusy = isSubmitting || isGoogleLoading;

  const onSubmit = async (values) => {
    setFormError("");
    clearErrors("image");

    const imageFile = getSelectedFile(values.image);
    if (imageFile) {
      if (!imageFile.type?.startsWith("image/")) {
        setError("image", {
          type: "validate",
          message: "Please choose a valid image file.",
        });
        return;
      }
      if (imageFile.size > MAX_IMAGE_SIZE) {
        setError("image", {
          type: "validate",
          message: "Profile image must be 5 MB or smaller.",
        });
        return;
      }
    }

    let imageUrl = "";
    if (imageFile) {
      try {
        imageUrl = await uploadImage(imageFile);
      } catch (error) {
        const message =
          error?.message ||
          "Image upload failed. Please try a different image or continue without one.";
        setError("image", { type: "upload", message });
        toast.error(message);
        return;
      }
    }

    try {
      const { error } = await authClient.signUp.email({
        email: values.email,
        password: values.password,
        name: values.name,
        image: imageUrl || undefined,
        role: values.role,
      });

      if (error) {
        const message = getAuthErrorMessage(
          error,
          "Unable to create your account. Please try again."
        );
        setFormError(message);
        toast.error(message);
        return;
      }

      toast.success("Account created successfully.");
      router.replace(destination);
      router.refresh();
    } catch {
      const message =
        "Unable to connect to the authentication service. Please try again.";
      setFormError(message);
      toast.error(message);
    }
  };

  const handleGoogleSignIn = async () => {
    if (isBusy) return;

    setFormError("");
    setIsGoogleLoading(true);

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: destination,
      });

      if (error) {
        const message = getAuthErrorMessage(
          error,
          "Google sign-up is unavailable right now. Please try again."
        );
        setFormError(message);
        toast.error(message);
      }
    } catch {
      const message =
        "Unable to connect to Google sign-up. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden px-4 py-12 sm:px-6">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/25 via-slate-950 to-slate-950" />
      <div className="absolute left-1/2 top-1/3 -z-10 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pink-500/10 blur-[110px]" />

      <Card className="relative z-10 w-full max-w-lg rounded-3xl border border-white/5 bg-slate-950/70 p-4 shadow-2xl backdrop-blur-xl sm:p-6">
        <CardHeader className="flex flex-col items-center gap-1 pb-6 text-center">
          <Logo />
          <h1 className="bg-gradient-to-r from-white via-slate-100 to-pink-500 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent">
            Create an Account
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Join Tixora to book premium events or host your own organization.
          </p>
        </CardHeader>

        <CardBody className="gap-4 p-0">
          <Form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="w-full space-y-4"
          >
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="register-name"
                className="text-sm font-semibold text-slate-200"
              >
                Full Name
              </Label>
              <Input
                {...register("name")}
                id="register-name"
                type="text"
                autoComplete="name"
                placeholder="Jane Doe"
                disabled={isBusy}
                aria-invalid={errors.name ? "true" : "false"}
                aria-describedby={
                  errors.name ? "register-name-error" : undefined
                }
                className={inputClassName}
              />
              {errors.name && (
                <p
                  id="register-name-error"
                  role="alert"
                  className="text-xs text-red-400"
                >
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="register-email"
                className="text-sm font-semibold text-slate-200"
              >
                Email Address
              </Label>
              <Input
                {...register("email")}
                id="register-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                disabled={isBusy}
                aria-invalid={errors.email ? "true" : "false"}
                aria-describedby={
                  errors.email ? "register-email-error" : undefined
                }
                className={inputClassName}
              />
              {errors.email && (
                <p
                  id="register-email-error"
                  role="alert"
                  className="text-xs text-red-400"
                >
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="register-role"
                className="text-sm font-semibold text-slate-200"
              >
                Account Type
              </Label>
              <div className="relative">
                <select
                  {...register("role")}
                  id="register-role"
                  disabled={isBusy}
                  aria-invalid={errors.role ? "true" : "false"}
                  aria-describedby={
                    errors.role ? "register-role-error" : undefined
                  }
                  className="h-11 w-full appearance-none rounded-xl border border-white/10 bg-slate-900/50 px-3 pr-9 text-sm text-white outline-none transition-colors hover:border-pink-500/50 focus:border-pink-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <option value="attendee">
                    Attendee - discover events and book tickets
                  </option>
                  <option value="organizer">
                    Organizer - create and host events
                  </option>
                </select>
                <FaChevronDown
                  size={11}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
              {errors.role && (
                <p
                  id="register-role-error"
                  role="alert"
                  className="text-xs text-red-400"
                >
                  {errors.role.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="register-image"
                className="text-sm font-semibold text-slate-200"
              >
                Profile Image{" "}
                <span className="font-normal text-slate-500">(optional)</span>
              </Label>
              <Input
                {...imageField}
                onChange={(event) => {
                  imageField.onChange(event);
                  clearErrors("image");
                }}
                id="register-image"
                type="file"
                accept="image/*"
                disabled={isBusy}
                aria-invalid={errors.image ? "true" : "false"}
                aria-describedby={
                  errors.image ? "register-image-error" : "register-image-hint"
                }
                className={fileInputClassName}
              />
              <p
                id="register-image-hint"
                className="text-[11px] leading-relaxed text-slate-500"
              >
                PNG, JPG, GIF, or WebP up to 5 MB.
              </p>
              {errors.image && (
                <p
                  id="register-image-error"
                  role="alert"
                  className="text-xs text-red-400"
                >
                  {errors.image.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="register-password"
                  className="text-sm font-semibold text-slate-200"
                >
                  Password
                </Label>
                <Input
                  {...register("password")}
                  id="register-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Create a password"
                  disabled={isBusy}
                  aria-invalid={errors.password ? "true" : "false"}
                  aria-describedby={
                    errors.password
                      ? "register-password-error"
                      : "register-password-hint"
                  }
                  className={inputClassName}
                />
                {errors.password && (
                  <p
                    id="register-password-error"
                    role="alert"
                    className="text-xs text-red-400"
                  >
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="register-confirm-password"
                  className="text-sm font-semibold text-slate-200"
                >
                  Confirm Password
                </Label>
                <Input
                  {...register("confirmPassword")}
                  id="register-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Repeat your password"
                  disabled={isBusy}
                  aria-invalid={errors.confirmPassword ? "true" : "false"}
                  aria-describedby={
                    errors.confirmPassword
                      ? "register-confirm-password-error"
                      : undefined
                  }
                  className={inputClassName}
                />
                {errors.confirmPassword && (
                  <p
                    id="register-confirm-password-error"
                    role="alert"
                    className="text-xs text-red-400"
                  >
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
            </div>
            <p
              id="register-password-hint"
              className="-mt-2 text-[11px] leading-relaxed text-slate-500"
            >
              Use at least 8 characters with uppercase, lowercase, and a number.
            </p>

            {formError && (
              <p
                role="alert"
                className="rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs leading-relaxed text-red-300"
              >
                {formError}
              </p>
            )}

            <Button
              type="submit"
              isDisabled={isBusy}
              className="h-12 w-full rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 font-bold text-white shadow-lg shadow-pink-500/10 transition-shadow hover:shadow-pink-500/20"
            >
              {isSubmitting ? "Creating Account..." : "Create Account"}
            </Button>
          </Form>

          <div className="my-2 flex items-center">
            <div className="flex-grow border-t border-white/5" />
            <span className="mx-4 text-xs font-semibold uppercase text-slate-500">
              Or Continue With
            </span>
            <div className="flex-grow border-t border-white/5" />
          </div>

          <Button
            type="button"
            onPress={handleGoogleSignIn}
            isDisabled={isBusy}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-transparent font-semibold text-white transition-colors hover:border-white/20 hover:bg-white/5"
          >
            {isGoogleLoading ? (
              "Connecting to Google..."
            ) : (
              <>
                <FaGoogle className="text-pink-500" />
                <span>Google Account</span>
              </>
            )}
          </Button>

          <p className="mt-2 text-center text-sm text-slate-400">
            Already have an account?{" "}
            <Link
              href={loginHref}
              className="font-semibold text-pink-500 hover:text-pink-400 hover:underline"
            >
              Log In
            </Link>
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
