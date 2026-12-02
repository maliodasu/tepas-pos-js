import { prisma } from '../src/db.js';

async function main() {
  const existing = await prisma.category.count();
  if (existing > 0) {
    console.log('Data demo sudah ada.');
    return;
  }

  const catCoffee = await prisma.category.create({ data: { name: 'Signature Coffee' } });
  const catNonCoffee = await prisma.category.create({ data: { name: 'Non-Coffee' } });
  const catPastry = await prisma.category.create({ data: { name: 'Pastry & Bakery' } });

  const modTemp = await prisma.modifierGroup.create({
    data: {
      name: 'Suhu (Temperature)',
      required: true,
      multiple: false,
      modifiers: {
        create: [
          { name: 'Ice', extraPrice: 0 },
          { name: 'Hot', extraPrice: 0 }
        ]
      }
    }
  });

  const modSugar = await prisma.modifierGroup.create({
    data: {
      name: 'Gula (Sweetness)',
      required: true,
      multiple: false,
      modifiers: {
        create: [
          { name: 'Normal Sugar', extraPrice: 0 },
          { name: 'Less Sugar', extraPrice: 0 },
          { name: 'No Sugar', extraPrice: 0 }
        ]
      }
    }
  });

  const modAddons = await prisma.modifierGroup.create({
    data: {
      name: 'Tambahan (Add-Ons)',
      required: false,
      multiple: true,
      modifiers: {
        create: [
          { name: 'Oat Milk', extraPrice: 6000 },
          { name: 'Extra Espresso Shot', extraPrice: 5000 },
          { name: 'Caramel Drizzle', extraPrice: 4000 }
        ]
      }
    }
  });

  const coffeeMods = { connect: [{ id: modTemp.id }, { id: modSugar.id }, { id: modAddons.id }] };

  await prisma.product.create({
    data: { name: 'Kopi Susu Gula Aren', price: 22000, categoryId: catCoffee.id, modifierGroups: coffeeMods }
  });
  await prisma.product.create({
    data: { name: 'Americano', price: 18000, categoryId: catCoffee.id, modifierGroups: coffeeMods }
  });
  await prisma.product.create({
    data: { name: 'Caffe Latte', price: 25000, categoryId: catCoffee.id, modifierGroups: coffeeMods }
  });
  await prisma.product.create({
    data: {
      name: 'Matcha Latte',
      price: 26000,
      categoryId: catNonCoffee.id,
      modifierGroups: { connect: [{ id: modTemp.id }, { id: modSugar.id }] }
    }
  });
  await prisma.product.create({
    data: { name: 'Butter Croissant', price: 20000, categoryId: catPastry.id }
  });

  console.log('Seed data Coffee Shop berhasil dibuat!');
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());
