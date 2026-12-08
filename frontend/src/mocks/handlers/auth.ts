import { http, HttpResponse } from "msw";
import type { AuthResponse, User } from "@/types";

interface LoginBody {
  email: string;
  password: string;
}

interface RegisterBody {
  name: string;
  email: string;
  password: string;
}

export const authHandlers = [
  http.post<never, LoginBody>("/api/auth/login", async ({ request }) => {
    const { email, password } = await request.json();

    if (password === "wrong123") {
      return HttpResponse.json(
        { message: "Invalid email or password" },
        { status: 401 },
      );
    }

    const user: User = {
      id: 1,
      name: email.split("@")[0] || email,
      email,
      role: email.toLowerCase().includes("admin") ? "ADMIN" : "USER",
    };

    const body: AuthResponse = {
      token: "mock-token",
      user,
    };

    return HttpResponse.json(body);
  }),

  http.post<never, RegisterBody>("/api/auth/register", async ({ request }) => {
    const { name, email } = await request.json();

    const user: User = {
      id: 1,
      name,
      email,
      role: "USER",
    };

    const body: AuthResponse = {
      token: "mock-token",
      user,
    };

    return HttpResponse.json(body);
  }),
];
