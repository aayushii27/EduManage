
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  ClipboardList,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  RefreshCw
} from "lucide-react";

const initialForm = {
  name: "",
  subject: "",
  examDate: "",
  totalMarks: ""
};

export default function ExamsPage() {
  const [exams, setExams] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadExams() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/exams");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load exams");
      }

      if (!Array.isArray(data)) {
        throw new Error("Invalid exams API response");
      }

      setExams(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadExams();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
  }

  function startEdit(exam) {
    setEditingId(exam.id);

    setForm({
      name: exam.name,
      subject: exam.subject,
      examDate: new Date(exam.examDate).toISOString().slice(0, 10),
      totalMarks: String(exam.totalMarks)
    });

    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setMessage("");

    if (
      !form.name.trim() ||
      !form.subject.trim() ||
      !form.examDate ||
      !form.totalMarks
    ) {
      setError("Please fill in all fields.");
      return;
    }

    const marks = Number(form.totalMarks);

    if (!Number.isInteger(marks) || marks <= 0) {
      setError("Total marks must be a positive whole number.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        editingId
          ? `/api/exams/${editingId}`
          : "/api/exams",
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name: form.name.trim(),
            subject: form.subject.trim(),
            examDate: form.examDate,
            totalMarks: marks
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to save exam"
        );
      }

      setMessage(
        editingId
          ? "Exam updated successfully!"
          : "Exam added successfully!"
      );

      resetForm();
      await loadExams();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteExam(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this exam?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/exams/${id}`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to delete exam"
        );
      }

      setMessage("Exam deleted successfully!");

      if (editingId === id) {
        resetForm();
      }

      await loadExams();
    } catch (err) {
      setError(err.message);
    }
  }

  const filteredExams = exams.filter((exam) => {
    const searchText = search.toLowerCase();

    return (
      exam.name.toLowerCase().includes(searchText) ||
      exam.subject.toLowerCase().includes(searchText)
    );
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingExams = exams.filter((exam) => {
    const examDate = new Date(exam.examDate);
    return examDate >= today;
  }).length;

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
    back: {
      display: "inline-flex",
      alignItems: "center",
      gap: "7px",
      color: "#79533d",
      textDecoration: "none",
      fontWeight: "600"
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
    panel: {
      background: "white",
      padding: "24px",
      borderRadius: "14px",
      border: "1px solid #eee5dc",
      marginBottom: "24px"
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
      gap: "16px",
      marginBottom: "24px"
    },
    card: {
      background: "white",
      border: "1px solid #eee5dc",
      borderRadius: "13px",
      padding: "20px"
    },
    label: {
      display: "block",
      fontWeight: "600",
      marginBottom: "8px",
      fontSize: "14px"
    },
    input: {
      width: "100%",
      padding: "12px",
      border: "1px solid #dfd3c8",
      borderRadius: "8px",
      color: "#35251e",
      background: "white",
      boxSizing: "border-box",
      fontSize: "14px"
    },
    button: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      background: "#79533d",
      color: "white",
      border: "none",
      padding: "11px 17px",
      borderRadius: "8px",
      cursor: "pointer",
      fontWeight: "600"
    },
    secondaryButton: {
      display: "inline-flex",
      alignItems: "center",
      gap: "7px",
      background: "#eee5dc",
      color: "#79533d",
      border: "none",
      padding: "10px 14px",
      borderRadius: "8px",
      cursor: "pointer",
      fontWeight: "600"
    },
    tableWrapper: {
      overflowX: "auto"
    },
    table: {
      width: "100%",
      minWidth: "700px",
      borderCollapse: "collapse"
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
    iconButton: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "8px",
      border: "none",
      borderRadius: "7px",
      cursor: "pointer",
      background: "#eee5dc",
      color: "#79533d"
    },
    deleteButton: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "8px",
      border: "none",
      borderRadius: "7px",
      cursor: "pointer",
      background: "#fdeaea",
      color: "#b42318"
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
            Examination Management
          </h1>

          <p style={styles.subtitle}>
            Create, manage and organize student examinations.
          </p>
        </div>

        <button
          type="button"
          style={styles.secondaryButton}
          onClick={loadExams}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </header>

      {/* Summary Cards */}
      <section style={styles.grid}>
        <div style={styles.card}>
          <ClipboardList size={25} color="#79533d" />
          <p style={{ color: "#88766b" }}>Total Exams</p>
          <h2>{exams.length}</h2>
        </div>

        <div style={styles.card}>
          <CalendarDays size={25} color="#26834b" />
          <p style={{ color: "#88766b" }}>Upcoming Exams</p>
          <h2>{upcomingExams}</h2>
        </div>

        <div style={styles.card}>
          <BookOpen size={25} color="#d18a25" />
          <p style={{ color: "#88766b" }}>Subjects</p>
          <h2>
            {new Set(exams.map((exam) => exam.subject.toLowerCase())).size}
          </h2>
        </div>
      </section>

      {/* Messages */}
      {message && (
        <div
          style={{
            background: "#e9f7ed",
            color: "#267341",
            padding: "13px",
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
            background: "#fdeaea",
            color: "#b42318",
            padding: "13px",
            borderRadius: "9px",
            marginBottom: "18px"
          }}
        >
          {error}
        </div>
      )}

      {/* Add / Edit Exam Form */}
      <section style={styles.panel}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            marginBottom: "22px"
          }}
        >
          <div>
            <h2 style={{ margin: "0 0 6px" }}>
              {editingId ? "Edit Examination" : "Add New Examination"}
            </h2>

            <p style={{ color: "#88766b", margin: 0, fontSize: "14px" }}>
              Enter the examination details below.
            </p>
          </div>

          {editingId && (
            <button
              type="button"
              style={styles.secondaryButton}
              onClick={resetForm}
            >
              <X size={16} />
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "18px"
            }}
          >
            <div>
              <label style={styles.label}>Exam Name</label>
              <input
                style={styles.input}
                type="text"
                name="name"
                placeholder="Example: Semester Examination"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label style={styles.label}>Subject</label>
              <input
                style={styles.input}
                type="text"
                name="subject"
                placeholder="Example: Java Programming"
                value={form.subject}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label style={styles.label}>Exam Date</label>
              <input
                style={styles.input}
                type="date"
                name="examDate"
                value={form.examDate}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label style={styles.label}>Total Marks</label>
              <input
                style={styles.input}
                type="number"
                name="totalMarks"
                placeholder="Example: 100"
                min="1"
                step="1"
                value={form.totalMarks}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div style={{ marginTop: "22px" }}>
            <button
              type="submit"
              style={{
                ...styles.button,
                opacity: saving ? 0.6 : 1
              }}
              disabled={saving}
            >
              <Plus size={17} />
              {saving
                ? "Saving..."
                : editingId
                ? "Update Exam"
                : "Add Exam"}
            </button>
          </div>
        </form>
      </section>

      {/* Exams Table */}
      <section style={styles.panel}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "15px",
            marginBottom: "22px"
          }}
        >
          <div>
            <h2 style={{ margin: "0 0 6px" }}>
              Examination List
            </h2>
            <p style={{ color: "#88766b", margin: 0, fontSize: "14px" }}>
              View and manage all scheduled examinations.
            </p>
          </div>

          <div style={{ position: "relative", width: "260px", maxWidth: "100%" }}>
            <Search
              size={17}
              color="#88766b"
              style={{
                position: "absolute",
                left: "11px",
                top: "13px"
              }}
            />

            <input
              type="text"
              placeholder="Search exams..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                ...styles.input,
                paddingLeft: "36px"
              }}
            />
          </div>
        </div>

        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Exam Name</th>
                <th style={styles.th}>Subject</th>
                <th style={styles.th}>Exam Date</th>
                <th style={styles.th}>Total Marks</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" style={styles.td}>
                    Loading examinations...
                  </td>
                </tr>
              ) : filteredExams.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    style={{
                      ...styles.td,
                      textAlign: "center",
                      color: "#88766b"
                    }}
                  >
                    {search
                      ? "No matching examinations found."
                      : "No examinations added yet."}
                  </td>
                </tr>
              ) : (
                filteredExams.map((exam) => (
                  <tr key={exam.id}>
                    <td style={styles.td}>
                      <strong>{exam.name}</strong>
                    </td>

                    <td style={styles.td}>
                      {exam.subject}
                    </td>

                    <td style={styles.td}>
                      {new Date(exam.examDate).toLocaleDateString("en-IN")}
                    </td>

                    <td style={styles.td}>
                      {exam.totalMarks}
                    </td>

                    <td style={styles.td}>
                      <div style={{ display: "flex", gap: "9px" }}>
                        <button
                          type="button"
                          title="Edit Exam"
                          style={styles.iconButton}
                          onClick={() => startEdit(exam)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          title="Delete Exam"
                          style={styles.deleteButton}
                          onClick={() => deleteExam(exam.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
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
          Showing {filteredExams.length} of {exams.length} examinations.
        </p>
      </section>
    </main>
  );
}
