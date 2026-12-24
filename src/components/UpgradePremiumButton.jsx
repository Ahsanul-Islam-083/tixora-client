"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FaCrown,
  FaExclamationTriangle,
  FaSpinner,
} from "react-icons/fa";
import { buildAuthHref, getDashboardPath } from "@/lib/authRedirect";
import {
  getPremiumCheckoutUrl,
  getPremiumUpgradeError,
} from "@/utils/premiumUpgrade";

const buttonClass =
  "inline-flex h-11 w-full min-w-60 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-500 px-6 text-sm font-extrabold text-slate-950 shadow-lg shadow-yellow-500/15 transition-all hover:from-yellow-300 hover:to-amber-400 hover:shadow-yellow-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300 disabled:cursor-not-allowed disabled:opacity-60 md:w-auto";

const signInHref = buildAuthHref("/login", {
  redirect: getDashboardPath("organizer"),
  role: "organizer",
});

const UpgradePremiumButton = () => {
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [error, setError] = useState(null);

  const handleUpgrade = async () => {
    if (isRedirecting) return;

    setError(null);
    setIsRedirecting(true);

    let response;
    try {
      response = await fetch("/api/checkout_sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "subscription" }),
      });
    } catch {
      setError(getPremiumUpgradeError({ code: "NETWORK_ERROR" }));
      setIsRedirecting(false);
      return;
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      setError(
        getPremiumUpgradeError({ status: response.status, code: data?.code })
      );
      setIsRedirecting(false);
      return;
    }

    const checkoutUrl = getPremiumCheckoutUrl(data);
    if (!checkoutUrl) {
      setError(getPremiumUpgradeError({ code: "INVALID_CHECKOUT_RESPONSE" }));
      setIsRedirecting(false);
      return;
    }

    window.location.assign(checkoutUrl);
  };

  return (
    <div className="flex w-full flex-col gap-3 md:w-auto md:max-w-sm md:items-end">
      <button
        type="button"
        onClick={handleUpgrade}
        disabled={isRedirecting}
        aria-busy={isRedirecting}
        aria-describedby={error ? "premium-upgrade-error" : undefined}
        className={buttonClass}
      >
        {isRedirecting ? (
          <>
            <FaSpinner size={14} aria-hidden="true" className="animate-spin" />
            Redirecting to Checkout...
          </>
        ) : (
          <>
            <FaCrown size={13} aria-hidden="true" />
            Upgrade to Premium
          </>
        )}
      </button>

      {error ? (
        <div
          id="premium-upgrade-error"
          role="alert"
          className="flex w-full items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-3.5 py-3 text-left text-xs leading-relaxed text-red-200"
        >
          <FaExclamationTriangle
            size={13}
            aria-hidden="true"
            className="mt-0.5 shrink-0"
          />
          <div className="min-w-0 space-y-1">
            <p>{error.message}</p>
            {error.requiresSignIn ? (
              <Link
                href={signInHref}
                className="inline-flex font-semibold text-white underline decoration-white/30 underline-offset-2 transition-colors hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300"
              >
                Sign in again
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default UpgradePremiumButton;
