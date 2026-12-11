import { useCallback, useEffect, useState } from "react";
import PatientLayout from "../layouts/PatientLayout";
import {
  getMyNotificationsApi,
  markAllNotificationsReadApi,
  markNotificationReadApi,
} from "../services/api";

export default function PatientNotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getMyNotificationsApi();
      setNotifications(res.data?.notifications || []);
      setUnreadCount(res.data?.unreadCount || 0);
    } catch {
      // Handled gracefully
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleMarkRead = async (id) => {
    await markNotificationReadApi(id);
    await loadNotifications();
  };

  const handleMarkAll = async () => {
    await markAllNotificationsReadApi();
    await loadNotifications();
  };

  return (
    <PatientLayout title="Notifications">
      <div className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-title-lg">
              Notifications ({unreadCount} unread)
            </h2>
          </div>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAll}
              className="px-4 py-2 rounded-md border border-outline-variant text-primary font-label text-label-md hover:bg-primary-container"
            >
              Mark All Read
            </button>
          )}
        </div>

        {loading ? (
          <p className="text-body-md text-on-surface-variant">
            Loading notifications...
          </p>
        ) : notifications.length === 0 ? (
          <p className="text-body-md text-on-surface-variant">
            You have no notifications yet.
          </p>
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => (
              <div
                key={n._id}
                className={`p-4 rounded-lg border flex flex-wrap items-center justify-between gap-3 ${
                  n.isRead
                    ? "bg-surface-container-low border-outline-variant"
                    : "bg-primary-container/40 border-primary/30"
                }`}
              >
                <div>
                  <p className="font-label text-label-lg text-on-surface">
                    {n.title}
                  </p>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {n.message}
                  </p>
                  <p className="font-mono text-label-sm text-outline mt-1">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
                {!n.isRead && (
                  <button
                    type="button"
                    onClick={() => handleMarkRead(n._id)}
                    className="px-3 py-1.5 rounded-md bg-primary text-on-primary font-label text-label-sm"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </PatientLayout>
  );
}
