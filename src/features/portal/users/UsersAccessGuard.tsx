import type { ReactNode } from "react";
import { useGetIdentity } from "@refinedev/core";
import { Button, Card, Typography } from "@heroui/react";
import { Icon } from "@iconify/react";
import { useNavigate } from "react-router";
import type { AuthUser } from "@lib/authStorage";
import { canManageUsers } from "./interfaces";

/**
 * Account management is for admins only (the API answers 403 otherwise).
 * Other roles opening /users by URL get a short explanation instead of a
 * failing table.
 */
export function UsersAccessGuard({ children }: { children: ReactNode }) {
  const { data: identity, isLoading } = useGetIdentity<AuthUser>();
  const navigate = useNavigate();

  if (isLoading) return null;
  if (canManageUsers(identity?.role)) return <>{children}</>;

  return (
    <div className="mx-auto max-w-xl p-6">
      <Card variant="secondary">
        <Card.Content className="flex flex-col items-center gap-3 p-8 text-center">
          <Icon icon="lucide:shield-alert" className="h-10 w-10 text-muted" />
          <Typography type="h6">Akses khusus admin</Typography>
          <Typography type="body-sm" color="muted">
            Hanya admin yang dapat mengelola pengguna. Anda tetap bisa mengubah
            profil sendiri di halaman Pengaturan.
          </Typography>
          <Button variant="secondary" onPress={() => navigate("/settings")}>
            Buka Pengaturan
          </Button>
        </Card.Content>
      </Card>
    </div>
  );
}
