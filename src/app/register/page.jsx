import RegisterForm from "@/components/auth/RegisterForm";
import { getUser } from "@/lib/api/session";
import {
  getAuthRole,
  getDashboardPath,
  getSafeRedirect,
} from "@/lib/authRedirect";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Create Account | Tixora",
  description:
    "Create a Tixora account to discover events, book tickets, or host your own events.",
};

export default async function RegisterPage({ searchParams }) {
  const params = await searchParams;
  const user = await getUser();

  if (user) {
    if (user.isBlocked) {
      redirect("/unauthorized?reason=blocked");
    }

    redirect(
      getSafeRedirect(params?.redirect, getDashboardPath(user.role))
    );
  }

  return (
    <RegisterForm
      defaultRole={getAuthRole(params?.role)}
      redirectTo={getSafeRedirect(params?.redirect)}
    />
  );
}
