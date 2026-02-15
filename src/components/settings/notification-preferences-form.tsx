"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Bell, Mail } from "lucide-react";
import { toast } from "sonner";

export function NotificationPreferencesForm() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [preferences, setPreferences] = useState({
    emailNewMatches: true,
    emailApplications: true,
    emailJobUpdates: true,
    emailMessages: true,
    inAppNewMatches: true,
    inAppApplications: true,
    inAppJobUpdates: true,
    inAppMessages: true,
  });

  useEffect(() => {
    fetchPreferences();
  }, []);

  const fetchPreferences = async () => {
    try {
      const response = await fetch("/api/notifications/preferences");
      const data = await response.json();

      if (response.ok) {
        setPreferences(data);
      }
    } catch (error) {
      console.error("Failed to fetch preferences:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);

      const response = await fetch("/api/notifications/preferences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(preferences),
      });

      if (!response.ok) {
        throw new Error("Failed to save preferences");
      }

      toast("Preferences saved", {
        description: "Your notification preferences have been updated",
      });
    } catch (error) {
      toast("Save failed", {
        description: "Failed to save preferences",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="flex justify-center">
            <Spinner size="lg" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Email Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Email Notifications
          </CardTitle>
          <CardDescription>
            Receive updates and alerts via email
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="emailNewMatches">New job matches</Label>
              <p className="text-sm text-muted-foreground">
                Get notified when jobs match your profile
              </p>
            </div>
            <Switch
              id="emailNewMatches"
              checked={preferences.emailNewMatches}
              onCheckedChange={(checked) =>
                setPreferences({ ...preferences, emailNewMatches: checked })
              }
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="emailApplications">Application updates</Label>
              <p className="text-sm text-muted-foreground">
                Status changes on your applications
              </p>
            </div>
            <Switch
              id="emailApplications"
              checked={preferences.emailApplications}
              onCheckedChange={(checked) =>
                setPreferences({ ...preferences, emailApplications: checked })
              }
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="emailJobUpdates">Job updates</Label>
              <p className="text-sm text-muted-foreground">
                Changes to saved or applied jobs
              </p>
            </div>
            <Switch
              id="emailJobUpdates"
              checked={preferences.emailJobUpdates}
              onCheckedChange={(checked) =>
                setPreferences({ ...preferences, emailJobUpdates: checked })
              }
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="emailMessages">Messages</Label>
              <p className="text-sm text-muted-foreground">
                Direct messages from companies
              </p>
            </div>
            <Switch
              id="emailMessages"
              checked={preferences.emailMessages}
              onCheckedChange={(checked) =>
                setPreferences({ ...preferences, emailMessages: checked })
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* In-App Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            In-App Notifications
          </CardTitle>
          <CardDescription>
            Receive notifications in your notification center
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="inAppNewMatches">New job matches</Label>
              <p className="text-sm text-muted-foreground">
                Show in notification center
              </p>
            </div>
            <Switch
              id="inAppNewMatches"
              checked={preferences.inAppNewMatches}
              onCheckedChange={(checked) =>
                setPreferences({ ...preferences, inAppNewMatches: checked })
              }
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="inAppApplications">Application updates</Label>
              <p className="text-sm text-muted-foreground">
                Show in notification center
              </p>
            </div>
            <Switch
              id="inAppApplications"
              checked={preferences.inAppApplications}
              onCheckedChange={(checked) =>
                setPreferences({ ...preferences, inAppApplications: checked })
              }
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="inAppJobUpdates">Job updates</Label>
              <p className="text-sm text-muted-foreground">
                Show in notification center
              </p>
            </div>
            <Switch
              id="inAppJobUpdates"
              checked={preferences.inAppJobUpdates}
              onCheckedChange={(checked) =>
                setPreferences({ ...preferences, inAppJobUpdates: checked })
              }
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="inAppMessages">Messages</Label>
              <p className="text-sm text-muted-foreground">
                Show in notification center
              </p>
            </div>
            <Switch
              id="inAppMessages"
              checked={preferences.inAppMessages}
              onCheckedChange={(checked) =>
                setPreferences({ ...preferences, inAppMessages: checked })
              }
            />
          </div>
        </CardContent>
      </Card>

      <Separator />

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? (
            <>
              <Spinner size="sm" className="mr-2" />
              Saving...
            </>
          ) : (
            "Save Preferences"
          )}
        </Button>
      </div>
    </div>
  );
}
