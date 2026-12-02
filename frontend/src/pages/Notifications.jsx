import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [markingAll, setMarkingAll] = useState(false);

  const fetchNotifications = async () => {
    const token = localStorage.getItem("token");
    if (!token) { setError("Please login to view your notifications."); setLoading(false); return; }
    try {
      setLoading(true); setError("");
      const response = await fetch(`${API_URL}/notifications`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Unable to load notifications.");
      setNotifications(data.notifications || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNotifications(); }, []);

  const markAsRead = async (notificationId) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      setUpdatingId(notificationId); setError("");
      const response = await fetch(`${API_URL}/notifications/${notificationId}/read`, { method: "PATCH", headers: { Authorization: `Bearer ${token}` } });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Unable to mark notification as read.");
      setNotifications((previous) => previous.map((notification) => notification.id === notificationId ? { ...notification, is_read: 1 } : notification));
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setUpdatingId(null);
    }
  };

  const markAllAsRead = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      setMarkingAll(true);
      const response = await fetch(`${API_URL}/notifications/read-all`, { method: "PATCH", headers: { Authorization: `Bearer ${token}` } });
      if (response.ok) setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
    } catch (err) { console.error(err); } finally { setMarkingAll(false); }
  };

  const unreadCount = notifications.filter((n) => !Boolean(n.is_read)).length;
  const readCount = notifications.length - unreadCount;

  const filteredNotifications = useMemo(() => {
    if (filter === "unread") return notifications.filter((n) => !Boolean(n.is_read));
    if (filter === "read") return notifications.filter((n) => Boolean(n.is_read));
    return notifications;
  }, [notifications, filter]);

  const formatDate = (date) => {
    if (!date) return "Date unavailable";
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) return "Date unavailable";
    return parsedDate.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  };

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        
        <section className="relative overflow-hidden rounded-[2rem] bg-[#10213e] p-6 text-white shadow-xl sm:p-8">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-amber-400/10 blur-2xl" />
          <div className="absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-blue-400/10 blur-2xl" />
          <div className="relative flex flex-wrap items-center justify-between gap-5">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-amber-300">
                <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" /> Your Updates
              </span>
              <h1 className="mt-4 text-3xl font-bold sm:text-4xl">My Notifications</h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">Stay informed about your legal appointments and important account updates.</p>
            </div>
            <div className="hidden h-24 w-24 items-center justify-center rounded-3xl border border-white/10 bg-white/5 text-5xl text-amber-300 sm:flex">🔔</div>
          </div>
        </section>

        <section className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"><p className="text-sm font-medium text-slate-500">Total Notifications</p><h2 className="mt-2 text-3xl font-bold text-[#10213e]">{notifications.length}</h2></div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5 shadow-sm transition hover:shadow-md"><p className="text-sm font-medium text-amber-700">Unread Notifications</p><h2 className="mt-2 text-3xl font-bold text-amber-700">{unreadCount}</h2></div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 shadow-sm transition hover:shadow-md"><p className="text-sm font-medium text-emerald-700">Read Notifications</p><h2 className="mt-2 text-3xl font-bold text-emerald-700">{readCount}</h2></div>
        </section>

        <section className="mt-9">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-amber-600">Notification Center</p>
              <h2 className="mt-2 text-2xl font-bold text-[#10213e]">Your Updates</h2>
            </div>
            <div className="flex items-center gap-3">
              {unreadCount > 0 && (
                <button onClick={markAllAsRead} disabled={markingAll} className="rounded-xl bg-[#10213e] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1a3157] disabled:opacity-50 shadow-sm">{markingAll ? "Marking..." : "✓ Mark all read"}</button>
              )}
              <button onClick={fetchNotifications} disabled={loading} className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-amber-400 hover:text-amber-700 disabled:opacity-50">↻ Refresh</button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2 border-b border-slate-200 pb-4">
            {[{ value: "all", label: "All", count: notifications.length }, { value: "unread", label: "Unread", count: unreadCount }, { value: "read", label: "Read", count: readCount }].map((item) => (
              <button key={item.value} onClick={() => setFilter(item.value)} className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${filter === item.value ? "bg-[#10213e] text-white shadow-sm" : "bg-white text-slate-600 hover:bg-slate-100"}`}>
                {item.label}<span className={`ml-2 ${filter === item.value ? "text-slate-300" : "text-slate-400"}`}>{item.count}</span>
              </button>
            ))}
          </div>
        </section>

        {error && <div className="mt-5 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"><p>{error}</p><button onClick={() => setError("")} className="font-bold">✕</button></div>}

        {loading ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm"><div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-amber-500" /><p className="mt-4 font-semibold text-slate-700">Loading notifications...</p></div>
        ) : filteredNotifications.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-50 text-4xl">🔔</div>
            <h2 className="mt-5 text-xl font-bold text-[#10213e]">{notifications.length === 0 ? "No Notifications Yet" : filter === "unread" ? "No Unread Notifications" : "No Read Notifications"}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{notifications.length === 0 ? "When you receive appointment updates or important messages, they will appear here." : "There are no notifications in this category right now."}</p>
            {notifications.length > 0 && filter !== "all" && <button onClick={() => setFilter("all")} className="mt-5 rounded-xl bg-[#10213e] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#1a3157]">View All Notifications</button>}
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {filteredNotifications.map((notification) => {
              const isRead = Boolean(notification.is_read);
              return (
                <article key={notification.id} className={`rounded-2xl border p-5 shadow-sm transition hover:shadow-md sm:p-6 ${isRead ? "border-slate-200 bg-white" : "border-amber-300 bg-amber-50/40"}`}>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl ${isRead ? "bg-slate-100 text-slate-600" : "bg-amber-100 text-amber-700"}`}>🔔</div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-[#10213e] sm:text-lg">{notification.title}</h3>
                        {!isRead && <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-widest text-amber-800">New</span>}
                        {isRead && <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-widest text-emerald-700">✓ Read</span>}
                      </div>
                      <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">{notification.message}</p>
                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
                        <span>◷ {formatDate(notification.created_at)}</span>
                        {notification.related_appointment_id && <span className="rounded-lg bg-blue-50 px-3 py-1.5 font-semibold text-blue-800">Appointment ID: {notification.related_appointment_id}</span>}
                      </div>
                    </div>
                    {!isRead && <button onClick={() => markAsRead(notification.id)} disabled={updatingId === notification.id} className="w-full shrink-0 rounded-xl bg-[#10213e] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#1a3157] disabled:opacity-50 sm:w-auto">{updatingId === notification.id ? "Updating..." : "Mark as Read"}</button>}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <footer className="mt-12 border-t border-slate-200 py-6 text-center"><p className="text-sm font-medium text-slate-500">© {new Date().getFullYear()} Legal Connect. All Rights Reserved.</p></footer>
      </main>
    </div>
  );
}

export default Notifications;