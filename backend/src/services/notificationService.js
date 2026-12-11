import Notification from "../models/Notification.js";

/**
 * Persists an in-app notification and prepares Email/SMS dispatch when configured.
 */
export const dispatchNotification = async ({
  userId,
  title,
  message,
  type,
  channels = ["in_app"],
  metadata = {},
}) => {
  if (!userId || !title || !message || !type) {
    return null;
  }

  try {
    const notification = await Notification.create({
      userId,
      title,
      message,
      type,
      channels,
      metadata,
    });
    return notification;
  } catch (error) {
    console.error(`[SwiftMed Notify] Failed to persist notification: ${error.message}`);
    return null;
  }
};
