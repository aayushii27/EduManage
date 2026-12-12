
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  Save,
  ClipboardCheck
} from "lucide-react";

function getToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  
  return `${year}-${month}-${day}`;
}

export default function AttendancePage() {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [date, setDate] = useState(getToday());
  const [statuses, setStatuses] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [studentResponse, attendanceResponse] =
        await Promise.all([
          fetch("/api/students"),
          fetch(`/api/attendance?date=${date}`)
        ]);

      const studentData = await studentResponse.json();
      const attendanceData = await attendanceResponse.json();

      if (!studentResponse.ok) {
        throw new Error(
          studentData.message || "Unable to load students"
        );
      }

      if (!attendanceResponse.ok) {
        throw new Error(
          attendanceData.message || "Unable to load attendance"
        );
      }

      if (
        !Array.isArray(studentData) ||
        !Array.isArray(attendanceData)
      ) {
        throw new Error("Invalid API response");
      }

      setStudents(studentData);
      setAttendance(attendanceData);

      const savedStatuses = {};

      attendanceData.forEach((record) => {
        savedStatuses[record.studentId] = record.status;
      });

      setStatuses(savedStatuses);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [date]);

  function handleStatusChange(studentId, status) {
    setStatuses((previous) => ({
      ...previous,
      [studentId]: status
    }));
  }

  async function markAttendance(studentId) {
    const status = statuses[studentId];

    if (!status) {
      setError("Please select an attendance status.");
      return;
    }

    setSavingId(studentId);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/attendance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          studentId,
          date,
          status
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to save attendance"
        );
      }

      setMessage(
        `Attendance saved for ${data.attendance.student.name}!`
      );

      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  }

  async function updateAttendance(attendanceId, studentId) {
    const newStatus = statuses[studentId];
    const existing = attendance.find(
      (item) => item.id === attendanceId
    );

    if (!newStatus) {
      setError("Please select an attendance status.");
      return;
    }

    if (newStatus === existing?.status) {
      setError("Please select a different status before updating.");
      return;
    }

    setSavingId(studentId);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/attendance/${attendanceId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            status: newStatus
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Update failed");
      }

      setMessage("Attendance updated successfully!");
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  }

  async function deleteAttendance(attendanceId) {
    if (!window.confirm("Delete this attendance record?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/attendance/${attendanceId}`,
        {
          method: "DELETE"
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      setMessage("Attendance deleted successfully!");
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  const presentCount = attendance.filter(
    (item) => item.status === "Present"
  ).length;

  const absentCount = attendance.filter(
    (item) => item.status === "Absent"
  ).length;

  const lateCount = attendance.filter(
    (item) => item.status === "Late"
  ).length;

  const unmarkedCount = students.length - attendance.length;

  const attendancePercentage =
    students.length > 0
      ? Math.round((presentCount / students.length) * 100)
      : 0;

  const existingAttendance = new Map(
    attendance.map((item) => [item.studentId, item])
  );

  const styles = {
    page: {
      minHeight: "100vh",
      background: "#f8f6f2",
      padding: "32px",
      color: "#35251e"
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: "20px",
      marginBottom: "30px"
    },
    title: {
      fontSize: "30px",
      fontWeight: "700",
      margin: "18px 0 6px"
    },
    subtitle: {
      color: "#88766b",
      margin: 0
    },
    back: {
      display: "inline-flex",
      alignItems: "center",
      gap: "7px",
      color: "#79533d",
      textDecoration: "none",
      fontWeight: "600"
    },
    button: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      background: "#79533d",
      color: "white",
      border: "none",
      padding: "12px 18px",
      borderRadius: "9px",
      cursor: "pointer",
      fontWeight: "600"
    },
    panel: {
      background: "white",
      padding: "22px",
      borderRadius: "14px",
      border: "1px solid #eee5dc",
      marginBottom: "22px"
    },
    summaryGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
      gap: "16px",
      marginBottom: "24px"
    },
    summaryCard: {
      background: "white",
      border: "1px solid #eee5dc",
      borderRadius: "13px",
      padding: "20px"
    },
    tableWrapper: {
      overflowX: "auto"
    },
    table: {
      width: "100%",
      borderCollapse: "collapse",
      minWidth: "750px"
    },
    th: {
      textAlign: "left",
      padding: "15px 12px",
      background: "#f7f3ee",
      color: "#79533d",
      fontSize: "13px"
    },
    td: {
      padding: "15px 12px",
      borderBottom: "1px solid #eee9e3",
      fontSize: "14px"
    },
    input: {
      padding: "11px",
      border: "1px solid #dfd3c8",
      borderRadius: "8px",
      color: "#35251e",
      background: "white"
    },
    select: {
      padding: "10px",
      border: "1px solid #dfd3c8",
      borderRadius: "8px",
      background: "white",
      color: "#35251e",
      minWidth: "125px"
    }
  };

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <Link href="/" style={styles.back}>
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <h1 style={styles.title}>
            Attendance Management
          </h1>

          <p style={styles.subtitle}>
            Manage student daily attendance records.
          </p>
        </div>

        <button
          type="button"
          style={styles.button}
          onClick={loadData}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </header>

      {/* Date Selection */}
      <section style={styles.panel}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap"
          }}
        >
          <CalendarDays size={22} color="#79533d" />

          <div>
            <strong>Select Attendance Date</strong>
            <p
              style={{
                margin: "5px 0 0",
                color: "#88766b",
                fontSize: "13px"
              }}
            >
              Choose a date to mark or view attendance.
            </p>
          </div>

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            style={{
              ...styles.input,
              marginLeft: "auto"
            }}
          />
        </div>
      </section>

      {/* Summary Cards */}
      <section style={styles.summaryGrid}>
        <div style={styles.summaryCard}>
          <Users color="#79533d" size={24} />
          <p style={{ color: "#88766b" }}>Total Students</p>
          <h2>{students.length}</h2>
        </div>

        <div style={styles.summaryCard}>
          <CheckCircle color="#26834b" size={24} />
          <p style={{ color: "#88766b" }}>Present</p>
          <h2>{presentCount}</h2>
        </div>

        <div style={styles.summaryCard}>
          <XCircle color="#d04b4b" size={24} />
          <p style={{ color: "#88766b" }}>Absent</p>
          <h2>{absentCount}</h2>
        </div>

        <div style={styles.summaryCard}>
          <Clock color="#d18a25" size={24} />
          <p style={{ color: "#88766b" }}>Late</p>
          <h2>{lateCount}</h2>
        </div>

        <div style={styles.summaryCard}>
          <ClipboardCheck color="#79533d" size={24} />
          <p style={{ color: "#88766b" }}>Unmarked</p>
          <h2>{unmarkedCount}</h2>
        </div>
      </section>

      {/* Attendance Percentage */}
      <section style={styles.panel}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: "12px"
          }}
        >
          <strong>Attendance Percentage</strong>
          <strong>{attendancePercentage}%</strong>
        </div>

        <div
          style={{
            background: "#eee5dc",
            height: "10px",
            borderRadius: "20px",
            overflow: "hidden"
          }}
        >
          <div
            style={{
              width: `${attendancePercentage}%`,
              height: "100%",
              background: "#79533d",
              borderRadius: "20px",
              transition: "width 0.3s"
            }}
          />
        </div>
      </section>

      {/* Messages */}
      {message && (
        <div
          style={{
            padding: "14px",
            background: "#e9f7ed",
            color: "#267341",
            borderRadius: "9px",
            marginBottom: "18px"
          }}
        >
          {message}
        </div>
      )}

      {error && (
        <div
          style={{
            padding: "14px",
            background: "#fdeaea",
            color: "#b42318",
            borderRadius: "9px",
            marginBottom: "18px"
          }}
        >
          {error}
        </div>
      )}

      {/* Student Attendance Table */}
      <section style={styles.panel}>
        <div style={{ marginBottom: "22px" }}>
          <h2 style={{ margin: "0 0 6px" }}>
            Student Attendance
          </h2>

          <p
            style={{
              color: "#88766b",
              margin: 0,
              fontSize: "14px"
            }}
          >
            Select a status and save attendance for each student.
          </p>
        </div>

        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Roll Number</th>
                <th style={styles.th}>Student Name</th>
                <th style={styles.th}>Department</th>
                <th style={styles.th}>Year</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" style={styles.td}>
                    Loading attendance...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan="6" style={styles.td}>
                    No students found. Please add students first.
                  </td>
                </tr>
              ) : (
                students.map((student) => {
                  const existing = existingAttendance.get(student.id);

                  return (
                    <tr key={student.id}>
                      <td style={styles.td}>
                        {student.rollNumber}
                      </td>

                      <td style={styles.td}>
                        <strong>{student.name}</strong>
                      </td>

                      <td style={styles.td}>
                        {student.department}
                      </td>

                      <td style={styles.td}>
                        Year {student.year}
                      </td>

                      <td style={styles.td}>
                        <select
                          style={styles.select}
                          value={statuses[student.id] || ""}
                          onChange={(e) =>
                            handleStatusChange(
                              student.id,
                              e.target.value
                            )
                          }
                          disabled={savingId !== null}
                        >
                          <option value="">Select Status</option>
                          <option value="Present">Present</option>
                          <option value="Absent">Absent</option>
                          <option value="Late">Late</option>
                        </select>
                      </td>

                      <td style={styles.td}>
                        {existing ? (
                          <div
                            style={{
                              display: "flex",
                              gap: "8px",
                              flexWrap: "wrap"
                            }}
                          >
                            <button
                              type="button"
                              style={{
                                ...styles.button,
                                padding: "8px 12px",
                                opacity:
                                  savingId === student.id ? 0.6 : 1
                              }}
                              disabled={savingId !== null}
                              onClick={() =>
                                updateAttendance(
                                  existing.id,
                                  student.id
                                )
                              }
                            >
                              Edit / Update
                            </button>

                            <button
                              type="button"
                              style={{
                                ...styles.button,
                                background: "#b42318",
                                padding: "8px 12px"
                              }}
                              disabled={savingId !== null}
                              onClick={() =>
                                deleteAttendance(existing.id)
                              }
                            >
                              Delete
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            style={{
                              ...styles.button,
                              padding: "9px 13px",
                              opacity:
                                savingId === student.id ? 0.6 : 1
                            }}
                            disabled={
                              savingId !== null ||
                              !statuses[student.id]
                            }
                            onClick={() =>
                              markAttendance(student.id)
                            }
                          >
                            <Save size={15} />
                            {savingId === student.id
                              ? "Saving..."
                              : "Save"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <p
          style={{
            color: "#88766b",
            fontSize: "13px",
            marginTop: "18px"
          }}
        >
          {attendance.length} of {students.length} students marked
          for {date}.
        </p>
      </section>
    </main>
  );
}
