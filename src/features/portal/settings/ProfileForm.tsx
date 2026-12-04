import { FormProvider, useForm } from "react-hook-form";
import { useCustomMutation, type HttpError } from "@refinedev/core";
import { Button } from "@heroui/react";
import { TextInput } from "@components/inputs/TextInput";
import type { AuthUser } from "@lib/authStorage";

interface ProfileFormValues {
  name: string;
  username: string;
  email: string;
  currentPassword: string;
  password: string;
  confirmPassword: string;
}

/** PATCH /auth/me answers { data: PublicUser } (missing email/username = ""). */
interface ProfileResponse {
  data: Pick<AuthUser, "id" | "name" | "email" | "username" | "role">;
}

interface ProfileFormProps {
  user: AuthUser;
  onCancel: () => void;
  onSaved: (user: AuthUser) => void;
}

/**
 * Edits the signed-in account through PATCH /auth/me. The API never changes
 * role or active status there, keeps the password when none is sent, and
 * asks for the current password before setting a new one.
 */
export function ProfileForm({ user, onCancel, onSaved }: ProfileFormProps) {
  const methods = useForm<ProfileFormValues>({
    defaultValues: {
      name: user.name ?? "",
      username: user.username ?? "",
      email: user.email ?? "",
      currentPassword: "",
      password: "",
      confirmPassword: "",
    },
  });
  const { mutate: updateProfile, mutation } = useCustomMutation<
    ProfileResponse,
    HttpError
  >();
  const isChangingPassword = !!methods.watch("password");

  const onSubmit = methods.handleSubmit((values) => {
    const payload: Record<string, string> = {
      name: values.name.trim(),
      username: values.username.trim(),
      email: values.email.trim(),
    };
    if (values.password) {
      payload.password = values.password;
      payload.currentPassword = values.currentPassword;
    }

    updateProfile(
      {
        url: "auth/me",
        method: "patch",
        values: payload,
        successNotification: () => ({
          type: "success",
          message: "Profil diperbarui",
          description: "Perubahan profil Anda sudah disimpan.",
        }),
      },
      {
        onSuccess: ({ data }) => {
          onSaved({ ...user, ...data.data });
        },
        onError: (error) => {
          // Map API validation errors (e.g. { email: "..." }) onto the fields.
          Object.entries(error?.errors ?? {}).forEach(([field, message]) => {
            if (!(field in values)) return;
            const text = Array.isArray(message)
              ? message.join(", ")
              : String(message);
            methods.setError(field as keyof ProfileFormValues, {
              type: "server",
              message:
                field === "currentPassword"
                  ? text.includes("incorrect")
                    ? "Password sekarang salah"
                    : "Password sekarang wajib diisi"
                  : text,
            });
          });
        },
      },
    );
  });

  return (
    <FormProvider {...methods}>
      <form onSubmit={onSubmit} noValidate className="space-y-6">
        <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
          <TextInput
            fieldName="name"
            fieldLabel="Nama Lengkap"
            placeholder="Nama Anda"
            isRequired
            additionalRules={{
              maxLength: { value: 255, message: "Maksimal 255 karakter" },
              validate: (v: string) =>
                !!v?.trim() || "Nama Lengkap wajib diisi",
            }}
          />

          <TextInput
            fieldName="username"
            fieldLabel="Username"
            placeholder="mis. budi"
            description="Dipakai untuk masuk. Isi username atau email."
            additionalRules={{
              maxLength: { value: 50, message: "Maksimal 50 karakter" },
              pattern: {
                value: /^[^\s@]*$/,
                message: "Tanpa spasi atau @",
              },
              validate: (v: string, all: Partial<ProfileFormValues>) =>
                !!v?.trim() ||
                !!all.email?.trim() ||
                "Isi username atau email",
            }}
          />

          <TextInput
            fieldName="email"
            fieldLabel="Email"
            placeholder="nama@contoh.com"
            additionalRules={{
              maxLength: { value: 255, message: "Maksimal 255 karakter" },
              pattern: {
                value: /^\s*$|^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\s*$/i,
                message: "Format email tidak valid",
              },
            }}
          />
        </div>

        <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
          <TextInput
            fieldName="password"
            fieldLabel="Password Baru"
            placeholder="Kosongkan jika tidak diganti"
            description="Kosongkan untuk tetap memakai password sekarang."
            isPassword
            additionalRules={{
              minLength: { value: 8, message: "Minimal 8 karakter" },
              maxLength: { value: 72, message: "Maksimal 72 karakter" },
              deps: ["confirmPassword", "currentPassword"],
            }}
          />

          <TextInput
            fieldName="confirmPassword"
            fieldLabel="Konfirmasi Password"
            placeholder="Ulangi password baru"
            isPassword
            additionalRules={{
              validate: (v: string, all: Partial<ProfileFormValues>) =>
                !all.password ||
                v === all.password ||
                "Konfirmasi password tidak cocok",
            }}
          />

          {isChangingPassword && (
            <TextInput
              fieldName="currentPassword"
              fieldLabel="Password Sekarang"
              placeholder="Masukkan password Anda saat ini"
              description="Wajib diisi untuk mengganti password."
              isPassword
              isRequired
              requiredMessage="Password sekarang wajib diisi"
            />
          )}
        </div>

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="tertiary"
            onPress={onCancel}
            isDisabled={mutation.isPending}
          >
            Batal
          </Button>
          <Button type="submit" variant="primary" isPending={mutation.isPending}>
            Simpan
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
