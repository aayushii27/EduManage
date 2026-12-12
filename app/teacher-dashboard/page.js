"use client";

import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";

const modules = [
  {
    title: "My Profile",
    description: "View your personal details, subject and department.",
    link: "/teacher-profile",
    icon: "👨‍🏫"
  },
  {
    title: "Students",
    description: "View student records.",
    link: "/students",
    icon: "🎓"
  },
  {
    title: "Attendance",
    description: "Manage and track student attendance.",
    link: "/attendance",
    icon: "📅"
  },
  {
    title: "Examinations",
    description: "View and manage examination records.",
    link: "/exams",
    icon: "📝"
  }
];

export default function TeacherDashboardPage() {
  return (
    <main className="min-h-screen bg-[#f8f5f0] p-4 md:p-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#dfd2c3] pb-5">
          <div>
            <h1 className="text-3xl font-bold text-[#4b3022]">
              EduManage
            </h1>
            <p className="mt-1 text-[#806b5b]">Teacher Portal</p>
          </div>
          <LogoutButton />
        </header>

        <section className="mb-8 rounded-2xl border border-[#e7d9c9] bg-white p-6">
          <p className="text-sm font-semibold text-[#8b6847]">
            TEACHER DASHBOARD
          </p>
          <h2 className="mt-2 text-2xl font-bold text-[#4b3022]">
            Welcome to your Teacher Portal!
          </h2>
          <p className="mt-2 text-[#806b5b]">
            Access your profile, student records, attendance and examinations.
          </p>
        </section>

        <h2 className="mb-5 text-xl font-bold text-[#4b3022]">
          Teaching Modules
        </h2>

        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((module) => (
            <Link
              key={module.title}
              href={module.link}
              className="rounded-2xl border border-[#e7d9c9] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="mb-3 text-3xl">{module.icon}</div>
              <h3 className="text-xl font-bold text-[#4b3022]">
                {module.title}
              </h3>
              <p className="mt-2 text-sm text-[#806b5b]">
                {module.description}
              </p>
              <p className="mt-4 font-semibold text-[#8b6847]">
                Open Module →
              </p>
            </Link>
          ))}
        </section>

        <div className="mt-8">
          <Link href="/dashboard" className="text-sm font-semibold text-[#8b6847]">
            ← Main Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}