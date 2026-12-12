"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";

export default function MyExamsPage() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadExams() {
      try {
        const response = await fetch("/api/student/exams");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load exams.");
        }

        setExams(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadExams();
  }, []);

  return (
    <main className="min-h-screen bg-[#f8f5f0] p-4 md:p-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/dashboard" className="text-sm text-[#8b6847]">
              ← Back to Dashboard
            </Link>
            <h1 className="mt-2 text-3xl font-bold text-[#4b3022]">
              My Exams
            </h1>
            <p className="mt-1 text-[#806b5b]">
              View your examination schedule.
            </p>
          </div>
          <LogoutButton />
        </header>

        {loading ? (
          <p className="text-[#6b5140]">Loading exams...</p>
        ) : error ? (
          <p className="rounded-xl bg-red-100 p-4 text-red-700">{error}</p>
        ) : exams.length === 0 ? (
          <div className="rounded-2xl border border-[#e7d9c9] bg-white p-8 text-center text-[#806b5b]">
            No exams have been scheduled yet.
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[#e7d9c9] bg-white shadow-sm">
            <div className="border-b border-[#eee3d8] p-5">
              <h2 className="text-lg font-semibold text-[#4b3022]">
                Examination Schedule
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#f4ede5] text-[#65452f]">
                  <tr>
                    <th className="p-4">Exam Name</th>
                    <th className="p-4">Subject</th>
                    <th className="p-4">Exam Date</th>
                    <th className="p-4">Total Marks</th>
                  </tr>
                </thead>
                <tbody>
                  {exams.map((exam) => (
                    <tr key={exam.id} className="border-t border-[#eee3d8]">
                      <td className="p-4 font-medium text-[#4b3022]">
                        {exam.name}
                      </td>
                      <td className="p-4 text-[#65452f]">{exam.subject}</td>
                      <td className="p-4 text-[#65452f]">
                        {new Date(exam.examDate).toLocaleDateString("en-IN")}
                      </td>
                      <td className="p-4 text-[#65452f]">
                        {exam.totalMarks}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}