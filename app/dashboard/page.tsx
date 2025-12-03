"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";

// Format birthday (2025-11-28T00:00:00.000Z → November 28, 2025)
function formatBirthday(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function DashboardPage() {
  const router = useRouter();

  type User = {
  id: number;
  name: string;
  email: string;
  gender: string;
  civil_status: string;
  birthday: string;
  age: number;
};

  const [user, setUser] = useState<User | null>(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Fetch user info from API (since this is now client-side)
  useEffect(() => {
    async function loadUser() {
      const res = await fetch("/api/auth/me");
      if (!res.ok) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      setUser(data.user);
    }
    loadUser();
  }, []);

  async function handleLogout() {
    setIsLoggingOut(true);

    await new Promise((resolve) => setTimeout(resolve, 1200)); // animation duration

    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  if (!user)
    return (
      <div className="flex justify-center items-center h-screen text-white">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800 text-white p-6">
      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-8 w-full max-w-2xl shadow-2xl">

        <h1 className="text-3xl font-bold mb-4 text-center">Dashboard</h1>
        <p className="text-center mb-6 text-gray-300">
          Welcome <span className="font-semibold">{user.name}</span>
        </p>

        {/* User Info Card */}
        <div className="bg-black/30 p-6 rounded-xl border border-white/10">
          <h2 className="text-xl font-bold mb-4">User Information</h2>

          <div className="space-y-2">
            <p><strong>Name:</strong> {user.name}</p>
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>Gender:</strong> {user.gender}</p>
            <p><strong>Civil Status:</strong> {user.civil_status}</p>
            <p><strong>Birthday:</strong> {formatBirthday(user.birthday)}</p>
            <p><strong>Age:</strong> {user.age}</p>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-between mt-6">
          <Link
            href="/dashboard/users"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 transition rounded-lg shadow"
          >
            View Users
          </Link>

          <button
            onClick={() => setShowLogoutModal(true)}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 transition rounded-lg shadow"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Logout Modal */}
      <AnimatePresence>
        {showLogoutModal && (
          <motion.div
            className="fixed inset-0 bg-black/50 flex items-center justify-center backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-gray-800 p-6 rounded-2xl border border-white/10 shadow-xl text-center w-80"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
            >
              {!isLoggingOut ? (
                <>
                  <h2 className="text-xl font-bold mb-4">Confirm Logout</h2>
                  <p className="text-gray-300 mb-6">
                    Are you sure you want to log out?
                  </p>

                  <div className="flex gap-4 justify-center">
                    <button
                      onClick={() => setShowLogoutModal(false)}
                      className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleLogout}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg"
                    >
                      Logout
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                  <p className="text-gray-300">Logging out...</p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
