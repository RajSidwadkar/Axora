import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { Loader2, Lock, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import AuthLayout from "@/components/layout/AuthLayout";
import { Button } from "@/components/ui/button";
import { login } from "@/features/auth/api";
import AuthField from "@/features/auth/components/AuthField";
import { loginSchema, type LoginForm } from "@/features/auth/schemas";
import { useAuthStore } from "@/store/authStore";

export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      setAuth(data.token, data.user);
      navigate("/dashboard");
    },
    onError: (error: unknown) => {
      const message = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(message || "Login failed");
    },
  });

  return (
    <AuthLayout
      title="Sign in to Axora"
      subtitle="Welcome back. Enter your credentials to continue."
    >
      <form
        onSubmit={handleSubmit((values) => mutation.mutate(values))}
        className="space-y-4"
      >
        <AuthField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          icon={Mail}
          error={errors.email?.message}
          {...register("email")}
        />
        <AuthField
          id="password"
          label="Password"
          isPassword
          autoComplete="current-password"
          placeholder="••••••••"
          icon={Lock}
          error={errors.password?.message}
          labelRight={
            <button
              type="button"
              onClick={() =>
                toast.info(
                  "Contact your workspace administrator to reset your password.",
                )
              }
              className="text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-950"
            >
              Forgot password?
            </button>
          }
          {...register("password")}
        />
        <Button
          type="submit"
          className="mt-2 h-10 w-full bg-zinc-950 text-white hover:bg-zinc-800"
          disabled={mutation.isPending}
        >
          {mutation.isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>Signing in...</span>
            </>
          ) : (
            "Sign in"
          )}
        </Button>
      </form>

      <div className="mt-6 border-t border-zinc-200/80 pt-5 text-center text-sm text-zinc-500">
        Don&apos;t have an account?{" "}
        <Link
          to="/register"
          className="font-medium text-zinc-950 underline-offset-4 hover:underline"
        >
          Register
        </Link>
      </div>
    </AuthLayout>
  );
}
