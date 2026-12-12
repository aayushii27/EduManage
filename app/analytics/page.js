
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

import LogoutButton from "@/components/LogoutButton";
import { RefreshCw } from "lucide-react";

export default function AnalyticsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadStats() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/dashboard/stats");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load analytics.");
      }

      setStats(data);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStats();
  }, []);

  const money = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const counts = stats?.counts || {};
  const attendance = stats?.attendance || {};
  const fees = stats?.fees || {};
  const feeStatuses = fees.byStatus || {};

  const countCards = [
    ["Total Students", counts.totalStudents, "🎓"],
    ["Total Teachers", counts.totalTeachers, "👨‍🏫"],
    ["Registered Users", counts.totalUsers, "👥"],
    ["Total Examinations", counts.totalExams, "📝"],
    ["Attendance Records", counts.totalAttendance, "📅"],
  ];

  const attendanceItems = [
    ["Present", attendance.Present || 0],
    ["Absent", attendance.Absent || 0],
    ["Late", attendance.Late || 0],
  ];

  const feeItems = [
    ["Paid", feeStatuses.Paid || 0],
    ["Pending", feeStatuses.Pending || 0],
    ["Partial", feeStatuses.Partial || 0],
  ];

  return (
    <main className="min-h-screen bg-[#f7f3ed] p-4 text-[#3e3027] sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-7xl">

        <header className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e5d8ca] bg-white p-5 shadow-sm sm:p-6">
          <div>
            <Link href="/" className="back-link">
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

            <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
              Admin Analytics
            </h1>

            <p className="mt-2 text-sm text-[#806d5e]">
              Overview of your EduManage system.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
            type="button"
            style={styles.secondaryButton}
            onClick={loadStats}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
            <LogoutButton />
          </div>
        </header>

        {loading ? (
          <div className="rounded-xl border border-[#e5d8ca] bg-white p-10 text-center text-[#806d5e]">
            Loading dashboard statistics...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
            {error}
          </div>
        ) : stats ? (
          <>
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {countCards.map(([label, value, icon]) => (
                <div
                  key={label}
                  className="flex min-h-[130px] items-center justify-between rounded-2xl border border-[#e5d8ca] bg-white p-5 shadow-sm sm:p-6"
                >
                  <div>
                    <p className="text-sm text-[#806d5e]">{label}</p>
                    <p className="mt-3 text-3xl font-bold text-[#4b3022]">
                      {value ?? 0}
                    </p>
                  </div>
                  <span className="text-3xl">{icon}</span>
                </div>
              ))}
            </section>

            <section className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-2">

              <div className="rounded-2xl border border-[#e5d8ca] bg-white p-5 shadow-sm sm:p-6">
                <h2 className="text-xl font-bold">Attendance Overview</h2>

                <p className="mt-4 text-3xl font-bold text-[#805638]">
                  {stats.attendancePercentage ?? 0}%
                </p>

                <p className="mb-6 mt-1 text-sm text-[#806d5e]">
                  Present records as a percentage of all attendance records.
                </p>

                <div className="space-y-5">
                  {attendanceItems.map(([label, value]) => {
                    const total = counts.totalAttendance || 0;
                    const percentage = total
                      ? Math.min((value / total) * 100, 100)
                      : 0;

                    return (
                      <div key={label}>
                        <div className="mb-2 flex justify-between text-sm">
                          <span>{label}</span>
                          <span className="font-semibold">{value}</span>
                        </div>

                        <div className="h-3 overflow-hidden rounded-full bg-[#eee3d8]">
                          <div
                            className="h-full rounded-full bg-[#8b6847]"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-[#e5d8ca] bg-white p-5 shadow-sm sm:p-6">
                <h2 className="text-xl font-bold">Fee Collection Overview</h2>

                <p className="mt-5 text-sm text-[#806d5e]">
                  Total recorded fee amount
                </p>

                <p className="mt-1 text-3xl font-bold text-[#805638]">
                  {money(fees.totalAmount)}
                </p>

                <p className="mb-6 mt-2 text-sm text-[#806d5e]">
                  {fees.totalRecords || 0} fee records
                </p>

                <div className="space-y-3">
                  {feeItems.map(([label, amount]) => (
                    <div
                      key={label}
                      className="flex items-center justify-between gap-3 rounded-xl bg-[#f8f5f0] p-4"
                    >
                      <span className="font-medium">{label}</span>
                      <span className="font-bold text-[#65452f]">
                        {money(amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="mt-7 rounded-2xl border border-[#e5d8ca] bg-white p-5 shadow-sm sm:p-6">
              <h2 className="mb-4 text-lg font-bold">Quick Actions</h2>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/students"
                  className="rounded-lg bg-[#765039] px-5 py-3 text-sm font-semibold text-white hover:bg-[#5d3d2c]"
                >
                  Manage Students
                </Link>

                <Link
                  href="/teachers"
                  className="rounded-lg border border-[#765039] px-5 py-3 text-sm font-semibold text-[#765039] hover:bg-[#f7f3ed]"
                >
                  Manage Teachers
                </Link>

                <Link
                  href="/fees"
                  className="rounded-lg border border-[#765039] px-5 py-3 text-sm font-semibold text-[#765039] hover:bg-[#f7f3ed]"
                >
                  Manage Fees
                </Link>
              </div>
            </section>
          </>
        ) : null}
      </div>
    </main>
  );
}
