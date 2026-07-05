import { createServerFn } from "@tanstack/react-start";

const MOCK_ADMIN_USERS_KEY = "au-mock-admin-users";
const defaultUsers = [
  {
    id: "mock-user-uuid-123",
    email: "admin@example.com",
    fullName: "System Admin",
    createdAt: new Date().toISOString(),
    roles: ["super_admin", "admin"],
  },
  {
    id: "mock-user-uuid-456",
    email: "hr@example.com",
    fullName: "HR Manager",
    createdAt: new Date().toISOString(),
    roles: ["hr_manager"],
  }
];

const getMockUsers = () => {
  if (typeof window === "undefined") return defaultUsers;
  const data = localStorage.getItem(MOCK_ADMIN_USERS_KEY);
  if (data) {
    try {
      return JSON.parse(data);
    } catch {
      return defaultUsers;
    }
  }
  localStorage.setItem(MOCK_ADMIN_USERS_KEY, JSON.stringify(defaultUsers));
  return defaultUsers;
};

const saveMockUsers = (users: any[]) => {
  localStorage.setItem(MOCK_ADMIN_USERS_KEY, JSON.stringify(users));
};

export const createAdminUser = createServerFn({ method: "POST" })
  .handler(async ({ data }: { data: any }) => {
    const users = getMockUsers();
    const newUser = {
      id: "mock-user-" + Math.random().toString(36).substring(2, 9),
      email: data.email,
      fullName: data.fullName,
      createdAt: new Date().toISOString(),
      roles: [data.role],
    };
    users.push(newUser);
    saveMockUsers(users);
    return newUser;
  });

export const listAdminUsers = createServerFn({ method: "GET" })
  .handler(async () => {
    return getMockUsers();
  });
