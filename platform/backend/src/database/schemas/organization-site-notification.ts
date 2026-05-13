import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import organizationsTable from "./organization";

const organizationSiteNotificationsTable = pgTable(
  "organization_site_notification",
  {
    organizationId: text("organization_id")
      .primaryKey()
      .references(() => organizationsTable.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    expiresAt: timestamp("expires_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
);

export default organizationSiteNotificationsTable;
