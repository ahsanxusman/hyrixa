import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { NotificationPreferencesForm } from "@/components/settings/notification-preferences-form";

export default async function NotificationPreferencesPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/auth/signin");
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Notification Preferences</h1>
        <p className="text-muted-foreground text-lg">
          Manage how and when you receive notifications
        </p>
      </div>

      <NotificationPreferencesForm />
    </div>
  );
}
