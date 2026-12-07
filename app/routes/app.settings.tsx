
import { useLoaderData } from "react-router";
import type { LoaderFunctionArgs } from "react-router";

import { authenticate } from "../shopify.server";
import { prisma } from "../db.server";
import { getWhatsappConnection } from "../modules/whatsapp/signup.service.server";

export async function loader({ request }: LoaderFunctionArgs) {
  const { session } = await authenticate.admin(request);

  const tenant = await prisma.tenant.findUniqueOrThrow({
    where: { shopDomain: session.shop },
  });

  const whatsapp = await getWhatsappConnection(tenant.id);

  return { whatsapp };
}

export default function Settings() {
  const { whatsapp } = useLoaderData<typeof loader>();

  return (
    <s-page heading="WhatsApp Settings">
      <s-section heading="WhatsApp Business Account">
        {whatsapp.connected ? (
          <>
            <s-badge tone="success">Connected</s-badge>
            <s-paragraph>
              Phone: {whatsapp.phoneNumber}
            </s-paragraph>
          </>
        ) : (
          <>
            <s-badge tone="warning">Not connected</s-badge>
            <s-paragraph>
              Connect your WhatsApp Business Account
              to start managing campaigns.
            </s-paragraph>
            <s-button disabled>
              Embedded Signup — integration pending
            </s-button>
          </>
        )}
      </s-section>
    </s-page>
  );
}
