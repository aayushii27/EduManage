"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";

export default function MyAttendancePage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadAttendance() {
      try {
        const response = await fetch("/api/student/me");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load attendance.");
        }

        const student = data.student || data;
        setRecords(student.attendance || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadAttendance();
  }, []);

  const present = records.filter(
    (item) => item.status?.toLowerCase() === "present"
  ).length;

  const absent = records.filter(
    (item) => item.status?.toLowerCase() === "absent"
  ).length;

  const percentage = records.length
    ? Math.round((present / records.length) * 100)
    : 0;

  return (
    <main className="min-h-screen bg-[#f8f5f0] p-4 md:p-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/dashboard" className="text-sm text-[#8b6847]">
              ← Back to Dashboard
            </Link>
            <h1 className="mt-2 text-3xl font-bold text-[#4b3022]">
              My Attendance
            </h1>
            <p className="mt-1 text-[#806b5b]">
              View your personal attendance records.
            </p>
          </div>
          <LogoutButton />
        </header>

        {loading ? (
          <p className="text-[#6b5140]">Loading attendance...</p>
        ) : error ? (
          <p className="rounded-xl bg-red-100 p-4 text-red-700">{error}</p>
        ) : (
          <>
            <section className="mb-6 grid gap-4 sm:grid-cols-3">
              {[
                ["Total Records", records.length],
                ["Present", present],
                ["Attendance", `${percentage}%`]
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-[#e7d9c9] bg-white p-5 shadow-sm"
                >
                  <p className="text-sm text-[#806b5b]">{label}</p>
                  <p className="mt-2 text-3xl font-bold text-[#65452f]">
                    {value}
                  </p>
                </div>
              ))}
            </section>

            <section className="overflow-hidden rounded-2xl border border-[#e7d9c9] bg-white shadow-sm">
              <h2 className="border-b border-[#eee3d8] p-5 text-lg font-semibold text-[#4b3022]">
                Attendance History
              </h2>

              {records.length === 0 ? (
                <p className="p-6 text-[#806b5b]">
                  No attendance records are available yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#f4ede5] text-[#65452f]">
                      <tr>
                        <th className="p-4">Date</th>
                        <th className="p-4">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {records.map((item) => (
                        <tr key={item.id} className="border-t border-[#eee3d8]">
                          <td className="p-4 text-[#4b3022]">
                            {new Date(item.date).toLocaleDateString("en-IN")}
                          </td>
                          <td className="p-4">
                            <span className="rounded-full bg-[#f4ede5] px-3 py-1 text-[#65452f]">
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}