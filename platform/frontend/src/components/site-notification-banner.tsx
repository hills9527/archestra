"use client";

import type { Permissions } from "@shared";
import type { Components } from "react-markdown";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useHasPermissions } from "@/lib/auth/auth.query";
import { useSiteNotification } from "@/lib/organization.query";

const SITE_NOTIFICATION_READ_PERMISSION: Permissions = {
  siteNotification: ["read"],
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
    <code className="rounded bg-black/10 px-1 py-0.5 text-[0.92em] dark:bg-white/10">
      {children}
    </code>
  ),
};

export function SiteNotificationBanner() {
  const { data: canReadNotification, isPending: isCheckingPermissions } =
    useHasPermissions(SITE_NOTIFICATION_READ_PERMISSION);
  const { data: notification, isPending: isLoadingNotification } =
    useSiteNotification(canReadNotification === true);

  if (
    isCheckingPermissions ||
    (canReadNotification === true && isLoadingNotification)
  ) {
    return null;
  }

  if (!canReadNotification || !notification || notification.isExpired) {
    return null;
  }

  const formattedExpiry = notification.expiresAt
    ? new Date(notification.expiresAt).toLocaleString()
    : null;

  return (
    <div className="border-b border-amber-300/70 bg-amber-100/95 text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-50">
      <div className="flex flex-col gap-2 px-4 py-2 text-sm md:flex-row md:items-center md:justify-between md:px-6">
        <div className="flex items-start gap-3">
          <span className="rounded-full bg-amber-950/10 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide dark:bg-amber-50/15">
            Notice
          </span>
          <div className="min-w-0 leading-6">
            <ReactMarkdown
              components={markdownComponents}
              remarkPlugins={[remarkGfm]}
            >
              {notification.content}
            </ReactMarkdown>
          </div>
        </div>
        {formattedExpiry && (
          <span className="shrink-0 text-xs opacity-80">
            Visible until {formattedExpiry}
          </span>
        )}
      </div>
    </div>
  );
}
