import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { Loader2, Lock, Mail, User } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import AuthLayout from "@/components/layout/AuthLayout";
import { Button } from "@/components/ui/button";
import { register as registerUser } from "@/features/auth/api";
import AuthField from "@/features/auth/components/AuthField";
import { registerSchema, type RegisterForm } from "@/features/auth/schemas";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";

function getPasswordStrength(password: string): {
  score: number;
  label: string;
} {
  if (!password) {
    return { score: 0, label: "" };
  }
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  const resolvedScore = Math.max(1, score);
  const labels = ["", "Weak", "Fair", "Good", "Strong"] as const;
  return { score: resolvedScore, label: labels[resolvedScore] };
}

function PasswordStrengthBar({ password }: { password: string }) {
  const { score, label } = getPasswordStrength(password);
  const activeColors = [
    "",
    "bg-zinc-400",
    "bg-zinc-600",
    "bg-zinc-800",
    "bg-zinc-950",
  ];

  return (
    <div className="space-y-1 pt-1">
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((segment) => (
          <div
            key={segment}
            className={cn(
              "h-1 rounded-full transition-colors",
              score >= segment ? activeColors[score] : "bg-zinc-200",
            )}
          />
        ))}
      </div>
      {label && (
        <p className="text-[11px] font-medium text-zinc-500">
          Strength: {label}
        </p>
      )}
    </div>
  );
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const passwordValue = useWatch({ control, name: "password", defaultValue: "" });

  const mutation = useMutation({
    mutationFn: ({ name, email, password }: RegisterForm) =>
      registerUser({ name, email, password }),
    onSuccess: (data) => {
      setAuth(data.token, data.user);
      toast.success("Account created");
      navigate("/documents");
    },
    onError: (error: unknown) => {
      const message = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(message || "Registration failed");
    },
  });

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Set up your Axora workspace in seconds."
    >
      <form
        onSubmit={handleSubmit((values) => mutation.mutate(values))}
        className="space-y-4"
      >
        <AuthField
          id="name"
          label="Name"
          type="text"
          autoComplete="name"
          placeholder="Alex Morgan"
          icon={User}
          error={errors.name?.message}
          {...register("name")}
        />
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
          autoComplete="new-password"
          placeholder="••••••••"
          icon={Lock}
          error={errors.password?.message}
          {...register("password")}
        >
          <PasswordStrengthBar password={passwordValue} />
        </AuthField>
        <AuthField
          id="confirmPassword"
          label="Confirm password"
          isPassword
          autoComplete="new-password"
          placeholder="••••••••"
          icon={Lock}
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
        <Button
          type="submit"
          className="mt-2 h-10 w-full bg-zinc-950 text-white hover:bg-zinc-800"
          disabled={mutation.isPending}
        >
          {mutation.isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>Creating account...</span>
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </form>

      <div className="mt-6 border-t border-zinc-200/80 pt-5 text-center text-sm text-zinc-500">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-medium text-zinc-950 underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </div>
    </AuthLayout>
  );
}
