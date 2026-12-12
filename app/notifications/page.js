
"use client";
import {
  ArrowLeft,
  Plus,
  Search,
  Pencil,
  Trash2,
  Users,
  X,
  GraduationCap,
  
} from "lucide-react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { styles } from "../fees/page";

import { RefreshCw } from "lucide-react";
import LogoutButton from "@/components/LogoutButton";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [role, setRole] = useState("");

  const [form, setForm] = useState({
    title: "",
    message: "",
    type: "GENERAL",
    audience: "ALL",
  });

  async function loadNotifications() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/notifications");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load notifications.");
      }

      setNotifications(
        Array.isArray(data.notifications) ? data.notifications : []
      );
      setRole(data.role || "");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotifications();
  }, []);

  async function createNotification(event) {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create notification.");
      }

      setMessage("Notification published successfully!");

      setForm({
        title: "",
        message: "",
        type: "GENERAL",
        audience: "ALL",
      });

      await loadNotifications();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteNotification(id) {
    if (!window.confirm("Are you sure you want to delete this notification?")) {
      return;
    }

    try {
      setDeletingId(id);
      setError("");
      setMessage("");

      const response = await fetch("/api/notifications", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed.");
      }

      setMessage("Notification deleted successfully!");
      await loadNotifications();
    } catch (err) {
      setError(err.message || "Delete failed.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f3ed] p-4 text-[#3e3027] sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-6xl">

        <header className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e5d8ca] bg-white p-5 shadow-sm sm:p-6">
          <div>
            <Link href="/" className="back-link">
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

            <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
              Notifications
            </h1>

            <p className="mt-2 text-sm text-[#806d5e]">
              Manage announcements and important alerts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
                        type="button"
                        style={styles.secondaryButton}
                        onClick={loadNotifications}
                      >
                        <RefreshCw size={16} />
                        Refresh
                      </button>
            <LogoutButton />
          </div>
        </header>

        {message && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {role === "ADMIN" && (
          <section className="mb-7 rounded-2xl border border-[#e5d8ca] bg-white p-5 shadow-sm sm:p-6">
            <h2 className="mb-2 text-xl font-bold">
              Create Announcement
            </h2>

            <p className="mb-6 text-sm text-[#806d5e]">
              Publish important updates for students and teachers.
            </p>

            <form onSubmit={createNotification} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Notification Title
                </label>

                <input
                  required
                  maxLength={120}
                  placeholder="Enter notification title"
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#d9cabb] p-3 outline-none focus:border-[#8b6347]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Message
                </label>

                <textarea
                  required
                  maxLength={2000}
                  rows={4}
                  placeholder="Write notification message..."
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                  className="w-full resize-y rounded-lg border border-[#d9cabb] p-3 outline-none focus:border-[#8b6347]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Notification Type
                  </label>

                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm({ ...form, type: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#d9cabb] bg-white p-3 outline-none focus:border-[#8b6347]"
                  >
                    <option value="GENERAL">General</option>
                    <option value="EXAM">Examination</option>
                    <option value="FEE">Fee Reminder</option>
                    <option value="ATTENDANCE">Attendance</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Audience
                  </label>

                  <select
                    value={form.audience}
                    onChange={(e) =>
                      setForm({ ...form, audience: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#d9cabb] bg-white p-3 outline-none focus:border-[#8b6347]"
                  >
                    <option value="ALL">Everyone</option>
                    <option value="STUDENT">Students</option>
                    <option value="TEACHER">Teachers</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#765039] px-6 py-3 text-sm font-semibold text-white hover:bg-[#5d3d2c] disabled:opacity-50"
              >
                {saving ? "Publishing..." : "Publish Notification"}
              </button>
            </form>
          </section>
        )}

        <section className="rounded-2xl border border-[#e5d8ca] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#eee5dc] pb-4">
            <div>
              <h2 className="text-xl font-bold">Notification History</h2>
              <p className="mt-1 text-sm text-[#806d5e]">
                {notifications.length} notification(s)
              </p>
            </div>
          </div>

          {loading ? (
            <p className="py-10 text-center text-[#806d5e]">
              Loading notifications...
            </p>
          ) : notifications.length === 0 ? (
            <p className="py-10 text-center text-[#806d5e]">
              No notifications published yet.
            </p>
          ) : (
            <div className="space-y-4">
              {notifications.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-[#e5d8ca] bg-[#fcfaf7] p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h3 className="break-words text-lg font-bold">
                      {item.title}
                    </h3>

                    <span className="rounded-full bg-[#f0e8df] px-3 py-1 text-xs font-bold text-[#65442f]">
                      {item.type}
                    </span>
                  </div>

                  <p className="my-4 whitespace-pre-wrap break-words text-sm leading-6 text-[#554337]">
                    {item.message}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eee5dc] pt-3">
                    <div className="text-xs leading-6 text-[#806d5e]">
                      <p>Audience: {item.audience}</p>
                      <p>
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleString()
                          : ""}
                      </p>
                    </div>

                    {role === "ADMIN" && (
                      <button
                        onClick={() => deleteNotification(item.id)}
                        disabled={deletingId === item.id}
                        className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                      >
                        {deletingId === item.id ? "Deleting..." : "Delete"}
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
