import { useLoaderData } from "react-router";
import type { LoaderFunctionArgs } from "react-router";

import { authenticate } from "../shopify.server";
import { prisma } from "../db.server";

export async function loader({ request }: LoaderFunctionArgs) {
  const { session } = await authenticate.admin(request);

  const tenant = await prisma.tenant.findUniqueOrThrow({
    where: { shopDomain: session.shop },
  });

  const customers = await prisma.customer.findMany({
    where: { tenantId: tenant.id },
    orderBy: { createdAt: "desc" },
  });

  return { customers };
}

export default function Customers() {
  const { customers } = useLoaderData<typeof loader>();

  return (
    <s-page heading="Customers">
      <s-section heading="Customer List">
        {customers.length > 0 ? (
          <s-unordered-list>
            {customers.map((customer: { id: string; firstName: string | null; lastName: string | null; email: string | null }) => (
              <s-list-item key={customer.id}>
                {customer.firstName} {customer.lastName} ({customer.email})
              </s-list-item>
            ))}
          </s-unordered-list>
        ) : (
          <s-paragraph>No customers found.</s-paragraph>
        )}
      </s-section>
    </s-page>
  );
}