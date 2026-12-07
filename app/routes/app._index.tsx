import { useFetcher, useLoaderData } from "react-router";
import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";

import { authenticate } from "../shopify.server";
import { prisma } from "../db.server";
import { syncCustomers } from "../modules/customers/customer.sync.server";

export async function loader({ request }: LoaderFunctionArgs) {
  const { session } = await authenticate.admin(request);

  const tenant = await prisma.tenant.upsert({
    where: { shopDomain: session.shop },
    create: { shopDomain: session.shop },
    update: {},
  });

  const [
    customerCount,
    repeatCustomers,
    campaignCount,
    templateCount,
  ] = await Promise.all([
    prisma.customer.count({
      where: { tenantId: tenant.id },
    }),
    prisma.customer.count({
      where: {
        tenantId: tenant.id,
        totalOrders: { gte: 2 },
      },
    }),
    prisma.campaign.count({
      where: { tenantId: tenant.id },
    }),
    prisma.template.count({
      where: {
        tenantId: tenant.id,
        status: "APPROVED",
      },
    }),
  ]);

  return {
    shop: session.shop,
    customerCount,
    repeatCustomers,
    campaignCount,
    templateCount,
  };
}

export async function action({ request }: ActionFunctionArgs) {
  const { admin, session } = await authenticate.admin(request);

  const tenant = await prisma.tenant.upsert({
    where: { shopDomain: session.shop },
    create: { shopDomain: session.shop },
    update: {},
  });

  const result = await syncCustomers(admin, tenant.id);

  return {
    success: true,
    synced: result.synced,
  };
}

export default function Dashboard() {
  const data = useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof action>();

  return (
    <s-page heading="ShopWA Dashboard">
      <s-section heading="Store overview">
        <s-paragraph>
          Connected store: {data.shop}
        </s-paragraph>
      </s-section>

      <s-grid gridTemplateColumns="repeat(2, 1fr)" gap="base">
        <s-grid-item>
          <s-section heading="Customers">
            <s-heading>{data.customerCount}</s-heading>
          </s-section>
        </s-grid-item>

        <s-grid-item>
          <s-section heading="Repeat customers">
            <s-heading>{data.repeatCustomers}</s-heading>
          </s-section>
        </s-grid-item>

        <s-grid-item>
          <s-section heading="Campaigns">
            <s-heading>{data.campaignCount}</s-heading>
          </s-section>
        </s-grid-item>

        <s-grid-item>
          <s-section heading="Approved templates">
            <s-heading>{data.templateCount}</s-heading>
          </s-section>
        </s-grid-item>
      </s-grid>

      <s-section heading="Shopify synchronization">
        <s-button
          onClick={() => fetcher.submit({}, { method: "POST" })}
          disabled={fetcher.state !== "idle"}
        >
          {fetcher.state !== "idle"
            ? "Synchronizing..."
            : "Sync customers"}
        </s-button>

        {fetcher.data?.success && (
          <s-banner tone="success">
            Successfully synchronized {fetcher.data.synced} customers.
          </s-banner>
        )}
      </s-section>
    </s-page>
  );
}