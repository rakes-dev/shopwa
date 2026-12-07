
import { prisma } from "../../db.server";

export async function getWhatsappConnection(tenantId: string) {
  const account = await prisma.whatsappAccount.findUnique({
    where: { tenantId },
    select: {
      id: true,
      wabaId: true,
      phoneNumberId: true,
      displayPhone: true,
      connected: true,
    },
  });

  if (!account) {
    return {
      connected: false,
      phoneNumber: null,
    };
  }

  return {
    connected: account.connected,
    phoneNumber: account.displayPhone,
    wabaId: account.wabaId,
  };
}
