import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const guestOrders = await prisma.order.findMany({
    where: { customerId: null, guestEmail: { not: null } },
  });

  let linked = 0;
  for (const order of guestOrders) {
    const email = (order.guestEmail || "").toLowerCase();
    if (!email) continue;

    const customer = await prisma.customer.findUnique({ where: { email } });
    if (!customer) continue;

    await prisma.order.update({
      where: { id: order.id },
      data: { customerId: customer.id },
    });
    linked++;
  }

  const remaining = await prisma.order.count({ where: { customerId: null } });
  console.log(`Linked ${linked} orders to customers. Remaining guest orders: ${remaining}`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
