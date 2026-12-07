
import { prisma } from "../../db.server";

const CUSTOMER_QUERY = `#graphql
  query CustomersForShopWA($after: String) {
    customers(first: 100, after: $after) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        id
        firstName
        lastName
        email
        phone
        numberOfOrders
        amountSpent {
          amount
          currencyCode
        }
        createdAt
        ordersCount: numberOfOrders
      }
    }
  }
`;

type ShopifyCustomer = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  numberOfOrders: number;
  amountSpent: {
    amount: string;
    currencyCode: string;
  };
};

export async function syncCustomers(
  admin: { graphql: Function },
  tenantId: string
) {
  let cursor: string | null = null;
  let synced = 0;

  while (true) {
    const response = await admin.graphql(
      CUSTOMER_QUERY,
      {
        variables: { after: cursor },
      }
    );

    const result = await response.json();

    if (result.errors) {
      throw new Error("Shopify customer query failed");
    }

    const connection = result.data.customers;

    for (const customer of connection.nodes as ShopifyCustomer[]) {
      await prisma.customer.upsert({
        where: {
          tenantId_shopifyCustomerId: {
            tenantId,
            shopifyCustomerId: customer.id,
          },
        },
        create: {
          tenantId,
          shopifyCustomerId: customer.id,
          firstName: customer.firstName,
          lastName: customer.lastName,
          email: customer.email,
          phone: customer.phone,
          totalOrders: Number(customer.numberOfOrders),
          totalSpent: customer.amountSpent.amount,
          currencyCode: customer.amountSpent.currencyCode,
        },
        update: {
          firstName: customer.firstName,
          lastName: customer.lastName,
          email: customer.email,
          phone: customer.phone,
          totalOrders: Number(customer.numberOfOrders),
          totalSpent: customer.amountSpent.amount,
          currencyCode: customer.amountSpent.currencyCode,
          lastSyncedAt: new Date(),
        },
      });

      synced++;
    }

    if (!connection.pageInfo.hasNextPage) {
      break;
    }

    cursor = connection.pageInfo.endCursor;
  }

  return { synced };
}
