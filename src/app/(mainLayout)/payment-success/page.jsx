import PaymentResultCard from "@/components/PaymentResultCard";
import { confirmBookingPayment } from "@/lib/api/payments/data";
import { getUser } from "@/lib/api/session";
import { buildAuthHref, getDashboardPath } from "@/lib/authRedirect";
import { formatEventDate, formatEventPrice } from "@/utils/eventDisplay";
import {
  buildPaymentPagePath,
  getMissingSessionView,
  getPaymentErrorView,
  getPaymentRecoveryActions,
  normalizeBookingConfirmation,
  normalizeCheckoutSessionId,
} from "@/utils/paymentResult";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Payment Successful | Tixora",
  description:
    "Confirm your Tixora event ticket payment and review your booking details.",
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
    flow: "booking",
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

export default async function PaymentSuccessPage({ searchParams }) {
  const params = (await searchParams) || {};
  const sessionId = normalizeCheckoutSessionId(params.session_id);
  const currentPath = buildPaymentPagePath("/payment-success", sessionId);

  if (!sessionId) {
    return renderErrorState({
      view: getMissingSessionView({ flow: "booking" }),
      dashboardHref: "/dashboard/attendee",
      retryHref: currentPath,
      signInHref: "",
    });
  }

  const user = await getUser();
  const dashboardHref = getDashboardPath(user?.role || "attendee");
  const signInHref = buildAuthHref("/login", { redirect: currentPath });
  const currentRole = user?.role || "attendee";

  let view = null;
  let booking = null;

  if (!user) {
    view = getPaymentErrorView(
      { status: 401, code: "UNAUTHORIZED" },
      { flow: "booking" }
    );
  } else if (user.isBlocked) {
    view = getPaymentErrorView(
      { status: 403, code: "ACCOUNT_BLOCKED" },
      { flow: "booking" }
    );
  } else if (currentRole !== "attendee") {
    view = getPaymentErrorView(
      { status: 403, code: "FORBIDDEN_ROLE" },
      { flow: "booking" }
    );
  } else {
    try {
      const result = await confirmBookingPayment(sessionId);
      booking = normalizeBookingConfirmation(result);
      if (!booking) {
        console.error("Booking payment confirmation returned an invalid response.");
        view = getPaymentErrorView(
          { status: 500, code: "INVALID_CONFIRMATION_RESPONSE" },
          { flow: "booking" }
        );
      }
    } catch (error) {
      view = getPaymentErrorView(error, { flow: "booking" });
      if (view.retryable) {
        console.error(
          "Booking payment confirmation failed:",
          error?.code || error?.status || "unknown"
        );
      }
    }
  }

  if (view || !booking) {
    return renderErrorState({
      view:
        view ||
        getPaymentErrorView(
          { status: 500, code: "INVALID_CONFIRMATION_RESPONSE" },
          { flow: "booking" }
        ),
      dashboardHref,
      retryHref: currentPath,
      signInHref,
    });
  }

  const details = [
    { label: "Event", value: booking.eventTitle },
    { label: "Date", value: formatEventDate(booking.eventDate, { includeTime: true }) },
    { label: "Location", value: booking.eventLocation },
    { label: "Attendee Email", value: booking.attendeeEmail || user.email },
    {
      label: "Reserved Seats",
      value: `${booking.quantity} ${booking.quantity === 1 ? "Ticket" : "Tickets"}`,
    },
    {
      label: "Total Amount Paid",
      value: formatEventPrice(booking.amount),
      valueClass: "font-extrabold text-green-400",
    },
    {
      label: "Transaction ID",
      value: booking.transactionId || "Not available",
      breakAll: true,
      valueClass: "text-indigo-300",
    },
  ];

  return (
    <PaymentResultCard
      tone="success"
      eyebrow="Booking Confirmed"
      title="Payment Successful!"
      description="Your seats are reserved. Here are your booking details."
      details={details}
      actions={[
        {
          label: "View My Tickets",
          href: "/dashboard/attendee/tickets",
          variant: "primary",
        },
        {
          label: "Browse More Events",
          href: "/events",
          variant: "secondary",
        },
      ]}
    />
  );
}
