import LogoutButton from "@/components/LogoutButton";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import prisma from "@/lib/prisma";
import { COOKIE_NAME, verifyToken } from "@/lib/auth";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  const payload = token ? await verifyToken(token) : null;

  if (!payload) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: {
      id: Number(payload.userId)
    },
    select: {
      name: true,
      email: true,
      role: true
    }
  });

  if (!user) {
    redirect("/login");
  }

  const modules = {
    ADMIN: [
      { title: "Students", description: "Manage student records.", link: "/students" },
      { title: "Teachers", description: "Manage teacher records.", link: "/teachers" },
      { title: "Attendance", description: "Track student attendance.", link: "/attendance" },
      { title: "Examinations", description: "Manage examination records.", link: "/exams" },
      { title: "Fees", description: "Manage student fee records.", link: "/fees" },
      { title: "User Management",
  description: "Manage user accounts, roles and permissions.",
  link: "/users",},
      {
  title: "Analytics Dashboard",
  description: "View student, teacher, attendance and fee statistics.",
  link: "/analytics",
},
{
  title: "Reports & Export",
  description: "Download student, teacher, attendance, exam and fee reports.",
  link: "/reports"
},
{
  title: "Notifications",
  description: "Publish announcements and important alerts.",
  link: "/notifications"
},
      ],
    
    TEACHER: [
  { title: "Students", description: "View student records.", link: "/students" },
  { title: "Attendance", description: "Manage student attendance.", link: "/attendance" },
  { title: "Examinations", description: "View and manage examinations.", link: "/exams" },
  { title: "Teacher Dashboard", description: "Open your teacher portal.", link: "/teacher-dashboard" },
  { title: "My Profile", description: "View your teacher profile.", link: "/teacher-profile" },
],
    STUDENT: []
  };

  const roleModules = modules[user.role] || [];

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.heading}>EduManage</h1>
          <p style={styles.subtitle}>Student Management System</p>
        </div>
        <span style={styles.role}>{user.role}</span>
        <LogoutButton />
      </header>

      <section style={styles.welcome}>
        <h2>Welcome, {user.name}!</h2>
        <p>Here is your EduManage dashboard.</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Account Role:</strong> {user.role}</p>
      </section>

      {user.role === "STUDENT" ? (
  <>
    <h2 style={styles.sectionTitle}>Student Portal</h2>

    <section style={styles.grid}>
      {[
        {
          title: "My Attendance",
          description: "Check your attendance records and percentage.",
          link: "/my-attendance",
          icon: "📅"
        },
        {
          title: "My Exams",
          description: "View your examination schedule.",
          link: "/my-exams",
          icon: "📝"
        },
        {
          title: "My Fees",
          description: "Check your fee payment history and status.",
          link: "/my-fees",
          icon: "💰"
        }
      ].map((module) => (
        <Link
  href={module.link}
  key={module.title}
  style={{
    ...styles.card,
    display: "block",
    cursor: "pointer",
    pointerEvents: "auto"
  }}
>
  <h3>{module.title}</h3>
  <p>{module.description}</p>
  <span style={styles.open}>Open Module →</span>
</Link>
      ))}
    </section>
  </>
) : (
        <>
          <h2 style={styles.sectionTitle}>Management Modules</h2>

          <section style={styles.grid}>
            {roleModules.map((module) => (
              <Link
                href={module.link}
                key={module.title}
                style={styles.card}
              >
                <h3>{module.title}</h3>
                <p>{module.description}</p>
                <span style={styles.open}>Open Module →</span>
              </Link>
            ))}
          </section>
        </>
      )}
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    padding: "35px",
    background: "#f8f5f0",
    color: "#3d2b1f"
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
    borderBottom: "1px solid #dfd2c3",
    paddingBottom: "20px"
  },
  heading: {
    margin: 0,
    fontSize: "30px"
  },
  subtitle: {
    color: "#806b59",
    margin: "5px 0"
  },
  role: {
    background: "#6f4e37",
    color: "white",
    padding: "9px 18px",
    borderRadius: "20px",
    fontSize: "13px"
  },
  welcome: {
    background: "white",
    padding: "25px",
    marginTop: "30px",
    borderRadius: "14px",
    border: "1px solid #e6ddd3"
  },
  sectionTitle: {
    marginTop: "35px"
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "20px",
    marginTop: "20px"
  },
  card: {
  display: "block",
  background: "white",
  padding: "22px",
  borderRadius: "14px",
  border: "1px solid #e6ddd3",
  textDecoration: "none",
  color: "#3d2b1f",
  cursor: "pointer",
  pointerEvents: "auto"
},
  open: {
    display: "inline-block",
    marginTop: "10px",
    color: "#805638",
    fontWeight: "bold"
  }
};
