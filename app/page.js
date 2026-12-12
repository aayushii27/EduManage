
"use client";

import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  CalendarCheck,
  BookOpen,
  CreditCard,
  Settings,
  Search,
  Bell,
  Menu,
  X,
  TrendingUp,
  UserPlus,
  Clock,
  IndianRupee,
  ArrowUpRight
} from "lucide-react";

export default function Home() {
  const [active, setActive] = useState("Dashboard");
  const [menuOpen, setMenuOpen] = useState(false);

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Students", icon: Users },
    { name: "Teachers", icon: GraduationCap },
    { name: "Attendance", icon: CalendarCheck },
    { name: "Examinations", icon: BookOpen },
    { name: "Fees", icon: CreditCard },
    { name: "Settings", icon: Settings }
  ];

  const stats = [
    {
      title: "Total Students",
      value: "1,250",
      change: "+12.5%",
      icon: Users
    },
    {
      title: "Total Teachers",
      value: "85",
      change: "+5.2%",
      icon: GraduationCap
    },
    {
      title: "Attendance Rate",
      value: "92.8%",
      change: "+3.8%",
      icon: CalendarCheck
    },
    {
      title: "Fees Collected",
      value: "₹8.5L",
      change: "+8.2%",
      icon: IndianRupee
    }
  ];

  const students = [
    { name: "Aarav Sharma", roll: "STU001", course: "Computer Science", status: "Active" },
    { name: "Priya Patel", roll: "STU002", course: "Information Technology", status: "Active" },
    { name: "Rahul Verma", roll: "STU003", course: "Electronics", status: "Active" },
    { name: "Sneha Gupta", roll: "STU004", course: "Mechanical", status: "Active" },
    { name: "Ananya Singh", roll: "STU005", course: "Computer Science", status: "Active" }
  ];

  return (
    <div className="app-layout">

      {menuOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>

        <div className="brand">
          <div className="brand-icon">
            <GraduationCap size={27} />
          </div>
          <div>
            <h2>EduManage</h2>
            <span>Education Portal</span>
          </div>
          <button
            className="close-menu"
            onClick={() => setMenuOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <p className="nav-heading">MAIN MENU</p>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${active === item.name ? "active" : ""}`}
                onClick={() => {
                  setActive(item.name);
                  setMenuOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="admin-profile">
            <div className="avatar">AD</div>
            <div>
              <strong>Admin User</strong>
              <span>Administrator</span>
            </div>
          </div>
        </div>

      </aside>

      <main className="main-content">

        <header className="topbar">

          <div className="topbar-left">
            <button
              className="menu-button"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={22} />
            </button>

            <div>
              <h2>{active}</h2>
              <p>Welcome back! Here's your overview.</p>
            </div>
          </div>

          <div className="topbar-right">
            <div className="search-box">
              <Search size={17} />
              <input placeholder="Search anything..." />
            </div>

            <button className="notification">
              <Bell size={20} />
              <span />
            </button>

            <div className="top-avatar">AD</div>
          </div>

        </header>

        <div className="dashboard-content">

          <section className="welcome-section">
            <div>
              <h1>Good Morning, Admin! 👋</h1>
              <p>Here's what's happening in your institution today.</p>
            </div>

            <button className="add-student-btn">
              <UserPlus size={17} />
              Add Student
            </button>
          </section>

          <section className="stats-grid">

            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div className="stat-card" key={stat.title}>
                  <div className="stat-top">
                    <div className="stat-icon">
                      <Icon size={22} />
                    </div>
                    <span className="stat-change">
                      <TrendingUp size={14} />
                      {stat.change}
                    </span>
                  </div>

                  <p>{stat.title}</p>
                  <h2>{stat.value}</h2>
                </div>
              );
            })}

          </section>

          <section className="dashboard-grid">

            <div className="panel student-panel">

              <div className="panel-header">
                <div>
                  <h3>Recent Students</h3>
                  <p>Recently registered students</p>
                </div>

                <button className="view-all">
                  View All <ArrowUpRight size={16} />
                </button>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Student Name</th>
                      <th>Roll Number</th>
                      <th>Course</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {students.map((student) => (
                      <tr key={student.roll}>
                        <td>{student.name}</td>
                        <td>{student.roll}</td>
                        <td>{student.course}</td>
                        <td>
                          <span className="status">
                            {student.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>

            <div className="panel activity-panel">

              <div className="panel-header">
                <div>
                  <h3>Quick Overview</h3>
                  <p>Today's activities</p>
                </div>
              </div>

              <div className="activity-item">
                <div className="activity-icon">
                  <UserPlus size={19} />
                </div>
                <div>
                  <strong>New Registrations</strong>
                  <p>12 students registered</p>
                </div>
                <b>12</b>
              </div>

              <div className="activity-item">
                <div className="activity-icon">
                  <Clock size={19} />
                </div>
                <div>
                  <strong>Attendance</strong>
                  <p>Today's attendance</p>
                </div>
                <b>93%</b>
              </div>

              <div className="activity-item">
                <div className="activity-icon">
                  <CreditCard size={19} />
                </div>
                <div>
                  <strong>Pending Fees</strong>
                  <p>Students with dues</p>
                </div>
                <b>45</b>
              </div>

            </div>

          </section>

          <footer className="footer">
            © 2026 EduManage. Student Management System.
          </footer>

        </div>

      </main>

    </div>
  );
}
<a href="/teachers" className="sidebar-link">
  <Users size={18} />
  <span>Teachers</span>
</a>