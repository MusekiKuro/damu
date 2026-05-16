import { AppShell } from "@/components/AppShell";
import { OnboardingForm } from "@/components/OnboardingForm";
import { requireCurrentUser } from "@/lib/auth";

export default async function OnboardingPage() {
  const user = await requireCurrentUser();

  return (
    <AppShell>
      <OnboardingForm defaultName={user.email?.split("@")[0] ?? "Студент DAMU"} />
    </AppShell>
  );
}
