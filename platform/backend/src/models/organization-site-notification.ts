import { eq } from "drizzle-orm";
import db, { schema } from "@/database";
import logger from "@/logging";
import type {
  CreateSiteNotificationInput,
  SelectSiteNotification,
  UpdateSiteNotificationInput,
} from "@/types";

class OrganizationSiteNotificationModel {
  static async getByOrganizationId(
    organizationId: string,
  ): Promise<SelectSiteNotification | null> {
    logger.debug(
      { organizationId },
      "OrganizationSiteNotificationModel.getByOrganizationId: fetching notification",
    );

    const [notification] = await db
      .select()
      .from(schema.organizationSiteNotificationsTable)
      .where(
        eq(
          schema.organizationSiteNotificationsTable.organizationId,
          organizationId,
        ),
      )
      .limit(1);

    return notification ?? null;
  }

  static async create(
    organizationId: string,
    data: CreateSiteNotificationInput,
  ): Promise<SelectSiteNotification> {
    logger.debug(
      { organizationId },
      "OrganizationSiteNotificationModel.create: creating notification",
    );

    const [notification] = await db
      .insert(schema.organizationSiteNotificationsTable)
      .values({
        organizationId,
        content: data.content.trim(),
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
      })
      .returning();

    return notification;
  }

  static async update(
    organizationId: string,
    data: UpdateSiteNotificationInput,
  ): Promise<SelectSiteNotification | null> {
    logger.debug(
      { organizationId, dataKeys: Object.keys(data) },
      "OrganizationSiteNotificationModel.update: updating notification",
    );

    const values: {
      content?: string;
      expiresAt?: Date | null;
      updatedAt: Date;
    } = {
      updatedAt: new Date(),
    };

    if (data.content !== undefined) {
      values.content = data.content.trim();
    }
    if (data.expiresAt !== undefined) {
      values.expiresAt = data.expiresAt ? new Date(data.expiresAt) : null;
    }

    const [notification] = await db
      .update(schema.organizationSiteNotificationsTable)
      .set(values)
      .where(
        eq(
          schema.organizationSiteNotificationsTable.organizationId,
          organizationId,
        ),
      )
      .returning();

    return notification ?? null;
  }

  static async deleteByOrganizationId(
    organizationId: string,
  ): Promise<boolean> {
    logger.debug(
      { organizationId },
      "OrganizationSiteNotificationModel.deleteByOrganizationId: deleting notification",
    );

    const [notification] = await db
      .delete(schema.organizationSiteNotificationsTable)
      .where(
        eq(
          schema.organizationSiteNotificationsTable.organizationId,
          organizationId,
        ),
      )
      .returning({
        organizationId:
          schema.organizationSiteNotificationsTable.organizationId,
      });

    return !!notification;
  }
}

export default OrganizationSiteNotificationModel;
