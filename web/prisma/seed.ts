// Creates the single tournament and its three categories. Safe to run again.
import { PrismaClient, CategoryName } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.tournament.findFirst();
  const tournament =
    existing ??
    (await prisma.tournament.create({
      data: {
        name: "Aviyan Bay Cup 2027",
        year: 2027,
        startDate: new Date("2027-03-06T00:00:00-08:00"),
        endDate: new Date("2027-03-07T23:59:00-08:00"),
        regCloseAt: new Date("2027-02-21T23:59:00-08:00"),
        venue: "MLK Soccer Field, Richmond, CA",
      },
    }));

  const categories: { name: CategoryName; minAge: number | null }[] = [
    { name: CategoryName.OPEN, minAge: null },
    { name: CategoryName.AGE_35_PLUS, minAge: 35 },
    { name: CategoryName.AGE_40_PLUS, minAge: 40 },
  ];
  for (const c of categories) {
    await prisma.category.upsert({
      where: { tournamentId_name: { tournamentId: tournament.id, name: c.name } },
      update: { minAge: c.minAge },
      create: { tournamentId: tournament.id, name: c.name, minAge: c.minAge },
    });
  }
  console.log("Seeded tournament and categories.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
