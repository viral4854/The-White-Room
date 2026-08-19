const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const day = await prisma.day.findFirst({
    where: { dayNumber: 15 },
    include: { tasks: true }
  });
  console.log(JSON.stringify(day, null, 2));
}
main().finally(() => prisma.$disconnect());
