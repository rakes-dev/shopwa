import { useLoaderData } from "react-router";
import type { LoaderFunctionArgs } from "react-router";

import { authenticate } from "../shopify.server";
import { prisma } from "../db.server";

export async function loader({ request }: LoaderFunctionArgs) {
  const { session } = await authenticate.admin(request);

  const tenant = await prisma.tenant.findUniqueOrThrow({
    where: { shopDomain: session.shop },
  });

  const campaigns = await prisma.campaign.findMany({
    where: { tenantId: tenant.id },
    orderBy: { createdAt: "desc" },
  });

  return { campaigns };
}

export default function Campaigns() {
  const { campaigns } = useLoaderData<typeof loader>();

  return (
    <s-page heading="Campaigns">
      <s-section heading="Campaign List">
        {campaigns.length > 0 ? (
          <s-unordered-list>
            {campaigns.map((campaign: { id: string; name: string; status: string }) => (
              <s-list-item key={campaign.id}>
                {campaign.name} ({campaign.status})
              </s-list-item>
            ))}
          </s-unordered-list>
        ) : (
          <s-paragraph>No campaigns found.</s-paragraph>
        )}
      </s-section>
    </s-page>
  );
}