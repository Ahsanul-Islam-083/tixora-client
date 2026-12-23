import DashboardHeading from "@/components/DashboardHeading";
import OrganizationForm from "@/components/OrganizationForm";
import { getMyOrganization } from "@/lib/api/organizations/data";
import { getOrganizationLoadError } from "@/utils/organization";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Organization Profile | Tixora",
  description:
    "Create or update your Tixora organizer organization profile, including your logo, website, and public description.",
};

export default async function OrganizationProfilePage() {
  let organization = null;
  let loadError = "";

  try {
    organization = await getMyOrganization();
  } catch (error) {
    console.error(
      "Organization profile load failed:",
      error?.code || error?.status || "unknown"
    );
    loadError = getOrganizationLoadError(error);
  }

  return (
    <div>
      <DashboardHeading
        title="Organization Profile"
        description="Manage your public organizer identity, logo, website, and description."
      />
      {loadError ? (
        <OrganizationForm key="organization-load-error" loadError={loadError} />
      ) : (
        <OrganizationForm
          key={organization ? JSON.stringify(organization) : "new-organization"}
          organization={organization}
        />
      )}
    </div>
  );
}
