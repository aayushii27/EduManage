
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";

export default function TeacherProfilePage() {
  const [teacher, setTeacher] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/teacher/me")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Profile loading failed");
        setTeacher(data.teacher);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen bg-[#f8f5f0] p-6">
      <div className="mx-auto max-w-3xl">

        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#4b3022]">
              Teacher Profile
            </h1>
            <p className="text-[#806b5b]">Your personal information</p>
          </div>
          <LogoutButton />
        </div>

        <Link href="/teacher-dashboard" className="text-[#8b6847]">
          ← Back to Dashboard
        </Link>

        {loading && <p className="mt-6">Loading profile...</p>}

        {error && (
          <p className="mt-6 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </p>
        )}

        {teacher && (
          <div className="mt-6 rounded-2xl border border-[#e7d9c9] bg-white p-8 shadow-sm">

            <div className="mb-6 flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#6f4e37] text-2xl font-bold text-white">
                {teacher.name.charAt(0).toUpperCase()}
              </div>

              <div>
                <h2 className="text-2xl font-bold text-[#4b3022]">
                  {teacher.name}
                </h2>
                <p className="text-[#806b5b]">Teacher</p>
              </div>
            </div>

            <div className="space-y-4">
              <ProfileItem label="Teacher ID" value={teacher.id} />
              <ProfileItem label="Full Name" value={teacher.name} />
              <ProfileItem label="Email" value={teacher.email} />
              <ProfileItem label="Subject" value={teacher.subject} />
              <ProfileItem label="Department" value={teacher.department} />
              <ProfileItem
                label="Joined Date"
                value={new Date(teacher.createdAt).toLocaleDateString("en-IN")}
              />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function ProfileItem({ label, value }) {
  return (
    <div className="rounded-xl bg-[#f8f5f0] p-4">
      <p className="text-sm text-[#806b5b]">{label}</p>
      <p className="mt-1 font-semibold text-[#4b3022]">
        {value ?? "Not available"}
      </p>
    </div>
  );
}
