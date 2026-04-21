"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/ui/page-header";
import { useLinkedIn } from "@/hooks/useLinkedIn";
import { api } from "@/lib/api-client";
import { useAuthStore } from "@/store/auth-store";

export default function SettingsPage() {
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const linkedin = useLinkedIn();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workspace settings"
        title="Account and publishing connection"
        description="Update workspace profile details and manage LinkedIn connection used for approved publishing."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
            <CardDescription>This name appears in your dashboard and logs.</CardDescription>
          </CardHeader>
          <form
            action={async (formData) => {
              try {
                const next = await api.updateMe({ name: String(formData.get("name")) });
                setUser(next);
                toast.success("Account updated");
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Update failed");
              }
            }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" defaultValue={user?.name ?? ""} />
            </div>
            <Button>Save account</Button>
          </form>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>LinkedIn</CardTitle>
            <CardDescription>
              {linkedin.status.data?.connected
                ? "Connection is active and ready for approved publishing."
                : "Connect LinkedIn before publishing approved drafts."}
            </CardDescription>
          </CardHeader>
          <div className="space-y-3">
            {linkedin.status.data?.linkedinMemberId ? (
              <p className="text-sm text-[var(--text-muted)]">Member ID: {linkedin.status.data.linkedinMemberId}</p>
            ) : null}
            {linkedin.status.data?.connected ? (
              <Button
                variant="danger"
                disabled={linkedin.disconnect.isPending}
                onClick={() => linkedin.disconnect.mutate(undefined, { onSuccess: () => toast.success("LinkedIn disconnected") })}
              >
                Disconnect LinkedIn
              </Button>
            ) : (
              <Button disabled={linkedin.connect.isPending} onClick={() => linkedin.connect.mutate()}>
                Connect LinkedIn
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
