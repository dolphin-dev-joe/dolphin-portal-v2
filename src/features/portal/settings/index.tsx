import { useState } from "react";
import { useGetIdentity } from "@refinedev/core";
import { Avatar, Button, Card, Separator, Typography } from "@heroui/react";
import { Icon } from "@iconify/react";
import { authStorage, type AuthUser } from "@lib/authStorage";
import { DefaultAppSelector } from "./DefaultAppSelector";
import { ProfileForm } from "./ProfileForm";

function getInitials(name?: string | null): string {
  if (!name) return "U";
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function ProfileField({ label, value }: { label: string; value?: string }) {
  return (
    <div className="space-y-2">
      <Typography type="body-sm" color="muted" className="font-semibold">
        {label}
      </Typography>
      <Typography type="body" className="rounded-md bg-default p-3">
        {value || "-"}
      </Typography>
    </div>
  );
}

export const Settings = () => {
  const { data: identity, refetch } = useGetIdentity<AuthUser>();
  const [isEditing, setIsEditing] = useState(false);

  const name = identity?.name || "User";

  const handleSaved = (user: AuthUser) => {
    // Keep the token, replace the cached user so the header picks it up.
    authStorage.setUser({ ...identity, ...user });
    void refetch();
    setIsEditing(false);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div>
        <Typography type="h4">Pengaturan Saya</Typography>
        <Typography type="body-sm" color="muted" className="mt-1">
          Kelola akun dan informasi profil Anda.
        </Typography>
      </div>

      <Card className="w-full" variant="secondary">
        <Card.Content className="space-y-6 p-6">
          <div className="flex items-center gap-4">
            <Avatar size="lg" className="ring-2 ring-secondary/30">
              <Avatar.Image src={identity?.image ?? undefined} alt={name} />
              <Avatar.Fallback className="bg-secondary/10 font-semibold text-secondary">
                {getInitials(name)}
              </Avatar.Fallback>
            </Avatar>
            <div className="flex min-w-0 flex-1 flex-col justify-center">
              <Typography type="h6" className="truncate">
                {name}
              </Typography>
              <Typography type="body-sm" color="muted" className="truncate">
                {identity?.email || identity?.username || ""}
              </Typography>
            </div>
            {!isEditing && identity?.id && (
              <Button variant="secondary" onPress={() => setIsEditing(true)}>
                <Icon icon="lucide:pencil" className="h-4 w-4" />
                Edit Profil
              </Button>
            )}
          </div>

          <Separator />

          {isEditing && identity ? (
            <ProfileForm
              user={identity}
              onCancel={() => setIsEditing(false)}
              onSaved={handleSaved}
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <ProfileField label="Nama Lengkap" value={identity?.name} />
              <ProfileField label="Username" value={identity?.username} />
              <ProfileField label="Email" value={identity?.email} />
              <ProfileField label="Role" value={identity?.role} />
            </div>
          )}
        </Card.Content>
      </Card>

      <Card className="w-full" variant="secondary">
        <Card.Header>
          <Card.Title>Preferensi</Card.Title>
          <Card.Description>
            Preferensi aplikasi yang berlaku di seluruh portal.
          </Card.Description>
        </Card.Header>
        <Card.Content className="p-6 pt-0">
          <DefaultAppSelector />
        </Card.Content>
      </Card>
    </div>
  );
};
