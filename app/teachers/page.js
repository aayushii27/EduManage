
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";

export default function TeachersPage() {
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    name: "",
    email: "",
    subject: "",
    department: "",
  };

  const [form, setForm] = useState(emptyForm);

  async function fetchTeachers() {
    try {
      setLoading(true);

      const response = await fetch("/api/teachers");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to fetch teachers");
      }

      setTeachers(data);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTeachers();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function openAddForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  }

  function openEditForm(teacher) {
    setForm({
      name: teacher.name,
      email: teacher.email,
      subject: teacher.subject,
      department: teacher.department,
    });

    setEditingId(teacher.id);
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      setSaving(true);

      const url = editingId
        ? `/api/teachers/${editingId}`
        : "/api/teachers";

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      alert(
        editingId
          ? "Teacher updated successfully!"
          : "Teacher added successfully!"
      );

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);

      await fetchTeachers();
    } catch (error) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this teacher?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/teachers/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to delete teacher");
      }

      alert("Teacher deleted successfully!");
      await fetchTeachers();
    } catch (error) {
      alert(error.message);
    }
  }

  const filteredTeachers = teachers.filter((teacher) => {
    const searchText = search.toLowerCase();

    return (
      teacher.name.toLowerCase().includes(searchText) ||
      teacher.email.toLowerCase().includes(searchText) ||
      teacher.subject.toLowerCase().includes(searchText) ||
      teacher.department.toLowerCase().includes(searchText)
    );
  });

  return (
    <main className="teachers-page">
      <div className="teachers-topbar">
        <Link href="/" className="back-link">
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <button className="refresh-btn" onClick={fetchTeachers}>
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <section className="teachers-heading">
        <div className="teachers-title">
          <div className="teachers-icon">
            <Users size={27} />
          </div>

          <div>
            <h1>Teacher Management</h1>
            <p>Manage your institution's teaching staff.</p>
          </div>
        </div>

        <button className="add-teacher-btn" onClick={openAddForm}>
          <Plus size={19} />
          Add Teacher
        </button>
      </section>

      <section className="teacher-stat">
        <div>
          <span>Total Teachers</span>
          <h2>{teachers.length}</h2>
        </div>

        <Users size={30} />
      </section>

      <section className="teachers-table-card">
        <div className="teachers-table-header">
          <div>
            <h2>All Teachers</h2>
            <p>View and manage teacher information.</p>
          </div>

          <div className="teacher-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search teachers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <p className="teacher-message">Loading teachers...</p>
        ) : (
          <div className="teacher-table-wrapper">
            <table className="teacher-table">
              <thead>
                <tr>
                  <th>Teacher</th>
                  <th>Email</th>
                  <th>Subject</th>
                  <th>Department</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTeachers.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="teacher-message">
                      No teachers found.
                    </td>
                  </tr>
                ) : (
                  filteredTeachers.map((teacher) => (
                    <tr key={teacher.id}>
                      <td>
                        <div className="teacher-name-cell">
                          <div className="teacher-avatar">
                            {teacher.name.charAt(0).toUpperCase()}
                          </div>
                          <strong>{teacher.name}</strong>
                        </div>
                      </td>

                      <td>{teacher.email}</td>
                      <td>{teacher.subject}</td>
                      <td>{teacher.department}</td>

                      <td>
                        <div className="teacher-actions">
                          <button
                            className="teacher-edit-btn"
                            onClick={() => openEditForm(teacher)}
                            title="Edit teacher"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            className="teacher-delete-btn"
                            onClick={() => handleDelete(teacher.id)}
                            title="Delete teacher"
                          >
                            <Trash2 size={17} />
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

      {showForm && (
        <div className="teacher-modal-overlay">
          <div className="teacher-modal">
            <div className="teacher-modal-header">
              <div>
                <h2>
                  {editingId ? "Edit Teacher" : "Add New Teacher"}
                </h2>
                <p>Enter the teacher's information below.</p>
              </div>

              <button
                className="teacher-close-btn"
                onClick={() => setShowForm(false)}
                type="button"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Full Name *</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter teacher name"
                required
              />

              <label>Email Address *</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter email address"
                required
              />

              <label>Subject *</label>
              <input
                name="subject"
                value={form.subject}
                onChange={handleChange}
                placeholder="e.g. Mathematics"
                required
              />

              <label>Department *</label>
              <input
                name="department"
                value={form.department}
                onChange={handleChange}
                placeholder="e.g. Computer Science"
                required
              />

              <div className="teacher-form-actions">
                <button
                  type="button"
                  className="teacher-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="add-teacher-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Teacher"
                    : "Save Teacher"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
