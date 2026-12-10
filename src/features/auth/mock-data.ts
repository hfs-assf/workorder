/** Sample accounts for mock mode. Only api.ts may import this file. */
import type { UserProfile } from "./types";

type MockAccount = { password: string; user: UserProfile };

/** All passwords are "password". One account per role, to test role-based screens. */
export const MOCK_ACCOUNTS: MockAccount[] = [
  {
    password: "password",
    user: {
      name: "Token",
      workdayId: "10234567",
      phone: "0812 3456 7890",
      role: "user",
      avatarUri: "https://i.pravatar.cc/150?img=12",
      area: { facility: "house", name: "TS 2-Type FM-Blok GG-25" },
    },
  },
  {
    password: "password",
    user: {
      name: "Siti Rahma",
      workdayId: "20000001",
      phone: "0813 1111 2222",
      role: "admin",
      area: { facility: "mess", name: "Mess C6" },
    },
  },
  {
    password: "password",
    user: {
      name: "Andi Pratama",
      workdayId: "90000001",
      phone: "0811 9999 0000",
      role: "system-admin",
      area: { facility: "house", name: "TS 1-Type FM-Blok GG-21" },
    },
  },
];
