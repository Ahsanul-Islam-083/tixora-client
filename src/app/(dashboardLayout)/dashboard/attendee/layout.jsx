import { roleValidator } from "@/lib/api/session";

const AttendeeLayout = async ({ children }) => {
  await roleValidator("attendee", { redirectTo: "/dashboard/attendee" });
  return children;
};

export default AttendeeLayout;