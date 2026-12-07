
import { prisma } from "../../db.server";

export async function getCustomerSegments(tenantId: string) {
  const definitions = [
    {
      key: "all",
      name: "All customers",
      where: {},
    },
    {
      key: "first_purchase",
      name: "Purchased once",
      where: { totalOrders: 1 },
    },
    {
      key: "repeat",
      name: "Repeat buyers",
      where: { totalOrders: { gte: 2 } },
    },
    {
      key: "loyal",
      name: "Loyal customers",
      where: { totalOrders: { gte: 5 } },
    },
    {
      key: "high_value",
      name: "High-value customers",
      where: { totalSpent: { gte: 10000 } },
    },
  ];

  return Promise.all(
    definitions.map(async (segment) => ({
      key: segment.key,
      name: segment.name,
      count: await prisma.customer.count({
        where: {
          tenantId,
          ...segment.where,
        },
      }),
    }))
  );
}
