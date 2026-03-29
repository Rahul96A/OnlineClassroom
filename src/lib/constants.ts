export const APP_NAME = "DROANA Classroom";
export const APP_DESCRIPTION =
  "A platform for managing online classrooms and examinations";

export const ROLES = {
  ADMIN: "ADMIN",
  TEACHER: "TEACHER",
  STUDENT: "STUDENT",
} as const;

export const TEST_DIFFICULTY = {
  1: "Very Easy",
  2: "Easy",
  3: "Medium",
  4: "Hard",
  5: "Very Hard",
} as const;

export const ITEMS_PER_PAGE = 20;
export const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001";
