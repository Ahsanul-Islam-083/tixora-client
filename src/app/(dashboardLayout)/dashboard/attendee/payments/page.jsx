import DashboardHeading from "@/components/DashboardHeading";
import PaymentsTable from "@/components/PaymentsTable";
import { getMyPayments } from "@/lib/api/payments/data";
import { getAttendeePaymentsLoadError } from "@/utils/attendeePayments";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Payment History | Tixora",
  description:
    "Review your Tixora ticket receipts, premium payments, transaction references, and payment statuses.",
  robots: { index: false, follow: false },
};

export default async function AttendeePaymentsPage() {
  let payments = [];
  let loadError = "";

  try {
    payments = await getMyPayments();
  } catch (error) {
    console.error(
      "Attendee payments load failed:",
      error?.code || error?.status || "unknown"
    );
    loadError = getAttendeePaymentsLoadError(error);
  }

  return (
    <div>
      <DashboardHeading
        title="Payment History"
        description="Review ticket receipts, premium payments, and transaction statuses."
      />
      <PaymentsTable payments={payments} loadError={loadError} />
    </div>
  );
}
