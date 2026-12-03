import React, { useEffect, useState } from "react";
import {
  Bell,
  CheckCircle,
  PackageCheck,
  HeartHandshake,
  ShieldCheck,
  Clock3,
  Check,
  XCircle,
  RefreshCw,
} from "lucide-react";

import DonorLayout from "../../components/DonorLayout";
import { API_BASE_URL } from "../../config/api";

interface BackendNotification {
  id: number;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
  donationId?: number;
}

type NotificationType =
  | "accepted"
  | "verified"
  | "rejected"
  | "collected"
  | "distributed";

interface Notification {
  id: number;
  title: string;
  message: string;
  time: string;
  type: NotificationType;
  read: boolean;
  donationId?: number;
}

// =====================================================
// GET LOGGED-IN USER TOKEN
// =====================================================

const getToken = (): string | null => {
  return localStorage.getItem("token");
};

// =====================================================
// CONVERT BACKEND TYPE TO UI TYPE
// =====================================================

const getNotificationType = (
  backendType: string
): NotificationType => {
  switch (backendType) {
    case "DONATION_APPROVED":
      return "verified";

    case "DONATION_REJECTED":
      return "rejected";

    case "NGO_ACCEPTED":
      return "accepted";

    case "DONATION_COLLECTED":
      return "collected";

    case "DONATION_DISTRIBUTED":
      return "distributed";

    default:
      return "verified";
  }
};

// =====================================================
// FORMAT DATE/TIME
// =====================================================

const formatTime = (dateString: string): string => {
  if (!dateString) {
    return "";
  }

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return dateString;
  }

  const now = new Date();

  const diffMilliseconds =
    now.getTime() - date.getTime();

  const diffMinutes =
    Math.floor(diffMilliseconds / (1000 * 60));

  const diffHours =
    Math.floor(diffMilliseconds / (1000 * 60 * 60));

  const diffDays =
    Math.floor(diffMilliseconds / (1000 * 60 * 60 * 24));

  if (diffMinutes < 1) {
    return "Just now";
  }

  if (diffMinutes < 60) {
    return `${diffMinutes} ${
      diffMinutes === 1 ? "minute" : "minutes"
    } ago`;
  }

  if (diffHours < 24) {
    return `${diffHours} ${
      diffHours === 1 ? "hour" : "hours"
    } ago`;
  }

  if (diffDays === 1) {
    return "Yesterday";
  }

  if (diffDays < 7) {
    return `${diffDays} days ago`;
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

// =====================================================
// NOTIFICATIONS COMPONENT
// =====================================================

const Notifications: React.FC = () => {

  const [notifications, setNotifications] =
    useState<Notification[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [markingAll, setMarkingAll] =
    useState(false);

  // ===================================================
  // FETCH NOTIFICATIONS
  // ===================================================

  const fetchNotifications = async () => {

    try {

      setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        setError(
          "You are not logged in. Please login again."
        );

        setLoading(false);
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/api/notifications`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {

        if (response.status === 401) {
          throw new Error(
            "Your session has expired. Please login again."
          );
        }

        if (response.status === 403) {
          throw new Error(
            "You are not allowed to access notifications."
          );
        }

        throw new Error(
          "Failed to load notifications."
        );
      }

      const data: BackendNotification[] =
        await response.json();

      const formattedNotifications: Notification[] =
        data.map((notification) => ({
          id: notification.id,
          title: notification.title,
          message: notification.message,
          time: formatTime(
            notification.createdAt
          ),
          type: getNotificationType(
            notification.type
          ),
          read: notification.read,
          donationId:
            notification.donationId,
        }));

      setNotifications(
        formattedNotifications
      );

    } catch (err) {

      console.error(
        "Notification fetch error:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading notifications."
      );

    } finally {

      setLoading(false);
    }
  };

  // ===================================================
  // LOAD WHEN PAGE OPENS
  // ===================================================

  useEffect(() => {
    fetchNotifications();
  }, []);

  // ===================================================
  // UNREAD COUNT
  // ===================================================

  const unreadCount =
    notifications.filter(
      (notification) =>
        !notification.read
    ).length;

  // ===================================================
  // MARK ALL AS READ
  // ===================================================

  const markAllAsRead = async () => {

    try {

      setMarkingAll(true);

      const token = getToken();

      if (!token) {
        setError(
          "You are not logged in."
        );

        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/api/notifications/read-all`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          "Failed to mark notifications as read."
        );
      }

      setNotifications(
        (current) =>
          current.map(
            (notification) => ({
              ...notification,
              read: true,
            })
          )
      );

    } catch (err) {

      console.error(
        "Mark all as read error:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to mark notifications as read."
      );

    } finally {

      setMarkingAll(false);
    }
  };

  // ===================================================
  // MARK ONE AS READ
  // ===================================================

  const markAsRead = async (
    id: number
  ) => {

    const notification =
      notifications.find(
        (item) => item.id === id
      );

    if (!notification || notification.read) {
      return;
    }

    try {

      const token = getToken();

      if (!token) {
        setError(
          "You are not logged in."
        );

        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/api/notifications/${id}/read`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          "Failed to mark notification as read."
        );
      }

      setNotifications(
        (current) =>
          current.map(
            (item) =>
              item.id === id
                ? {
                    ...item,
                    read: true,
                  }
                : item
          )
      );

    } catch (err) {

      console.error(
        "Mark notification as read error:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to update notification."
      );
    }
  };

  // ===================================================
  // GET ICON
  // ===================================================

  const getIcon = (
    type: NotificationType
  ) => {

    switch (type) {

      case "accepted":
        return (
          <HeartHandshake size={22} />
        );

      case "verified":
        return (
          <ShieldCheck size={22} />
        );

      case "rejected":
        return (
          <XCircle size={22} />
        );

      case "collected":
        return (
          <PackageCheck size={22} />
        );

      case "distributed":
        return (
          <CheckCircle size={22} />
        );

      default:
        return (
          <Bell size={22} />
        );
    }
  };

  return (
    <DonorLayout>

      <div className="notifications-page">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="notifications-header">

          <div>

            <div className="title-row">

              <div className="bell-title">
                <Bell size={28} />
              </div>

              <div>

                <h1>
                  Notifications
                </h1>

                <p>
                  Stay updated about your medicine
                  donations and their impact.
                </p>

              </div>

            </div>

          </div>

          {unreadCount > 0 && (

            <button
              className="mark-all-btn"
              onClick={markAllAsRead}
              disabled={markingAll}
            >

              {markingAll ? (
                <RefreshCw
                  size={17}
                  className="spinning"
                />
              ) : (
                <Check size={17} />
              )}

              {markingAll
                ? "Updating..."
                : "Mark all as read"}

            </button>

          )}

        </div>

        {/* =================================================
            ERROR MESSAGE
        ================================================= */}

        {error && (

          <div className="error-message">

            <XCircle size={18} />

            <span>
              {error}
            </span>

            <button
              onClick={fetchNotifications}
            >
              Try Again
            </button>

          </div>

        )}

        {/* =================================================
            SUMMARY
        ================================================= */}

        <div className="notification-summary">

          <div className="summary-icon">
            <Bell size={20} />
          </div>

          <div>

            <strong>
              {unreadCount}{" "}
              {unreadCount === 1
                ? "unread notification"
                : "unread notifications"}
            </strong>

            <span>
              You will receive updates as your
              donations move through the
              redistribution process.
            </span>

          </div>

        </div>

        {/* =================================================
            LOADING
        ================================================= */}

        {loading && (

          <div className="empty-state">

            <RefreshCw
              size={28}
              className="spinning"
            />

            <h3>
              Loading notifications...
            </h3>

            <p>
              Please wait while we get your
              latest updates.
            </p>

          </div>

        )}

        {/* =================================================
            NO NOTIFICATIONS
        ================================================= */}

        {!loading &&
          !error &&
          notifications.length === 0 && (

            <div className="empty-state">

              <div className="empty-icon">
                <Bell size={28} />
              </div>

              <h3>
                No notifications yet
              </h3>

              <p>
                You'll receive notifications when
                there are updates about your
                medicine donations.
              </p>

            </div>

          )}

        {/* =================================================
            NOTIFICATION LIST
        ================================================= */}

        {!loading &&
          notifications.length > 0 && (

            <div className="notification-list">

              {notifications.map(
                (notification) => (

                  <div
                    key={notification.id}
                    className={`notification-card ${
                      !notification.read
                        ? "unread"
                        : ""
                    }`}
                    onClick={() =>
                      markAsRead(
                        notification.id
                      )
                    }
                  >

                    <div
                      className={`notification-icon ${notification.type}`}
                    >
                      {getIcon(
                        notification.type
                      )}
                    </div>

                    <div className="notification-content">

                      <div className="notification-top">

                        <h3>
                          {notification.title}
                        </h3>

                        {!notification.read && (

                          <span className="unread-badge">
                            New
                          </span>

                        )}

                      </div>

                      <p>
                        {notification.message}
                      </p>

                      <div className="notification-time">

                        <Clock3 size={15} />

                        <span>
                          {notification.time}
                        </span>

                      </div>

                    </div>

                    {!notification.read && (
                      <div className="unread-dot" />
                    )}

                  </div>

                )
              )}

            </div>

          )}

        {/* =================================================
            FOOTER
        ================================================= */}

        {!loading &&
          notifications.length > 0 && (

            <div className="notification-footer">

              <CheckCircle size={20} />

              <span>
                You're all caught up with your
                latest donation updates.
              </span>

            </div>

          )}

      </div>

      <style>{`

        .notifications-page {
          max-width: 1100px;
          margin: 0 auto;
          padding: 30px 24px 50px;
          color: #3f2931;
        }

        .notifications-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 25px;
        }

        .title-row {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .bell-title {
          width: 52px;
          height: 52px;
          border-radius: 15px;
          background: #f8e9ee;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .notifications-header h1 {
          margin: 0;
          font-size: 30px;
          font-weight: 700;
          color: #3f2931;
        }

        .notifications-header p {
          margin: 5px 0 0;
          color: #806c73;
          font-size: 14px;
        }

        .mark-all-btn {
          border: 1px solid #e5cfd6;
          background: white;
          color: #a92d52;
          padding: 11px 16px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .mark-all-btn:hover {
          background: #a92d52;
          color: white;
          border-color: #a92d52;
        }

        .mark-all-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .notification-summary {
          display: flex;
          align-items: center;
          gap: 14px;
          background: #fff7f9;
          border: 1px solid #f0dce2;
          border-radius: 14px;
          padding: 17px 20px;
          margin-bottom: 22px;
        }

        .summary-icon {
          width: 40px;
          height: 40px;
          border-radius: 11px;
          background: #f3dce4;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .notification-summary strong {
          display: block;
          font-size: 14px;
          margin-bottom: 3px;
          color: #4a2b35;
        }

        .notification-summary span {
          display: block;
          color: #806c73;
          font-size: 13px;
          line-height: 1.5;
        }

        .notification-list {
          display: flex;
          flex-direction: column;
          gap: 13px;
        }

        .notification-card {
          position: relative;
          display: flex;
          align-items: flex-start;
          gap: 16px;
          background: white;
          border: 1px solid #eadfe2;
          border-radius: 15px;
          padding: 19px;
          cursor: pointer;
          transition:
            transform 0.2s ease,
            box-shadow 0.2s ease,
            border-color 0.2s ease;
        }

        .notification-card:hover {
          transform: translateY(-2px);
          box-shadow:
            0 8px 22px
            rgba(80, 40, 55, 0.08);
        }

        .notification-card.unread {
          background: #fff8fa;
          border-color: #e8c7d2;
        }

        .notification-icon {
          width: 46px;
          height: 46px;
          border-radius: 13px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .notification-icon.accepted {
          background: #f8e4eb;
          color: #a92d52;
        }

        .notification-icon.verified {
          background: #e6f4ed;
          color: #27805b;
        }

        .notification-icon.rejected {
          background: #fde9e9;
          color: #c44545;
        }

        .notification-icon.collected {
          background: #fff0dc;
          color: #bd751c;
        }

        .notification-icon.distributed {
          background: #e7eefb;
          color: #4c6fae;
        }

        .notification-content {
          flex: 1;
          min-width: 0;
        }

        .notification-top {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 5px;
        }

        .notification-top h3 {
          margin: 0;
          color: #3f2931;
          font-size: 16px;
          font-weight: 700;
        }

        .unread-badge {
          background: #a92d52;
          color: white;
          font-size: 10px;
          font-weight: 700;
          padding: 3px 8px;
          border-radius: 20px;
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }

        .notification-content p {
          margin: 0 0 10px;
          color: #6f5c63;
          font-size: 13px;
          line-height: 1.6;
        }

        .notification-time {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #9a858c;
          font-size: 12px;
        }

        .unread-dot {
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: #a92d52;
          position: absolute;
          top: 20px;
          right: 20px;
        }

        .notification-footer {
          margin-top: 24px;
          padding: 17px;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 8px;
          color: #7d6a71;
          font-size: 13px;
          background: #faf6f7;
          border-radius: 12px;
        }

        .notification-footer svg {
          color: #a92d52;
        }

        .error-message {
          display: flex;
          align-items: center;
          gap: 10px;
          background: #fff1f1;
          border: 1px solid #f0caca;
          color: #a43c3c;
          border-radius: 12px;
          padding: 13px 16px;
          margin-bottom: 20px;
          font-size: 13px;
        }

        .error-message button {
          margin-left: auto;
          border: none;
          background: transparent;
          color: #a92d52;
          font-weight: 700;
          cursor: pointer;
        }

        .empty-state {
          min-height: 260px;
          border: 1px solid #eadfe2;
          border-radius: 15px;
          background: white;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          padding: 30px;
        }

        .empty-icon {
          width: 55px;
          height: 55px;
          border-radius: 15px;
          background: #f8e9ee;
          color: #a92d52;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 14px;
        }

        .empty-state h3 {
          margin: 0 0 7px;
          color: #3f2931;
          font-size: 17px;
        }

        .empty-state p {
          margin: 0;
          max-width: 420px;
          color: #806c73;
          font-size: 13px;
          line-height: 1.6;
        }

        .spinning {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }

          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 700px) {

          .notifications-page {
            padding: 22px 16px 40px;
          }

          .notifications-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .notifications-header h1 {
            font-size: 25px;
          }

          .notifications-header p {
            max-width: 280px;
          }

          .mark-all-btn {
            width: 100%;
            justify-content: center;
          }

          .notification-card {
            padding: 15px;
          }

          .notification-icon {
            width: 42px;
            height: 42px;
          }

          .notification-content p {
            font-size: 12.5px;
          }

          .unread-dot {
            top: 15px;
            right: 15px;
          }

        }

        @media (max-width: 450px) {

          .title-row {
            align-items: flex-start;
          }

          .bell-title {
            width: 45px;
            height: 45px;
          }

          .notification-summary {
            align-items: flex-start;
          }

          .notification-card {
            gap: 11px;
          }

          .notification-top {
            padding-right: 15px;
          }

          .error-message {
            align-items: flex-start;
          }

          .error-message button {
            flex-shrink: 0;
          }

        }

      `}</style>

    </DonorLayout>
  );
};

export default Notifications;