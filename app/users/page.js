
"use client";
import {
  ArrowLeft,
  Plus,
  Search,
  Pencil,
  Trash2,
  Users,
  X,
  GraduationCap,
  
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { styles } from "../fees/page";

const emptyForm = {
  name: "",
  email: "",
  password: "",
  role: "STUDENT",
};

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadUsers() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/users");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load users.");
      }

      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const term = search.toLowerCase();

    return users.filter((user) =>
      [user.name, user.email, user.role].some((value) =>
        String(value || "").toLowerCase().includes(term)
      )
    );
  }, [users, search]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function startEdit(user) {
    setEditingId(user.id);
    setForm({
      name: user.name || "",
      email: user.email || "",
      password: "",
      role: user.role || "STUDENT",
    });
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
      };

      if (!editingId || form.password) {
        payload.password = form.password;
      }

      const response = await fetch(
        editingId ? `/api/users/${editingId}` : "/api/users",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save user.");
      }

      setMessage(data.message || "User saved successfully.");
      resetForm();
      await loadUsers();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteUser(user) {
    if (!window.confirm(`Are you sure you want to delete ${user.name}?`)) {
      return;
    }

    setMessage("");
    setError("");

    try {
      const response = await fetch(`/api/users/${user.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete user.");
      }

      setMessage(data.message || "User deleted successfully.");
      await loadUsers();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    }
  }

  const adminCount = users.filter((u) => u.role === "ADMIN").length;
  const teacherCount = users.filter((u) => u.role === "TEACHER").length;
  const studentCount = users.filter((u) => u.role === "STUDENT").length;

  return (
    <main className="min-h-screen bg-[#f7f3ed] p-4 text-[#3e3027] sm:p-8">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
<header className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e5d8ca] bg-white p-5 shadow-sm sm:p-6">          <div>
            <Link href="/" className="back-link">
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

            <h1 className="mt-3 text-3xl font-bold">User Management</h1>

            <p className="mt-1 text-sm text-[#806d5e]">
              Manage Admin, Teacher and Student accounts.
            </p>
          </div>

          <button
            type="button"
            style={styles.secondaryButton}
            onClick={loadUsers}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </header>

        {/* STATISTICS */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total Users", value: users.length },
            { label: "Admins", value: adminCount },
            { label: "Teachers", value: teacherCount },
            { label: "Students", value: studentCount },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-[#e5d8ca] bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-[#806d5e]">{item.label}</p>
              <p className="mt-2 text-3xl font-bold">{item.value}</p>
            </div>
          ))}
        </div>

        {message && (
          <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* ADD / EDIT USER */}
        <section className="mb-7 rounded-xl border border-[#e5d8ca] bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-5 text-xl font-bold">
            {editingId ? "Edit User" : "Add New User"}
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Full Name
                </label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter full name"
                  className="w-full rounded-lg border border-[#d9cabb] p-3 outline-none focus:border-[#8b6347]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Email Address
                </label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="Enter email address"
                  className="w-full rounded-lg border border-[#d9cabb] p-3 outline-none focus:border-[#8b6347]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  {editingId ? "New Password (optional)" : "Password"}
                </label>
                <input
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  required={!editingId}
                  minLength={8}
                  placeholder={
                    editingId
                      ? "Leave blank to keep current password"
                      : "Minimum 8 characters"
                  }
                  className="w-full rounded-lg border border-[#d9cabb] p-3 outline-none focus:border-[#8b6347]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  User Role
                </label>
                <select
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-[#d9cabb] bg-white p-3 outline-none focus:border-[#8b6347]"
                >
                  <option value="ADMIN">Admin</option>
                  <option value="TEACHER">Teacher</option>
                  <option value="STUDENT">Student</option>
                </select>
              </div>

            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#765039] px-6 py-3 font-semibold text-white hover:bg-[#5d3d2c] disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update User"
                    : "Add User"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-[#cbb8a6] px-6 py-3 font-medium hover:bg-[#f7f3ed]"
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </section>

        {/* ALL USERS TABLE */}
        <section className="overflow-hidden rounded-xl border border-[#e5d8ca] bg-white shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5d8ca] p-5 sm:p-6">
            <div>
              <h2 className="text-xl font-bold">All Users</h2>
              <p className="mt-1 text-sm text-[#806d5e]">
                Total {filteredUsers.length} user records
              </p>
            </div>

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email or role..."
              className="w-full rounded-lg border border-[#d9cabb] p-3 outline-none focus:border-[#8b6347] sm:max-w-sm"
            />
          </div>

          {loading ? (
            <p className="py-10 text-center text-[#806d5e]">
              Loading users...
            </p>
          ) : filteredUsers.length === 0 ? (
            <p className="py-10 text-center text-[#806d5e]">
              No users found.
            </p>
          ) : (
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[850px] border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-[#f3ece4] text-[#60432f]">
                    <th className="whitespace-nowrap border-b border-[#e5d8ca] px-5 py-4 font-bold">ID</th>
                    <th className="whitespace-nowrap border-b border-[#e5d8ca] px-5 py-4 font-bold">Name</th>
                    <th className="whitespace-nowrap border-b border-[#e5d8ca] px-5 py-4 font-bold">Email Address</th>
                    <th className="whitespace-nowrap border-b border-[#e5d8ca] px-5 py-4 font-bold">Role</th>
                    <th className="whitespace-nowrap border-b border-[#e5d8ca] px-5 py-4 font-bold">Created Date</th>
                    <th className="whitespace-nowrap border-b border-[#e5d8ca] px-5 py-4 font-bold text-center">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b border-[#eee5dc] transition hover:bg-[#fcf8f3]"
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-medium">
                        {user.id}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-semibold">
                        {user.name}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-[#806d5e]">
                        {user.email}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="inline-flex rounded-full bg-[#f0e8df] px-3 py-1 text-xs font-bold text-[#65442f]">
                          {user.role}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-[#806d5e]">
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString()
                          : "—"}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => startEdit(user)}
                            className="rounded-md bg-[#eee4d9] px-4 py-2 font-semibold text-[#65442f] hover:bg-[#e3d3c3]"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => deleteUser(user)}
                            className="rounded-md bg-red-50 px-4 py-2 font-semibold text-red-700 hover:bg-red-100"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="border-t border-[#e5d8ca] bg-[#fcfaf7] px-5 py-3 text-xs text-[#806d5e]">
            EduManage · User Management
          </div>
        </section>

      </div>
    </main>
  );
}
