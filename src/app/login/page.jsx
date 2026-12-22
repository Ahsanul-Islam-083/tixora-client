import LoginForm from "@/components/auth/LoginForm";
import { getAuthRole, getSafeRedirect } from "@/lib/authRedirect";

export const metadata = {
  title: "Sign In | Tixora",
  description:
    "Sign in to your Tixora account to book event tickets or manage your organization.",
};

export default async function LoginPage({ searchParams }) {
  const params = await searchParams;

  return (
    <LoginForm
      redirectTo={getSafeRedirect(params?.redirect)}
      initialRole={getAuthRole(params?.role)}
    />
  );
}
