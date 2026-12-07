import { useLoaderData } from "react-router";
import type { LoaderFunctionArgs } from "react-router";

import { authenticate } from "../shopify.server";
import { prisma } from "../db.server";

export async function loader({ request }: LoaderFunctionArgs) {
  const { session } = await authenticate.admin(request);

  const tenant = await prisma.tenant.findUniqueOrThrow({
    where: { shopDomain: session.shop },
  });

  const templates = await prisma.template.findMany({
    where: { tenantId: tenant.id },
    orderBy: { createdAt: "desc" },
  });

  return { templates };
}

export default function Templates() {
  const { templates } = useLoaderData<typeof loader>();

  return (
    <s-page heading="Templates">
      <s-section heading="Message Templates">
        {templates.length > 0 ? (
          <s-unordered-list>
            {templates.map((template: { id: string; name: string; language: string }) => (
              <s-list-item key={template.id}>
                {template.name} ({template.language})
              </s-list-item>
            ))}
          </s-unordered-list>
        ) : (
          <s-paragraph>No templates found.</s-paragraph>
        )}
      </s-section>
    </s-page>
  );
}