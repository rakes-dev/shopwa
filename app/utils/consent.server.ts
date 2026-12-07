
import { prisma } from "../db.server";

export async function isMarketingEligible(
  tenantId: string,
  customerId: string
) {
  const latestConsent = await prisma.customerConsent.findFirst({
    where: {
      tenantId,
      customerId,
      purpose: "WHATSAPP_MARKETING",
    },
    orderBy: {
      recordedAt: "desc",
    },
  });

  return latestConsent?.status === "OPTED_IN";
}
