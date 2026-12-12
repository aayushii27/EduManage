"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";

export default function MyFeesPage() {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadFees() {
      try {
        const response = await fetch("/api/student/me");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load fee records.");
        }

        const student = data.student || data;
        setFees(student.fees || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadFees();
  }, []);

  const paid = fees
    .filter((fee) => fee.status?.toLowerCase() === "paid")
    .reduce((sum, fee) => sum + Number(fee.amount || 0), 0);

  const pending = fees
    .filter((fee) => fee.status?.toLowerCase() !== "paid")
    .reduce((sum, fee) => sum + Number(fee.amount || 0), 0);

  const money = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2
    }).format(amount);

  return (
    <main className="min-h-screen bg-[#f8f5f0] p-4 md:p-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/dashboard" className="text-sm text-[#8b6847]">
              ← Back to Dashboard
            </Link>
            <h1 className="mt-2 text-3xl font-bold text-[#4b3022]">
              My Fees
            </h1>
            <p className="mt-1 text-[#806b5b]">
              View your fee payment records.
            </p>
          </div>
          <LogoutButton />
        </header>

        {loading ? (
          <p className="text-[#6b5140]">Loading fee records...</p>
        ) : error ? (
          <p className="rounded-xl bg-red-100 p-4 text-red-700">{error}</p>
        ) : (
          <>
            <section className="mb-6 grid gap-4 sm:grid-cols-3">
              {[
                ["Total Fee Records", fees.length],
                ["Paid Amount", money(paid)],
                ["Pending / Partial Amount", money(pending)]
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-[#e7d9c9] bg-white p-5 shadow-sm"
                >
                  <p className="text-sm text-[#806b5b]">{label}</p>
                  <p className="mt-2 text-2xl font-bold text-[#65452f]">
                    {value}
                  </p>
                </div>
              ))}
            </section>

            <section className="overflow-hidden rounded-2xl border border-[#e7d9c9] bg-white shadow-sm">
              <h2 className="border-b border-[#eee3d8] p-5 text-lg font-semibold text-[#4b3022]">
                Fee Payment History
              </h2>

              {fees.length === 0 ? (
                <p className="p-6 text-[#806b5b]">
                  No fee records are available yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#f4ede5] text-[#65452f]">
                      <tr>
                        <th className="p-4">Amount</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Payment Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fees.map((fee) => (
                        <tr key={fee.id} className="border-t border-[#eee3d8]">
                          <td className="p-4 font-medium text-[#4b3022]">
                            {money(Number(fee.amount || 0))}
                          </td>
                          <td className="p-4 text-[#65452f]">{fee.status}</td>
                          <td className="p-4 text-[#65452f]">
                            {fee.paymentDate
                              ? new Date(fee.paymentDate).toLocaleDateString(
                                  "en-IN"
                                )
                              : "Not paid"}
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