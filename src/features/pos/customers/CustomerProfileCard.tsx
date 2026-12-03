import { Button, Card, Chip, Typography, cn } from "@heroui/react";
import { Icon } from "@iconify/react";
import { AlertDialog } from "@components/alert-dialog";
import { useCopyToClipboard } from "@hooks/useCopyToClipboard";
import { formatDateShort } from "@utils/date";
import { CustomerAvatar } from "./CustomerAvatar";
import type { IPosCustomer } from "./interfaces";
import { useRestoreCustomer } from "./useRestoreCustomer";
import { formatPhone, profileWashOf, whatsAppChatUrl } from "./utils";
import { openWhatsAppChat } from "./whatsapp";

function InfoRow({ icon, children }: { icon: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 items-start gap-2 text-sm text-muted">
      <Icon icon={icon} width={16} className="mt-0.5 shrink-0" />
      <span className="min-w-0 wrap-break-word">{children}</span>
    </div>
  );
}

/** Name, contact and actions of one customer, as in the POS detail pane. */
export function CustomerProfileCard({ customer }: { customer: IPosCustomer }) {
  const copy = useCopyToClipboard();
  const { restore, isRestoring } = useRestoreCustomer(customer.id);
  const phone = customer.phone?.trim() ?? "";
  const canChat = !!whatsAppChatUrl(phone);

  return (
    <Card className="overflow-hidden p-0">
      <Card.Content
        className={cn(
          "flex flex-col gap-4 bg-linear-to-b to-transparent p-4 sm:flex-row sm:items-start sm:p-5",
          profileWashOf(customer.name),
        )}
      >
        <CustomerAvatar name={customer.name} size="lg" />

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <Typography type="h4" className="min-w-0 wrap-break-word">
              {customer.name}
            </Typography>
            {customer.isActive ? (
              <Chip size="sm" variant="soft" color="success">
                <Chip.Label>Aktif</Chip.Label>
              </Chip>
            ) : (
              <Chip size="sm" variant="soft" color="danger">
                <Icon icon="mdi:account-off-outline" width={14} />
                <Chip.Label>Dihapus di POS</Chip.Label>
              </Chip>
            )}
          </div>

          <InfoRow icon="mdi:phone-outline">
            {phone ? (
              <span className="inline-flex items-center gap-1">
                <span className="font-medium text-foreground tabular-nums">
                  {formatPhone(phone)}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  isIconOnly
                  aria-label="Salin no. HP"
                  onPress={() => copy(phone, "No. HP disalin")}
                >
                  <Icon icon="mdi:content-copy" width={14} />
                </Button>
              </span>
            ) : (
              "Tanpa no. HP"
            )}
          </InfoRow>
          {customer.address && <InfoRow icon="mdi:map-marker-outline">{customer.address}</InfoRow>}
          <InfoRow icon="mdi:calendar-account-outline">
            Pelanggan sejak {formatDateShort(customer.createdAt)}
          </InfoRow>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col sm:items-stretch">
          {canChat && (
            <Button variant="secondary" onPress={() => openWhatsAppChat(phone)}>
              <Icon icon="mdi:whatsapp" width={18} className="text-success" />
              WhatsApp
            </Button>
          )}
          {phone && (
            <Button
              variant="secondary"
              onPress={() => window.open(`tel:${phone.replace(/[^\d+]/g, "")}`, "_self")}
            >
              <Icon icon="mdi:phone-outline" width={18} />
              Telepon
            </Button>
          )}
        </div>
      </Card.Content>

      {!customer.isActive && (
        <div className="flex flex-col gap-3 border-t border-danger/20 bg-danger/5 p-4 sm:flex-row sm:items-center">
          <Icon icon="mdi:information-outline" width={20} className="shrink-0 text-danger" />
          <Typography type="body-sm" className="flex-1">
            Kasir menghapus pelanggan ini di POS. Riwayat ordernya tetap tersimpan. Pulihkan
            supaya muncul lagi di daftar pelanggan tablet.
          </Typography>
          <AlertDialog
            triggerLabel="Pulihkan"
            triggerContent={
              <>
                <Icon icon="mdi:restore" width={16} />
                Pulihkan
              </>
            }
            triggerVariant="primary"
            triggerSize="md"
            isDisabled={isRestoring}
            status="accent"
            title="Pulihkan pelanggan?"
            description={`${customer.name} akan muncul lagi di daftar pelanggan POS setelah tablet sinkron.`}
            confirmLabel="Pulihkan"
            confirmVariant="primary"
            cancelLabel="Batal"
            onConfirm={restore}
          />
        </div>
      )}
    </Card>
  );
}
