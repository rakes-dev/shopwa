
import { useLoaderData } from "react-router";
import type { LoaderFunctionArgs } from "react-router";

import { authenticate } from "../shopify.server";
import { prisma } from "../db.server";
import { getCustomerSegments } from "../modules/segments/segment.service.server";

export async function loader({ request }: LoaderFunctionArgs) {
  const { session } = await authenticate.admin(request);

  const tenant = await prisma.tenant.findUniqueOrThrow({
    where: { shopDomain: session.shop },
  });

  const segments = await getCustomerSegments(tenant.id);

  return { segments };
}

export default function Segments() {
  const { segments } = useLoaderData<typeof loader>();

  return (
    <s-page heading="Customer Segments">
      <s-section heading="Available audiences">
        {segments.map((segment) => (
          <s-box
            key={segment.key}
            padding="base"
            borderRadius="base"
            borderWidth="base"
          >
            <s-stack direction="inline" alignItems="center">
              <s-text>{segment.name}</s-text>
              <s-badge>{segment.count} customers</s-badge>
            </s-stack>
          </s-box>
        ))}
      </s-section>
    </s-page>
  );
}
