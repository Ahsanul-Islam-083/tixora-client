export const getUserInitials = (user) => {
  const source = String(user?.name || user?.email || "Tixora").trim();
  const parts = source.split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "T";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};
