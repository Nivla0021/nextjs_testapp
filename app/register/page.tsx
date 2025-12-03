"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    gender: "",
    civil_status: "",
    birthday: "",
    age: 0,
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  function calculateAge(dateStr: string) {
    const birth = new Date(dateStr);
    const today = new Date();

    if (isNaN(birth.getTime())) return 0;

    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();

    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }

    return age;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    if (!form.name.trim()) {
      setLoading(false);
      return setMessage("Name is required");
    }
    if (!form.gender) {
      setLoading(false);
      return setMessage("Gender is required");
    }
    if (!form.civil_status) {
      setLoading(false);
      return setMessage("Civil status is required");
    }
    if (!form.birthday) {
      setLoading(false);
      return setMessage("Birthday is required");
    }

    const birthDate = new Date(form.birthday);
    if (birthDate > new Date()) {
      setLoading(false);
      return setMessage("Birthday cannot be in the future");
    }

    const age = calculateAge(form.birthday);
    if (age < 0 || age > 120) {
      setLoading(false);
      return setMessage("Invalid age derived from birthday");
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.trim())) {
      setLoading(false);
      return setMessage("Invalid email format");
    }

    if (form.password.trim().length < 6) {
      setLoading(false);
      return setMessage("Password must be at least 6 characters");
    }

    const payload = { ...form, age };

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || "Registration failed");
      } else {
        // Show modal on success
        setShowModal(true);

        // Redirect after short delay
        setTimeout(() => {
          router.push("/login");
        }, 2000);
      }
    } catch (err) {
      setMessage("Network or server error");
    }

    setLoading(false);
  }

  return (
    <>
      {/* ===== SUCCESS MODAL ===== */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 animate-fadeIn">
          <div className="bg-white/10 backdrop-blur-xl border border-white/30 rounded-2xl p-8 shadow-2xl text-center w-80 animate-slideUp">
            <h2 className="text-2xl font-bold text-green-300 mb-2">Success!</h2>
            <p className="text-white/90 mb-4">
              Your account has been created. Redirecting to login...
            </p>
            <div className="w-8 h-8 border-4 border-green-300 border-t-transparent rounded-full mx-auto animate-spin"></div>
          </div>
        </div>
      )}

      {/* ===== MAIN PAGE ===== */}
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] p-4">
        <div className="w-full max-w-md bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8 shadow-2xl">

          <h1 className="text-2xl font-bold text-white text-center mb-6">
            Create Account
          </h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              placeholder="Full Name"
              className="w-full p-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-gray-200 focus:ring-2 focus:ring-purple-300 outline-none"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />

            <select
              className="w-full p-3 rounded-lg bg-white/20 border border-white/30 text-white focus:ring-2 focus:ring-purple-300 outline-none"
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
            >
              <option value="">Select Gender</option>
              <option value="Male" className="text-black">Male</option>
              <option value="Female" className="text-black">Female</option>
            </select>

            <select
              className="w-full p-3 rounded-lg bg-white/20 border border-white/30 text-white focus:ring-2 focus:ring-purple-300 outline-none"
              value={form.civil_status}
              onChange={(e) =>
                setForm({ ...form, civil_status: e.target.value })
              }
            >
              <option value="">Civil Status</option>
              <option value="Single" className="text-black">Single</option>
              <option value="Married" className="text-black">Married</option>
              <option value="Widowed" className="text-black">Widowed</option>
              <option value="Separated" className="text-black">Separated</option>
            </select>

            <input
              type="date"
              className="w-full p-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-gray-200 focus:ring-2 focus:ring-purple-300 outline-none"
              value={form.birthday}
              onChange={(e) =>
                setForm({
                  ...form,
                  birthday: e.target.value,
                  age: calculateAge(e.target.value),
                })
              }
            />

            <input
              type="email"
              placeholder="Email"
              className="w-full p-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-gray-200 focus:ring-2 focus:ring-purple-300 outline-none"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />

            <input
              type="password"
              placeholder="Password"
              className="w-full p-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-gray-200 focus:ring-2 focus:ring-purple-300 outline-none"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-lg font-semibold shadow-lg transition 
                ${loading ? "bg-gray-500 cursor-not-allowed" : "bg-purple-600 hover:bg-purple-700"} 
                text-white`}
            >
              {loading ? "Registering..." : "Register"}
            </button>
          </form>

          {message && (
            <p
              className={`text-center mt-4 font-medium ${
                message.includes("success") ? "text-green-300" : "text-red-300"
              }`}
            >
              {message}
            </p>
          )}

          <div className="mt-6 text-center">
            <p className="text-white/80">
              Already have an account?{" "}
              <Link
                href="/login"
                className="text-purple-300 underline hover:text-purple-400 transition"
              >
                Go back to Login
              </Link>
            </p>
          </div>

        </div>
      </div>
    </>
  );
}
