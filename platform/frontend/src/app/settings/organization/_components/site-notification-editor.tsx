"use client";

import type { Permissions } from "@shared";
import { useState } from "react";
import type { Components } from "react-markdown";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { SettingsCardHeader } from "@/components/settings/settings-block";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PermissionButton } from "@/components/ui/permission-button";
import { Textarea } from "@/components/ui/textarea";
import { useHasPermissions } from "@/lib/auth/auth.query";
import {
  useCreateSiteNotification,
  useDeleteSiteNotification,
  useSiteNotification,
  useUpdateSiteNotification,
} from "@/lib/organization.query";

const READ_PERMISSION: Permissions = {
  siteNotification: ["read"],
};

const CREATE_PERMISSION: Permissions = {
  siteNotification: ["create"],
};

const UPDATE_PERMISSION: Permissions = {
  siteNotification: ["update"],
};

const DELETE_PERMISSION: Permissions = {
  siteNotification: ["delete"],
};

const markdownComponents: Components = {
  p: ({ children }) => <>{children}</>,
  a: ({ children, href }) => (
    <a
      href={href}
      className="underline underline-offset-4 hover:opacity-80"
      target="_blank"
      rel="noreferrer"
    >
      {children}
    </a>
  ),
  code: ({ children }) => (
    <code className="rounded bg-muted px-1 py-0.5 text-[0.92em]">
      {children}
    </code>
  ),
};

const toLocalDatetimeValue = (isoValue: string | null) => {
  if (!isoValue) {
    return "";
  }

  const date = new Date(isoValue);
  const timezoneOffsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - timezoneOffsetMs).toISOString().slice(0, 16);
};

const toIsoDatetimeValue = (localValue: string) => {
  if (!localValue.trim()) {
    return null;
  }

  return new Date(localValue).toISOString();
};

export function SiteNotificationEditor() {
  const [activeTab, setActiveTab] = useState<"write" | "preview">("write");
  const [draftContent, setDraftContent] = useState<string | null>(null);
  const [draftExpiresAt, setDraftExpiresAt] = useState<string | null>(null);

  const { data: canReadNotification, isPending: isCheckingPermissions } =
    useHasPermissions(READ_PERMISSION);
  const { data: canCreateNotification } = useHasPermissions(CREATE_PERMISSION);
  const { data: canUpdateNotification } = useHasPermissions(UPDATE_PERMISSION);
  const { data: canDeleteNotification } = useHasPermissions(DELETE_PERMISSION);
  const { data: notification, isPending: isLoadingNotification } =
    useSiteNotification(canReadNotification === true);

  const createMutation = useCreateSiteNotification(
    "Site notification published",
    "Failed to publish site notification",
  );
  const updateMutation = useUpdateSiteNotification(
    "Site notification updated",
    "Failed to update site notification",
  );
  const deleteMutation = useDeleteSiteNotification(
    "Site notification removed",
    "Failed to remove site notification",
  );

  if (
    isCheckingPermissions ||
    (canReadNotification === true && isLoadingNotification)
  ) {
    return null;
  }

  if (!canReadNotification) {
    return null;
  }

  const hasExistingNotification = !!notification;
  const effectiveContent = draftContent ?? notification?.content ?? "";
  const effectiveExpiresAt =
    draftExpiresAt ??
    (notification ? toLocalDatetimeValue(notification.expiresAt) : "");
  const hasChanges = draftContent !== null || draftExpiresAt !== null;
  const canManageNotification = hasExistingNotification
    ? canUpdateNotification
    : canCreateNotification;
  const isSaving = createMutation.isPending || updateMutation.isPending;
  const isDeleting = deleteMutation.isPending;
  const showDeleteButton = hasExistingNotification && canDeleteNotification;
  const notificationStatus = notification?.isExpired
    ? "Expired"
    : notification
      ? "Live"
      : "Not published";

  const resetDraft = () => {
    setDraftContent(null);
    setDraftExpiresAt(null);
  };

  const handleSave = async () => {
    const body = {
      content: effectiveContent.trim(),
      expiresAt: toIsoDatetimeValue(effectiveExpiresAt),
    };

    const result = hasExistingNotification
      ? await updateMutation.mutateAsync(body)
      : await createMutation.mutateAsync(body);

    if (!result) {
      return;
    }

    resetDraft();
  };

  const handleDelete = async () => {
    const deleted = await deleteMutation.mutateAsync();
    if (!deleted) {
      return;
    }

    resetDraft();
  };

  return (
    <Card>
      <SettingsCardHeader
        title="Site Notification Banner"
        description="Show a single site-wide banner in the app shell. Supports Markdown links, emphasis, and inline code."
      />
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-full border px-2 py-0.5 font-medium">
            {notificationStatus}
          </span>
          {notification?.expiresAt && (
            <span>
              Expires {new Date(notification.expiresAt).toLocaleString()}
            </span>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="siteNotificationExpiresAt">Expiration</Label>
          <Input
            id="siteNotificationExpiresAt"
            type="datetime-local"
            value={effectiveExpiresAt}
            onChange={(e) => setDraftExpiresAt(e.target.value)}
            disabled={!canManageNotification}
          />
          <p className="text-xs text-muted-foreground">
            Leave empty to keep the notification visible until you remove it.
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="siteNotificationContent">Message</Label>
            <div className="flex items-center rounded-md border p-1">
              <Button
                type="button"
                variant={activeTab === "write" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setActiveTab("write")}
              >
                Write
              </Button>
              <Button
                type="button"
                variant={activeTab === "preview" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setActiveTab("preview")}
              >
                Preview
              </Button>
            </div>
          </div>

          {activeTab === "write" ? (
            <Textarea
              id="siteNotificationContent"
              value={effectiveContent}
              onChange={(e) => setDraftContent(e.target.value)}
              disabled={!canManageNotification}
              maxLength={2000}
              rows={6}
              placeholder="We are deploying an update at [12:00 UTC](https://status.example.com). Some features may be briefly unavailable."
            />
          ) : (
            <div className="min-h-36 rounded-lg border bg-muted/30 p-4 text-sm leading-6">
              {effectiveContent.trim() ? (
                <ReactMarkdown
                  components={markdownComponents}
                  remarkPlugins={[remarkGfm]}
                >
                  {effectiveContent}
                </ReactMarkdown>
              ) : (
                <p className="text-muted-foreground">Nothing to preview yet.</p>
              )}
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            A maximum of 2000 characters is allowed. Users without{" "}
            <code>siteNotification:read</code> will not see this banner.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <PermissionButton
            permissions={
              hasExistingNotification ? UPDATE_PERMISSION : CREATE_PERMISSION
            }
            onClick={handleSave}
            disabled={!effectiveContent.trim() || isSaving || isDeleting}
          >
            {isSaving
              ? "Saving..."
              : hasExistingNotification
                ? "Update banner"
                : "Publish banner"}
          </PermissionButton>
          {hasChanges && (
            <Button
              type="button"
              variant="outline"
              onClick={resetDraft}
              disabled={isSaving || isDeleting}
            >
              Cancel
            </Button>
          )}
          {showDeleteButton && (
            <PermissionButton
              permissions={DELETE_PERMISSION}
              variant="outline"
              onClick={handleDelete}
              disabled={isSaving || isDeleting}
            >
              {isDeleting ? "Removing..." : "Remove banner"}
            </PermissionButton>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
