import PaymentResultCard from "@/components/PaymentResultCard";
import { getUser } from "@/lib/api/session";
import { getDashboardPath } from "@/lib/authRedirect";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Checkout Cancelled | Tixora",
  description:
    "Your Tixora checkout was cancelled before payment was completed.",
  robots: { index: false, follow: false },
};

export default async function CheckoutCancelledPage() {
  let user = null;
  try {
    user = await getUser();
  } catch {
    user = null;
  }

  const role = user?.role || null;
  const dashboardHref = getDashboardPath(role || "attendee");

  let actions;
  if (role === "organizer" || role === "admin") {
    actions = [
      {
        label: "Return to Dashboard",
        href: dashboardHref,
        variant: "primary",
      },
      { label: "Browse Events", href: "/events", variant: "secondary" },
    ];
  } else if (role === "attendee") {
    actions = [
      { label: "Browse Events", href: "/events", variant: "primary" },
      {
        label: "Go to Dashboard",
        href: dashboardHref,
        variant: "secondary",
      },
    ];
  } else {
    actions = [
      { label: "Browse Events", href: "/events", variant: "primary" },
      { label: "Back to Home", href: "/", variant: "secondary" },
    ];
  }

  return (
    <PaymentResultCard
      tone="neutral"
      eyebrow="Payment Not Completed"
      title="Checkout Cancelled"
      description="Your checkout was cancelled before payment was completed. No payment was taken for this checkout and no seats are being held. You can return to events whenever you're ready."
      actions={actions}
    />
  );
}
