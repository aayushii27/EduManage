"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  Wallet,
  IndianRupee,
  CheckCircle,
  Clock,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  RefreshCw
} from "lucide-react";

export const styles = {
  page: {
    minHeight: "100vh",
    background: "#faf7f2",
    padding: "30px",
    color: "#3e2b22"
  },
  container: {
    maxWidth: "1200px",
    margin: "0 auto"
  },
  heading: {
    fontSize: "28px",
    fontWeight: "700",
    margin: "0 0 8px"
  },
  subtitle: {
    color: "#8b776b",
    marginBottom: "25px"
  },
  cards: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "18px",
    marginBottom: "25px"
  },
  card: {
    background: "#fff",
    border: "1px solid #eadfd5",
    borderRadius: "14px",
    padding: "20px",
    boxShadow: "0 3px 12px rgba(70,45,30,0.04)"
  },
  cardLabel: {
    color: "#8b776b",
    fontSize: "14px",
    marginBottom: "10px"
  },
  cardValue: {
    fontSize: "25px",
    fontWeight: "700",
    color: "#4b3023"
  },
  panel: {
    background: "#fff",
    border: "1px solid #eadfd5",
    borderRadius: "14px",
    padding: "22px",
    marginBottom: "22px"
  },
  panelTitle: {
    fontSize: "19px",
    fontWeight: "700",
    margin: "0 0 18px"
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "15px",
    alignItems: "end"
  },
  label: {
    display: "block",
    fontSize: "13px",
    fontWeight: "600",
    marginBottom: "7px",
    color: "#634b3d"
  },
  input: {
    width: "100%",
    padding: "11px 12px",
    border: "1px solid #ddcfc3",
    borderRadius: "8px",
    background: "#fff",
    color: "#3e2b22",
    outline: "none",
    boxSizing: "border-box"
  },
  primaryButton: {
    background: "#70452f",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    padding: "11px 17px",
    cursor: "pointer",
    fontWeight: "600",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "7px"
  },
  secondaryButton: {
    background: "#f3ebe4",
    color: "#5b3b2b",
    border: "1px solid #e5d6ca",
    borderRadius: "8px",
    padding: "10px 14px",
    cursor: "pointer",
    fontWeight: "600",
    display: "inline-flex",
    alignItems: "center",
    gap: "7px"
  },
  tableWrap: {
    width: "100%",
    overflowX: "auto"
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "750px"
  },
  th: {
    textAlign: "left",
    padding: "13px 12px",
    background: "#f7f1eb",
    color: "#654a3a",
    fontSize: "13px",
    whiteSpace: "nowrap"
  },
  td: {
    padding: "14px 12px",
    borderBottom: "1px solid #f0e8e1",
    fontSize: "14px"
  },
  message: {
    padding: "12px 14px",
    borderRadius: "8px",
    marginBottom: "16px",
    fontSize: "14px"
  }
};

export default function FeesPage() {
  const [students, setStudents] = useState([]);
  const [fees, setFees] = useState([]);
  const [studentId, setStudentId] = useState("");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState("Pending");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [studentResponse, feeResponse] = await Promise.all([
        fetch("/api/students"),
        fetch("/api/fees")
      ]);

      const studentData = await studentResponse.json();
      const feeData = await feeResponse.json();

      if (!studentResponse.ok) {
        throw new Error(studentData.message || "Unable to load students");
      }

      if (!feeResponse.ok) {
        throw new Error(feeData.message || "Unable to load fee records");
      }

      setStudents(Array.isArray(studentData) ? studentData : []);
      setFees(Array.isArray(feeData) ? feeData : []);
    } catch (err) {
      setError(err.message || "Something went wrong while loading data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function resetForm() {
    setStudentId("");
    setAmount("");
    setStatus("Pending");
    setEditingId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!editingId && !studentId) {
      setError("Please select a student.");
      return;
    }

    if (!amount || Number(amount) <= 0 || !Number.isFinite(Number(amount))) {
      setError("Please enter a valid fee amount.");
      return;
    }

    try {
      setSaving(true);

      const url = editingId ? `/api/fees/${editingId}` : "/api/fees";
      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          studentId: Number(studentId),
          amount: Number(amount),
          status
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save fee record");
      }

      setMessage(
        editingId
          ? "Fee record updated successfully."
          : "Fee record added successfully."
      );

      resetForm();
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to save fee record");
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(fee) {
    setEditingId(fee.id);
    setStudentId(String(fee.studentId));
    setAmount(String(fee.amount));
    setStatus(fee.status);
    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this fee record?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      const response = await fetch(`/api/fees/${id}`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete fee record");
      }

      setMessage("Fee record deleted successfully.");

      if (editingId === id) {
        resetForm();
      }

      await loadData();
    } catch (err) {
      setError(err.message || "Unable to delete fee record");
    }
  }

  const filteredFees = useMemo(() => {
    const searchText = search.toLowerCase().trim();

    return fees.filter((fee) => {
      const studentName = fee.student?.name || "";
      const rollNumber = fee.student?.rollNumber || "";

      return (
        studentName.toLowerCase().includes(searchText) ||
        rollNumber.toLowerCase().includes(searchText) ||
        String(fee.id).includes(searchText)
      );
    });
  }, [fees, search]);

  const totalCollected = fees
    .filter((fee) => fee.status === "Paid")
    .reduce((total, fee) => total + Number(fee.amount || 0), 0);

  const totalPending = fees
    .filter((fee) => fee.status !== "Paid")
    .reduce((total, fee) => total + Number(fee.amount || 0), 0);

  const paidCount = fees.filter((fee) => fee.status === "Paid").length;
  const pendingCount = fees.filter((fee) => fee.status !== "Paid").length;

  function formatCurrency(value) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2
    }).format(value);
  }

  function formatDate(date) {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  }

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "15px",
            flexWrap: "wrap"
          }}
        >
          <div>
            <Link href="/" className="back-link">
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>
            <h1 style={styles.heading}>Fees Management</h1>
            <p style={styles.subtitle}>
              Manage student fee records and payment status.
            </p>
          </div>
          
          <button
            type="button"
            style={styles.secondaryButton}
            onClick={loadData}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {error && (
          <div
            style={{
              ...styles.message,
              background: "#fff0ed",
              color: "#a33a2b",
              border: "1px solid #f2c8c0"
            }}
          >
            {error}
          </div>
        )}

        {message && (
          <div
            style={{
              ...styles.message,
              background: "#edf8ef",
              color: "#28643a",
              border: "1px solid #c8e8ce"
            }}
          >
            {message}
          </div>
        )}

        <section style={styles.cards}>
          <div style={styles.card}>
            <div style={styles.cardLabel}>
              <Wallet size={17} style={{ verticalAlign: "middle" }} /> Total
              Fee Records
            </div>
            <div style={styles.cardValue}>{fees.length}</div>
          </div>

          <div style={styles.card}>
            <div style={styles.cardLabel}>
              <IndianRupee size={17} style={{ verticalAlign: "middle" }} />{" "}
              Total Collected
            </div>
            <div style={styles.cardValue}>
              {formatCurrency(totalCollected)}
            </div>
            <small style={{ color: "#8b776b" }}>{paidCount} paid records</small>
          </div>

          <div style={styles.card}>
            <div style={styles.cardLabel}>
              <Clock size={17} style={{ verticalAlign: "middle" }} /> Pending
              Amount
            </div>
            <div style={styles.cardValue}>
              {formatCurrency(totalPending)}
            </div>
            <small style={{ color: "#8b776b" }}>
              {pendingCount} pending or partial records
            </small>
          </div>

          <div style={styles.card}>
            <div style={styles.cardLabel}>
              <CheckCircle size={17} style={{ verticalAlign: "middle" }} /> Paid
              Records
            </div>
            <div style={styles.cardValue}>{paidCount}</div>
          </div>
        </section>

        <section style={styles.panel}>
          <h2 style={styles.panelTitle}>
            {editingId ? "Update Fee Record" : "Add Fee Record"}
          </h2>

          {students.length === 0 && !loading && (
            <p style={{ color: "#9a5b2f", marginBottom: "15px" }}>
              No students found. Add students in Student Management first.
            </p>
          )}

          <form onSubmit={handleSubmit}>
            <div style={styles.formGrid}>
              <div>
                <label style={styles.label}>Select Student</label>
                <select
                  style={styles.input}
                  value={studentId}
                  onChange={(event) => setStudentId(event.target.value)}
                  required
                  disabled={Boolean(editingId)}
                >
                  <option value="">Choose a student</option>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.name} ({student.rollNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={styles.label}>Fee Amount (₹)</label>
                <input
                  style={styles.input}
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  required
                />
              </div>

              <div>
                <label style={styles.label}>Payment Status</label>
                <select
                  style={styles.input}
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                >
                  <option value="Pending">Pending</option>
                  <option value="Paid">Paid</option>
                  <option value="Partial">Partial</option>
                </select>
              </div>

              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="submit"
                  style={{
                    ...styles.primaryButton,
                    flex: 1,
                    opacity: saving || (!editingId && students.length === 0)
                      ? 0.6
                      : 1
                  }}
                  disabled={saving || (!editingId && students.length === 0)}
                >
                  {editingId ? <Pencil size={16} /> : <Plus size={17} />}
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Fee"
                    : "Add Fee"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    style={styles.secondaryButton}
                    onClick={resetForm}
                  >
                    <X size={16} />
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </form>
        </section>

        <section style={styles.panel}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "15px",
              flexWrap: "wrap",
              marginBottom: "18px"
            }}
          >
            <h2 style={{ ...styles.panelTitle, margin: 0 }}>
              Fee Records
            </h2>

            <div style={{ position: "relative", width: "min(100%, 300px)" }}>
              <Search
                size={17}
                style={{
                  position: "absolute",
                  left: "11px",
                  top: "12px",
                  color: "#8b776b"
                }}
              />
              <input
                style={{ ...styles.input, paddingLeft: "36px" }}
                type="text"
                placeholder="Search name or roll number..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <p style={{ color: "#8b776b" }}>Loading fee records...</p>
          ) : (
            <div style={styles.tableWrap}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>ID</th>
                    <th style={styles.th}>Student Name</th>
                    <th style={styles.th}>Roll Number</th>
                    <th style={styles.th}>Amount</th>
                    <th style={styles.th}>Status</th>
                    <th style={styles.th}>Payment Date</th>
                    <th style={styles.th}>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredFees.length === 0 ? (
                    <tr>
                      <td
                        colSpan="7"
                        style={{
                          ...styles.td,
                          textAlign: "center",
                          color: "#8b776b",
                          padding: "28px"
                        }}
                      >
                        {fees.length === 0
                          ? "No fee records found. Add your first fee record above."
                          : "No matching fee records found."}
                      </td>
                    </tr>
                  ) : (
                    filteredFees.map((fee) => (
                      <tr key={fee.id}>
                        <td style={styles.td}>{fee.id}</td>
                        <td style={styles.td}>
                          {fee.student?.name || "Unknown Student"}
                        </td>
                        <td style={styles.td}>
                          {fee.student?.rollNumber || "—"}
                        </td>
                        <td style={styles.td}>
                          {formatCurrency(Number(fee.amount))}
                        </td>
                        <td style={styles.td}>
                          <span
                            style={{
                              display: "inline-block",
                              padding: "5px 10px",
                              borderRadius: "20px",
                              fontSize: "12px",
                              fontWeight: "600",
                              background:
                                fee.status === "Paid"
                                  ? "#e7f5e9"
                                  : fee.status === "Partial"
                                  ? "#fff4df"
                                  : "#fff0ed",
                              color:
                                fee.status === "Paid"
                                  ? "#28723b"
                                  : fee.status === "Partial"
                                  ? "#986313"
                                  : "#a33a2b"
                            }}
                          >
                            {fee.status}
                          </span>
                        </td>
                        <td style={styles.td}>
                          {formatDate(fee.paymentDate)}
                        </td>
                        <td style={styles.td}>
                          <div style={{ display: "flex", gap: "8px" }}>
                            <button
                              type="button"
                              title="Edit fee"
                              onClick={() => handleEdit(fee)}
                              style={{
                                ...styles.secondaryButton,
                                padding: "8px"
                              }}
                            >
                              <Pencil size={15} />
                            </button>

                            <button
                              type="button"
                              title="Delete fee"
                              onClick={() => handleDelete(fee.id)}
                              style={{
                                ...styles.secondaryButton,
                                padding: "8px",
                                color: "#a33a2b"
                              }}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}