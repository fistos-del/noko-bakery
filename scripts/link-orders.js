const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

(async () => {
  const guestOrders = await prisma.order.findMany({
    where: { customerId: null, guestEmail: { not: null } },
  });
  let linked = 0;
  for (const order of guestOrders) {
    const email = (order.guestEmail || "").toLowerCase();
    if (!email) continue;
    const customer = await prisma.customer.findUnique({ where: { email } });
    if (!customer) continue;
    await prisma.order.update({ where: { id: order.id }, data: { customerId: customer.id } });
    linked++;
  }
  console.log(`Linked ${linked} orders.`);
  await prisma.$disconnect();
})();
