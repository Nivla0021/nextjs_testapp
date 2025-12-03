"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";

interface User {
  id: number;
  name: string;
  email: string;
  gender: string;
  civil_status: string;
  birthday: string;
  age: number;
}

export default function UserTable({ initialUsers }: { initialUsers: User[] }) {
  const [users, setUsers] = useState(initialUsers);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [originalUser, setOriginalUser] = useState<User | null>(null);
  const [deleteUser, setDeleteUser] = useState<User | null>(null);

  // ================= EDIT HANDLER =================
  async function submitEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editUser || !originalUser) return;

    // ⭐ Detect unchanged fields
    const unchanged =
      JSON.stringify(editUser) === JSON.stringify(originalUser);

    if (unchanged) {
      toast.error("No changes detected.");
      return;
    }

    const age = Math.floor(
      (Date.now() - new Date(editUser.birthday).getTime()) /
        (365.25 * 24 * 60 * 60 * 1000)
    );

    const payload = { ...editUser, age };

    const result = toast.promise(
      fetch("/dashboard/users/api/edit", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
      {
        loading: "Updating user...",
        success: "User updated successfully!",
        error: "Update failed",
      }
    );

    const res = await result;

    if (!res.ok) return; // toast already handled

    const { oldId, newUser } = await res.json();

    setUsers((prev) => prev.map((u) => (u.id === oldId ? newUser : u)));

    setEditUser(null);
    setOriginalUser(null);
  }

  // ================= DELETE HANDLER =================
  async function confirmDelete() {
    if (!deleteUser) return;

    const result = toast.promise(
      fetch("/dashboard/users/api/delete", {
        method: "POST",
        body: JSON.stringify({ id: deleteUser.id }),
      }),
      {
        loading: "Deleting user...",
        success: "User deleted successfully!",
        error: "Delete failed",
      }
    );

    const res = await result;

    if (!res.ok) return; // toast already shown

    setUsers((prev) => prev.filter((u) => u.id !== deleteUser.id));
    setDeleteUser(null);
  }

  return (
    <div>
      {/* TABLE */}
      <div className="overflow-x-auto rounded-xl shadow-lg">
        <table className="w-full text-white/90">
          <thead className="bg-white/10 backdrop-blur-lg">
            <tr>
              {[
                "Name",
                "Gender",
                "Civil Status",
                "Birthday",
                "Age",
                "Email",
                "Actions",
              ].map((head) => (
                <th key={head} className="p-3 text-left border-b border-white/20">
                  {head}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {users.map((user) => (
              <tr
                key={user.id}
                className="hover:bg-white/10 transition cursor-pointer"
              >
                <td className="p-3 border-b border-white/10">{user.name}</td>
                <td className="p-3 border-b border-white/10">{user.gender}</td>
                <td className="p-3 border-b border-white/10">
                  {user.civil_status}
                </td>
                <td className="p-3 border-b border-white/10">
                  {new Date(user.birthday).toLocaleDateString()}
                </td>
                <td className="p-3 border-b border-white/10">{user.age}</td>
                <td className="p-3 border-b border-white/10">{user.email}</td>

                <td className="p-3 border-b border-white/10 space-x-2">
                  <button
                    className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-white shadow"
                    onClick={() => {
                      setEditUser(user);
                      setOriginalUser({ ...user }); // ⭐ store original
                    }}
                  >
                    Edit
                  </button>

                  <button
                    className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-white shadow"
                    onClick={() => setDeleteUser(user)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ======================================================
         EDIT MODAL (Glass UI + Framer Motion)
      ======================================================= */}
      <AnimatePresence>
        {editUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex justify-center items-center backdrop-blur-lg mt-8"
          >
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-2xl shadow-xl w-96 text-white"
            >
              <h2 className="text-xl mb-4 font-bold">Edit User</h2>

              <form onSubmit={submitEdit} className="space-y-4">
                <input
                  className="w-full bg-white/20 border border-white/30 p-2 rounded"
                  value={editUser.name}
                  onChange={(e) =>
                    setEditUser({ ...editUser, name: e.target.value })
                  }
                />

                <select
                  className="w-full bg-white/20 border border-white/30 p-2 rounded"
                  value={editUser.gender}
                  onChange={(e) =>
                    setEditUser({ ...editUser, gender: e.target.value })
                  }
                >
                  <option value="">Select</option>
                  <option value="Male" className="text-black">Male</option>
                  <option value="Female" className="text-black">Female</option>
                </select>

                <select
                  className="w-full bg-white/20 border border-white/30 p-2 rounded"
                  value={editUser.civil_status}
                  onChange={(e) =>
                    setEditUser({ ...editUser, civil_status: e.target.value })
                  }
                >
                  <option value="">Select</option>
                  <option value="Single" className="text-black">Single</option>
                  <option value="Married" className="text-black">Married</option>
                  <option value="Widowed" className="text-black">Widowed</option>
                  <option value="Separated" className="text-black">Separated</option>
                </select>

                <input
                  type="date"
                  className="w-full bg-white/20 border border-white/30 p-2 rounded"
                  value={
                    editUser.birthday
                      ? new Date(editUser.birthday).toISOString().split("T")[0]
                      : ""
                  }
                  onChange={(e) =>
                    setEditUser({ ...editUser, birthday: e.target.value })
                  }
                />

                <input
                  type="email"
                  className="w-full bg-white/20 border border-white/30 p-2 rounded"
                  value={editUser.email}
                  onChange={(e) =>
                    setEditUser({ ...editUser, email: e.target.value })
                  }
                />

                <div className="flex justify-between mt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setEditUser(null);
                      setOriginalUser(null);
                    }}
                    className="px-4 py-2 bg-gray-500 hover:bg-gray-600 rounded"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded"
                  >
                    Save
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ======================================================
         DELETE MODAL (Glass UI + Framer Motion)
      ======================================================= */}
      <AnimatePresence>
        {deleteUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex justify-center items-center backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.7 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.7 }}
              className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-2xl text-white w-80 shadow-2xl"
            >
              <h2 className="text-xl font-bold mb-3">Confirm Delete</h2>
              <p className="mb-4">
                Delete{" "}
                <span className="font-semibold text-red-300">
                  {deleteUser.email}
                </span>
                ?
              </p>

              <div className="flex justify-between">
                <button
                  onClick={confirmDelete}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded"
                >
                  Delete
                </button>

                <button
                  onClick={() => setDeleteUser(null)}
                  className="px-4 py-2 bg-gray-500 hover:bg-gray-600 rounded"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
