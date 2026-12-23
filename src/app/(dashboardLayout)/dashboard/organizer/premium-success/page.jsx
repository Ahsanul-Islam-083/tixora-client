import { FaCheckCircle } from "react-icons/fa";
import PaymentResultCard from "@/components/PaymentResultCard";
import { confirmPremiumPayment } from "@/lib/api/payments/data";
import { getUser } from "@/lib/api/session";
import { buildAuthHref, getDashboardPath } from "@/lib/authRedirect";
import { formatEventPrice } from "@/utils/eventDisplay";
import {
  buildPaymentPagePath,
  getMissingSessionView,
  getPaymentErrorView,
  getPaymentRecoveryActions,
  normalizeCheckoutSessionId,
  normalizePremiumConfirmation,
} from "@/utils/paymentResult";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Premium Upgrade | Tixora",
  description:
    "Confirm your Tixora Premium Organizer upgrade and unlock unlimited event hosting.",
  robots: { index: false, follow: false },
};

const renderErrorState = ({
  view,
  dashboardHref,
  retryHref,
  signInHref,
}) => {
  const actions = getPaymentRecoveryActions({
    view,
    flow: "premium",
    dashboardHref,
    retryHref,
    signInHref,
  });

  return (
    <PaymentResultCard
      tone={view.tone}
      eyebrow={view.eyebrow}
      title={view.title}
      description={view.description}
      actions={actions}
    />
  );
};

export default async function PremiumSuccessPage({ searchParams }) {
  const params = (await searchParams) || {};
  const sessionId = normalizeCheckoutSessionId(params.session_id);
  const currentPath = buildPaymentPagePath(
    "/dashboard/organizer/premium-success",
    sessionId
  );
  const user = await getUser();
  const dashboardHref = getDashboardPath(user?.role || "organizer");
  const signInHref = buildAuthHref("/login", {
    redirect: currentPath,
    role: "organizer",
  });

  if (!sessionId) {
    return renderErrorState({
      view: getMissingSessionView({ flow: "premium" }),
      dashboardHref,
      retryHref: currentPath,
      signInHref,
    });
  }

  const currentRole = user?.role || "attendee";
  let view = null;
  let premium = null;

  if (!user) {
    view = getPaymentErrorView(
      { status: 401, code: "UNAUTHORIZED" },
      { flow: "premium" }
    );
  } else if (user.isBlocked) {
    view = getPaymentErrorView(
      { status: 403, code: "ACCOUNT_BLOCKED" },
      { flow: "premium" }
    );
  } else if (currentRole !== "organizer") {
    view = getPaymentErrorView(
      { status: 403, code: "FORBIDDEN_ROLE" },
      { flow: "premium" }
    );
  } else {
    try {
      const result = await confirmPremiumPayment(user.email, sessionId);
      premium = normalizePremiumConfirmation(result);
      if (!premium) {
        console.error("Premium payment confirmation returned an invalid response.");
        view = getPaymentErrorView(
          { status: 500, code: "INVALID_CONFIRMATION_RESPONSE" },
          { flow: "premium" }
        );
      }
    } catch (error) {
      view = getPaymentErrorView(error, { flow: "premium" });
      if (view.retryable) {
        console.error(
          "Premium payment confirmation failed:",
          error?.code || error?.status || "unknown"
        );
      }
    }
  }

  if (view || !premium || !user) {
    return renderErrorState({
      view:
        view ||
        getPaymentErrorView(
          { status: 500, code: "INVALID_CONFIRMATION_RESPONSE" },
          { flow: "premium" }
        ),
      dashboardHref,
      retryHref: currentPath,
      signInHref,
    });
  }

  const details = [
    { label: "Account", value: user.email },
    { label: "Plan", value: "Tixora Premium Organizer" },
    {
      label: "Amount Paid",
      value:
        premium.amount === null ? "Confirmed" : formatEventPrice(premium.amount),
      valueClass: "font-extrabold text-yellow-300",
    },
    {
      label: "Transaction ID",
      value: premium.transactionId || "Not available",
      breakAll: true,
      valueClass: "text-indigo-300",
    },
  ];

  return (
    <PaymentResultCard
      tone="premium"
      eyebrow="Premium Activated"
      title="Upgrade Successful!"
      description={`${user.email} is now a Premium Organizer.`}
      details={details}
      actions={[
        {
          label: "Go to Dashboard",
          href: "/dashboard/organizer",
          variant: "primary",
        },
        {
          label: "Browse Events",
          href: "/events",
          variant: "secondary",
        },
      ]}
    >
      <div className="mt-6 rounded-2xl border border-yellow-500/20 bg-yellow-500/[0.04] p-5 text-center">
        <FaCheckCircle
          size={28}
          aria-hidden="true"
          className="mx-auto text-green-400"
        />
        <h2 className="mt-3 text-lg font-bold text-white">
          Unlimited Hosting Unlocked
        </h2>
        <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-400">
          The 3-event limit has been removed from your account. You can now host
          unlimited events, manage ticket sales, and track performance from your
          organizer dashboard.
        </p>
      </div>
    </PaymentResultCard>
  );
}
