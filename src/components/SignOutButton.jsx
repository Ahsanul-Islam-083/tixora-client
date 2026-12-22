"use client";

import { useSignOut } from "@/hooks/useSignOut";

export default function SignOutButton({
  className = "",
  label = "Sign Out",
}) {
  const { signOut, isSigningOut } = useSignOut();

  return (
    <button
      type="button"
      onClick={signOut}
      disabled={isSigningOut}
      className={`${className} disabled:cursor-not-allowed disabled:opacity-60`.trim()}
    >
      {isSigningOut ? "Signing Out..." : label}
    </button>
  );
}
