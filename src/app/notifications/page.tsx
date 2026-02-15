import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { NotificationsList } from "@/components/notifications/notifications-list";

export default async function NotificationsPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/auth/signin");
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Notifications</h1>
        <p className="text-muted-foreground text-lg">
          Stay updated with your job search activity
        </p>
      </div>

      <NotificationsList />
    </div>
  );
}
