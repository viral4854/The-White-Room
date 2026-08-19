const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.progress.updateMany({
    data: { currentPhase: 7 }
  });
  console.log('Successfully updated all users to Phase 7');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
