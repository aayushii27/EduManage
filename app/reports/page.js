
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
import { useState } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import LogoutButton from "@/components/LogoutButton";

const reportTypes = [
  { name: "Students", endpoint: "/api/students", icon: "🎓" },
  { name: "Teachers", endpoint: "/api/teachers", icon: "👨‍🏫" },
  { name: "Attendance", endpoint: "/api/attendance", icon: "📅" },
  { name: "Examinations", endpoint: "/api/exams", icon: "📝" },
  { name: "Fees", endpoint: "/api/fees", icon: "💰" },
];

function findRecords(data) {
  if (Array.isArray(data)) return data;

  if (data && typeof data === "object") {
    for (const value of Object.values(data)) {
      if (Array.isArray(value)) return value;
    }
  }

  return [];
}

function downloadCSV(records, fileName) {
  if (!records.length) {
    throw new Error("No records available to export.");
  }

  const headers = [
    ...new Set(records.flatMap((item) => Object.keys(item))),
  ];

  const escapeCSV = (value) => {
    if (value === null || value === undefined) return "";
    if (typeof value === "object") value = JSON.stringify(value);
    return `"${String(value).replace(/"/g, '""')}"`;
  };

  const rows = [
    headers.map(escapeCSV).join(","),
    ...records.map((item) =>
      headers.map((key) => escapeCSV(item[key])).join(",")
    ),
  ];

  const blob = new Blob(["\uFEFF" + rows.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `${fileName}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const [loading, setLoading] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function exportReport(report) {
    try {
      setLoading(report.name);
      setMessage("");
      setError("");

      const response = await fetch(report.endpoint);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || `Unable to load ${report.name} report.`
        );
      }

      const records = findRecords(data);
      downloadCSV(records, report.name.toLowerCase() + "-report");

      setMessage(`${report.name} report exported successfully.`);
    } catch (err) {
      setError(err.message || "Report export failed.");
    } finally {
      setLoading("");
    }
  }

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
              Reports & Exports
            </h1>

            <p className="mt-2 text-sm text-[#806d5e]">
              Download and print EduManage reports.
            </p>
          </div>

          <LogoutButton />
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

        <section>
          <div className="mb-5">
            <h2 className="text-xl font-bold">Available Reports</h2>
            <p className="mt-1 text-sm text-[#806d5e]">
              Select a module to download its records as a CSV file.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {reportTypes.map((report) => (
              <article
                key={report.name}
                className="flex min-h-[230px] flex-col rounded-2xl border border-[#e5d8ca] bg-white p-6 shadow-sm"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#f0e8df] text-2xl">
                  {report.icon}
                </div>

                <h3 className="text-lg font-bold">
                  {report.name} Report
                </h3>

                <p className="mb-6 mt-2 flex-1 text-sm leading-6 text-[#806d5e]">
                  Export {report.name.toLowerCase()} records from EduManage.
                </p>

                <button
                  onClick={() => exportReport(report)}
                  disabled={loading !== ""}
                  className="w-full rounded-lg bg-[#765039] px-4 py-3 text-sm font-semibold text-white hover:bg-[#5d3d2c] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading === report.name
                    ? "Exporting..."
                    : "↓ Download CSV"}
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e5d8ca] bg-white p-5 shadow-sm sm:p-6 print:break-inside-avoid">
          <div>
            <h2 className="text-xl font-bold">Save Reports as PDF</h2>
            <p className="mt-2 text-sm text-[#806d5e]">
              Print this page or choose Save as PDF in your browser.
            </p>
          </div>

          <button
            onClick={() => window.print()}
            className="rounded-lg bg-[#765039] px-5 py-3 text-sm font-semibold text-white hover:bg-[#5d3d2c]"
          >
            Print / Save as PDF
          </button>
        </section>
      </div>

      <style jsx global>{`
        @media print {
          button,
          a {
            display: none !important;
          }

          body {
            background: white !important;
          }

          main {
            padding: 0 !important;
          }
        }
      `}</style>
    </main>
  );
}
