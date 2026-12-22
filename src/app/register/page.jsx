import RegisterForm from "@/components/auth/RegisterForm";
import { getAuthRole, getSafeRedirect } from "@/lib/authRedirect";

export const metadata = {
  title: "Create Account | Tixora",
  description:
    "Create a Tixora account to discover events, book tickets, or host your own events.",
};

export default async function RegisterPage({ searchParams }) {
  const params = await searchParams;

  return (
    <RegisterForm
      defaultRole={getAuthRole(params?.role)}
      redirectTo={getSafeRedirect(params?.redirect)}
    />
  );
}
