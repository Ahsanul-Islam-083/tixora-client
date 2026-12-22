import LoginForm from "@/components/auth/LoginForm";
import { getUser } from "@/lib/api/session";
import {
  getAuthRole,
  getDashboardPath,
  getSafeRedirect,
} from "@/lib/authRedirect";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Sign In | Tixora",
  description:
    "Sign in to your Tixora account to book event tickets or manage your organization.",
};

export default async function LoginPage({ searchParams }) {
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
    <LoginForm
      redirectTo={getSafeRedirect(params?.redirect)}
      initialRole={getAuthRole(params?.role)}
    />
  );
}
