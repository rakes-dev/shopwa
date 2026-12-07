
import { prisma } from "../../db.server";
import { campaignQueue } from "../../jobs/queue.server";

export async function queueCampaign(
  tenantId: string,
  campaignId: string
) {
  const campaign = await prisma.campaign.findFirst({
    where: {
      id: campaignId,
      tenantId,
      status: "DRAFT",
    },
  });

  if (!campaign) {
    throw new Error("Campaign not found or unavailable");
  }

  await campaignQueue.add(
    "prepare-campaign",
    {
      tenantId,
      campaignId,
    },
    {
      jobId: `campaign-${campaignId}`,
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 5000,
      },
    }
  );

  await prisma.campaign.update({
    where: { id: campaignId },
    data: { status: "QUEUED" },
  });

  return { queued: true };
}
