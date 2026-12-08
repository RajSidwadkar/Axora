import axios from "axios";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useUpdateRole, useUsers } from "@/features/admin/hooks";
import { useAuthStore } from "@/store/authStore";
import type { Role } from "@/types";

const ROLE_OPTIONS: { value: Role; label: Role }[] = [
  { value: "ADMIN", label: "ADMIN" },
  { value: "USER", label: "USER" },
  { value: "VIEWER", label: "VIEWER" },
];

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
}

export default function UsersTable() {
  const { data: users = [], isLoading, isError, error } = useUsers();
  const updateRole = useUpdateRole();
  const currentUser = useAuthStore((state) => state.user);

  function handleRoleChange(userId: number, currentRole: Role, nextRole: string | null) {
    if (!nextRole || nextRole === currentRole) {
      return;
    }

    updateRole.mutate(
      { id: userId, role: nextRole as Role },
      {
        onSuccess: () => {
          toast.success("Role updated");
        },
        onError: (err) => {
          toast.error(getErrorMessage(err, "Failed to update role"));
        },
      },
    );
  }

  if (isLoading) {
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        Loading...
      </p>
    );
  }

  if (isError) {
    return (
      <p className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
        {getErrorMessage(error, "Failed to load users")}
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Role</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((user) => (
          <TableRow key={user.id}>
            <TableCell className="font-medium">{user.name}</TableCell>
            <TableCell className="text-muted-foreground">
              {user.email}
            </TableCell>
            <TableCell>
              <Select
                items={ROLE_OPTIONS}
                value={user.role}
                disabled={user.id === currentUser?.id || updateRole.isPending}
                onValueChange={(value) =>
                  handleRoleChange(user.id, user.role, value)
                }
              >
                <SelectTrigger aria-label={`Role for ${user.name}`} className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
