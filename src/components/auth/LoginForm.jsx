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
import { FaGoogle } from "react-icons/fa";
import Logo from "@/components/Logo";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/authErrors";
import { buildAuthHref, getSafeRedirect } from "@/lib/authRedirect";
import { loginSchema } from "@/lib/validations/auth";

const inputClassName =
  "h-11 w-full rounded-xl border border-white/10 bg-slate-900/50 px-3 text-sm text-white placeholder:text-slate-500 transition-colors hover:border-pink-500/50 focus:border-pink-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60";

export default function LoginForm({ redirectTo = "/", initialRole = "attendee" }) {
  const router = useRouter();
  const [formError, setFormError] = useState("");
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const destination = getSafeRedirect(redirectTo);
  const registerHref = buildAuthHref("/register", {
    redirect: destination,
    role: initialRole,
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const isBusy = isSubmitting || isGoogleLoading;

  const onSubmit = async (values) => {
    setFormError("");

    try {
      const { error } = await authClient.signIn.email({
        email: values.email,
        password: values.password,
      });

      if (error) {
        const message = getAuthErrorMessage(
          error,
          "Unable to sign in. Check your email and password."
        );
        setFormError(message);
        toast.error(message);
        return;
      }

      toast.success("Welcome back!");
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
          "Google sign-in is unavailable right now. Please try again."
        );
        setFormError(message);
        toast.error(message);
      }
    } catch {
      const message =
        "Unable to connect to Google sign-in. Please try again.";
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

      <Card className="relative z-10 w-full max-w-md rounded-3xl border border-white/5 bg-slate-950/70 p-4 shadow-2xl backdrop-blur-xl sm:p-6">
        <CardHeader className="flex flex-col items-center gap-1 pb-6 text-center">
          <Logo />
          <h1 className="bg-gradient-to-r from-white via-slate-100 to-pink-500 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent">
            Welcome Back
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Sign in to your Tixora account to book tickets or manage events.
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
                htmlFor="login-email"
                className="text-sm font-semibold text-slate-200"
              >
                Email Address
              </Label>
              <Input
                {...register("email")}
                id="login-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                disabled={isBusy}
                aria-invalid={errors.email ? "true" : "false"}
                aria-describedby={
                  errors.email ? "login-email-error" : undefined
                }
                className={inputClassName}
              />
              {errors.email && (
                <p
                  id="login-email-error"
                  role="alert"
                  className="text-xs text-red-400"
                >
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="login-password"
                className="text-sm font-semibold text-slate-200"
              >
                Password
              </Label>
              <Input
                {...register("password")}
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                disabled={isBusy}
                aria-invalid={errors.password ? "true" : "false"}
                aria-describedby={
                  errors.password ? "login-password-error" : undefined
                }
                className={inputClassName}
              />
              {errors.password && (
                <p
                  id="login-password-error"
                  role="alert"
                  className="text-xs text-red-400"
                >
                  {errors.password.message}
                </p>
              )}
            </div>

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
              {isSubmitting ? "Signing In..." : "Sign In"}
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
            Don&apos;t have an account?{" "}
            <Link
              href={registerHref}
              className="font-semibold text-pink-500 hover:text-pink-400 hover:underline"
            >
              Sign Up
            </Link>
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
