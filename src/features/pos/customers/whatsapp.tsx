import { Icon } from "@iconify/react";
import type { CustomRowActionButton } from "@components/table/types";
import type { IPosCustomer } from "./interfaces";
import { whatsAppChatUrl } from "./utils";

export function openWhatsAppChat(phone?: string | null) {
  const url = whatsAppChatUrl(phone);
  if (url) window.open(url, "_blank", "noopener");
}

/** Row button: opens an empty WhatsApp chat with the customer (as on the POS). */
export const customerWhatsAppAction: CustomRowActionButton<IPosCustomer> = {
  key: "whatsapp",
  label: "WhatsApp",
  ariaLabel: "Chat pelanggan via WhatsApp",
  variant: "secondary",
  icon: <Icon icon="mdi:whatsapp" width={16} className="text-success" />,
  tooltip: "Chat via WhatsApp",
  onPress: (c) => openWhatsAppChat(c.phone),
  isVisible: (c) => !!whatsAppChatUrl(c.phone),
};
