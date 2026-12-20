import { PrismaClient, PriceType } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const count = await prisma.service.count();
  if (count === 0) {
    await prisma.service.createMany({ data: [
      { name: "Компрессорная", category: "Плановые работы (РТО)", standardPrice: 0, increasedPrice: 0, reducedPrice: 0 },
      { name: "Насосная с АС", category: "Плановые работы (РТО)", standardPrice: 0, increasedPrice: 0, reducedPrice: 0 },
      { name: "Насосная с откачкой", category: "Плановые работы (РТО)", standardPrice: 0, increasedPrice: 0, reducedPrice: 0 },
      { name: "Выезд и диагностика (ВИД)", category: "Дополнительные работы", standardPrice: 0, increasedPrice: 0, reducedPrice: 0 },
      { name: "Перезапуск", category: "Дополнительные работы", standardPrice: 0, increasedPrice: 0, reducedPrice: 0 },
      { name: "Монтаж греющего кабеля", category: "Работа с магистралью", standardPrice: 0, increasedPrice: 0, reducedPrice: 0 },
      { name: "Ремонтные работы", category: "Ремонтные работы", standardPrice: 0, increasedPrice: 0, reducedPrice: 0 }
    ]});
  }
  console.log("Seed completed. Prices are placeholders and must be filled from the approved price list.");
}
main().finally(() => prisma.$disconnect());
