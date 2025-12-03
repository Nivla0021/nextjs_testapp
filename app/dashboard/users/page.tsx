import { prisma } from "@/lib/prisma";
import UserTable from "./UserTable";

export default async function UsersPage() {
  const users = await prisma.user.findMany({
    where: { status: 1 },
    select: {
      id: true,
      name: true,
      email: true,
      gender: true,
      civil_status: true,
      birthday: true,
      age: true,
    },
  });

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e]">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl text-white font-bold mb-6 text-center drop-shadow-lg">
          User Management
        </h1>

        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 shadow-2xl">
          <UserTable initialUsers={users} />
        </div>
      </div>
    </div>
  );
}
