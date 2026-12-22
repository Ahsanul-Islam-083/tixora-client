import { roleValidator } from "@/lib/api/session";

const AttendentLayout = async ({ children }) => {
    await roleValidator("attendee", { redirectTo: "/dashboard/attendee" })
    return children
};

export default AttendentLayout;