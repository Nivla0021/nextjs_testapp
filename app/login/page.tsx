"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Login failed");
      return;
    }

    // SHOW SUCCESS ANIMATION
    setShowSuccess(true);

    // Redirect after animation
    setTimeout(() => {
      router.push("/dashboard");
    }, 1500);
  }

  return (
    <>
      {/* PAGE */}
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] p-4">
        <div className="w-full max-w-md bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8 shadow-2xl">

          <h1 className="text-2xl font-bold text-white text-center mb-6">
            Welcome Back
          </h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              placeholder="Email"
              className="w-full p-3 rounded-lg bg-white/20 border border-white/30 
                       text-white placeholder-gray-200 
                       focus:ring-2 focus:ring-purple-300 outline-none"
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              type="password"
              placeholder="Password"
              className="w-full p-3 rounded-lg bg-white/20 border border-white/30 
                       text-white placeholder-gray-200 
                       focus:ring-2 focus:ring-purple-300 outline-none"
              onChange={(e) => setPassword(e.target.value)}
            />

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-lg font-semibold shadow-lg transition 
                ${loading ? "bg-gray-500 cursor-not-allowed" : "bg-purple-600 hover:bg-purple-700"} 
                text-white`}
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          {error && (
            <p className="text-center mt-4 text-red-300 font-medium">
              {error}
            </p>
          )}

          <div className="mt-6 text-center">
            <p className="text-white/80">
              Don't have an account?{" "}
              <Link
                href="/register"
                className="text-purple-300 underline hover:text-purple-400 transition"
              >
                Create one
              </Link>
            </p>
          </div>

        </div>
      </div>

      {/* SUCCESS ANIMATION MODAL */}
      {showSuccess && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white/10 border border-white/20 p-10 rounded-2xl shadow-xl backdrop-blur-lg text-center">

            {/* Pulsing Check Animation */}
            <div className="flex items-center justify-center mb-4">
              <div className="w-20 h-20 rounded-full bg-green-500/30 border border-green-400 flex items-center justify-center animate-pulse">
                <svg
                  className="w-12 h-12 text-green-300"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            </div>

            <p className="text-white text-lg font-semibold">
              Logging in...
            </p>

            <p className="text-white/70 text-sm mt-2">
              Redirecting to dashboard
            </p>
          </div>
        </div>
      )}
    </>
  );
}
