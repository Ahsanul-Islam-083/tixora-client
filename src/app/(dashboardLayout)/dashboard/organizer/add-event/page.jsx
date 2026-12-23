import AddEventForm from "@/components/AddEventForm";
import DashboardHeading from "@/components/DashboardHeading";

export const metadata = {
  title: "Add Event | Tixora",
  description:
    "Create a new Tixora event with ticket pricing, capacity, schedule, location, and banner details for admin review.",
};

export default function AddEventPage() {
  return (
    <div>
      <DashboardHeading
        title="Add Event"
        description="Create a new event and submit it for admin approval."
      />
      <AddEventForm />
    </div>
  );
}
