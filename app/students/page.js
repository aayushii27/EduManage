
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Search,
  Pencil,
  Trash2,
  Users,
  X,
  GraduationCap,
  RefreshCw
} from "lucide-react";

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  course: "",
  department: "",
  year: "1",
  rollNumber: ""
};

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadStudents() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/students");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load students");
      }

      setStudents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudents();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
    setError("");
    setShowForm(true);
  }

  function openEditForm(student) {
    setEditingId(student.id);

    setForm({
      name: student.name,
      email: student.email,
      phone: student.phone || "",
      course: student.course,
      department: student.department,
      year: String(student.year),
      rollNumber: student.rollNumber
    });

    setMessage("");
    setError("");
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const url = editingId
        ? `/api/students/${editingId}`
        : "/api/students";

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...form,
          year: Number(form.year)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);

      setMessage(
        editingId
          ? "Student updated successfully!"
          : "Student added successfully!"
      );

      await loadStudents();

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteStudent(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/students/${id}`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete student");
      }

      setMessage("Student deleted successfully!");
      await loadStudents();

    } catch (err) {
      setError(err.message);
    }
  }

  const filteredStudents = students.filter((student) =>
    [
      student.name,
      student.email,
      student.rollNumber,
      student.course,
      student.department
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main className="students-page">

      <header className="students-header">
        <div>
          <Link href="/" className="back-link">
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <h1>Student Management</h1>
          <p>Manage and maintain student academic records.</p>
        </div>

        <button className="add-student-btn" onClick={openAddForm}>
          <Plus size={18} />
          Add Student
        </button>
      </header>

      <section className="student-summary">
        <div className="student-summary-icon">
          <Users size={24} />
        </div>

        <div>
          <p>Total Registered Students</p>
          <h2>{students.length}</h2>
        </div>
      </section>

      {message && (
        <div className="success-message">{message}</div>
      )}

      {error && (
        <div className="error-message">{error}</div>
      )}

      <section className="student-table-panel">

        <div className="student-table-heading">
          <div>
            <h2>All Students</h2>
            <p>View, search, update and delete student records.</p>
          </div>

          <div className="student-search">
            <Search size={18} />
            <input
              placeholder="Search students..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="student-table-wrapper">

          <table className="student-table">
            <thead>
              <tr>
                <th>Roll Number</th>
                <th>Student Name</th>
                <th>Email</th>
                <th>Course</th>
                <th>Department</th>
                <th>Year</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="7">Loading students...</td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="7">
                    No student records found.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr key={student.id}>

                    <td>{student.rollNumber}</td>

                    <td>
                      <div className="student-name-cell">
                        <div className="student-avatar">
                          {student.name.charAt(0).toUpperCase()}
                        </div>
                        {student.name}
                      </div>
                    </td>

                    <td>{student.email}</td>
                    <td>{student.course}</td>
                    <td>{student.department}</td>
                    <td>Year {student.year}</td>

                    <td>
                      <div className="action-buttons">

                        <button
                          className="edit-button"
                          title="Edit student"
                          onClick={() => openEditForm(student)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="delete-button"
                          title="Delete student"
                          onClick={() => deleteStudent(student.id)}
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

        <div className="table-footer">
          Showing {filteredStudents.length} of {students.length} students

          <button onClick={loadStudents} className="refresh-button">
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

      </section>

      {showForm && (
        <div className="form-overlay">

          <div className="student-form-modal">

            <div className="form-heading">
              <div>
                <h2>
                  {editingId ? "Edit Student" : "Add New Student"}
                </h2>
                <p>Enter student academic and personal details.</p>
              </div>

              <button
                className="close-form"
                onClick={() => setShowForm(false)}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="form-grid">

                <div className="form-field">
                  <label>Full Name *</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    required
                  />
                </div>

                <div className="form-field">
                  <label>Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="student@email.com"
                    required
                  />
                </div>

                <div className="form-field">
                  <label>Phone Number</label>
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                  />
                </div>

                <div className="form-field">
                  <label>Roll Number *</label>
                  <input
                    name="rollNumber"
                    value={form.rollNumber}
                    onChange={handleChange}
                    placeholder="Example: STU001"
                    required
                  />
                </div>

                <div className="form-field">
                  <label>Course *</label>
                  <input
                    name="course"
                    value={form.course}
                    onChange={handleChange}
                    placeholder="Example: B.Tech"
                    required
                  />
                </div>

                <div className="form-field">
                  <label>Department *</label>
                  <input
                    name="department"
                    value={form.department}
                    onChange={handleChange}
                    placeholder="Example: Computer Science"
                    required
                  />
                </div>

                <div className="form-field">
                  <label>Academic Year *</label>
                  <select
                    name="year"
                    value={form.year}
                    onChange={handleChange}
                    required
                  >
                    <option value="1">First Year</option>
                    <option value="2">Second Year</option>
                    <option value="3">Third Year</option>
                    <option value="4">Fourth Year</option>
                  </select>
                </div>

              </div>

              <div className="form-actions">

                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Student"
                    : "Save Student"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </main>
  );
}
