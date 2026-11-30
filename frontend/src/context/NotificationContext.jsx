import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext.jsx";

const NotificationContext = createContext(null);
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api";

export function NotificationProvider({ children }) {
  const { user, initializing } = useAuth();
  const [notificationState, setNotificationState] = useState({
    userId: null,
    items: [],
  });
  const [connectedUserId, setConnectedUserId] = useState(null);
  const userId = user?._id || null;
  const connected = connectedUserId === userId && Boolean(userId);

  useEffect(() => {
    if (initializing || !userId) return undefined;

    const socketOrigin = new URL(API_BASE_URL, window.location.origin).origin;
    const socket = io(socketOrigin, { withCredentials: true });

    socket.on("connect", () => setConnectedUserId(userId));
    socket.on("disconnect", () => setConnectedUserId(null));
    socket.on("connect_error", () => setConnectedUserId(null));
    socket.on("notification", (notification) => {
      setNotificationState((current) => {
        const items = current.userId === userId ? current.items : [];
        return {
          userId,
          items: [
            { ...notification, id: `${Date.now()}-${Math.random()}`, read: false },
            ...items,
          ].slice(0, 20),
        };
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [initializing, userId]);

  const markAllRead = useCallback(() => {
    setNotificationState((current) => {
      if (current.userId !== userId) return current;
      return {
        ...current,
        items: current.items.map((notification) => ({
          ...notification,
          read: true,
        })),
      };
    });
  }, [userId]);

  const value = useMemo(() => {
    const notifications =
      notificationState.userId === userId ? notificationState.items : [];
    return {
      notifications,
      connected,
      unreadCount: notifications.filter((notification) => !notification.read).length,
      markAllRead,
    };
  }, [notificationState, userId, connected, markAllRead]);

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotifications must be used inside <NotificationProvider>");
  }
  return context;
}
