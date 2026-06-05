import bcrypt from 'bcryptjs';
import { PrismaClient, Role, CustomerStatus, DeliverySlot, DeliveryStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  await prisma.billingSettings.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      gstEnabled: true,
      gstRate: 5,
      billingDay: 1,
      dueDays: 7,
      invoicePrefix: 'MILK',
    },
  });

  const ownerHash = await bcrypt.hash('Owner@123', 12);
  const workerHash = await bcrypt.hash('Worker@123', 12);
  const customerHash = await bcrypt.hash('Customer@123', 12);

  const owner = await prisma.user.upsert({
    where: { mobile: '9999999999' },
    update: {},
    create: {
      name: 'Rajesh Kumar',
      mobile: '9999999999',
      email: 'owner@milkapp.com',
      passwordHash: ownerHash,
      role: Role.OWNER,
    },
  });

  const workerUser = await prisma.user.upsert({
    where: { mobile: '8888888888' },
    update: {},
    create: {
      name: 'Suresh Patel',
      mobile: '8888888888',
      passwordHash: workerHash,
      role: Role.WORKER,
      createdBy: owner.id,
    },
  });

  const customerUser = await prisma.user.upsert({
    where: { mobile: '7777777777' },
    update: {},
    create: {
      name: 'Amit Shah',
      mobile: '7777777777',
      passwordHash: customerHash,
      role: Role.CUSTOMER,
      createdBy: owner.id,
    },
  });

  const route1 = await prisma.deliveryRoute.upsert({
    where: { id: '10000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '10000000-0000-0000-0000-000000000001',
      name: 'Route A - Andheri West',
      area: 'Andheri West',
      description: 'Covering Lokhandwala to Versova',
      createdBy: owner.id,
    },
  });

  const route2 = await prisma.deliveryRoute.upsert({
    where: { id: '10000000-0000-0000-0000-000000000002' },
    update: {},
    create: {
      id: '10000000-0000-0000-0000-000000000002',
      name: 'Route B - Bandra',
      area: 'Bandra',
      description: 'Covering Bandra West and Khar',
      createdBy: owner.id,
    },
  });

  const products = await Promise.all([
    prisma.product.upsert({
      where: { id: '20000000-0000-0000-0000-000000000001' },
      update: {},
      create: {
        id: '20000000-0000-0000-0000-000000000001',
        name: 'Amul Taaza 500ml',
        brand: 'Amul',
        packetSize: '500ml',
        purchasePrice: 22,
        sellingPrice: 28,
        stock: 500,
        lowStockThreshold: 50,
        createdBy: owner.id,
      },
    }),
    prisma.product.upsert({
      where: { id: '20000000-0000-0000-0000-000000000002' },
      update: {},
      create: {
        id: '20000000-0000-0000-0000-000000000002',
        name: 'Amul Gold 1L',
        brand: 'Amul',
        packetSize: '1L',
        purchasePrice: 58,
        sellingPrice: 68,
        stock: 300,
        lowStockThreshold: 30,
        createdBy: owner.id,
      },
    }),
    prisma.product.upsert({
      where: { id: '20000000-0000-0000-0000-000000000003' },
      update: {},
      create: {
        id: '20000000-0000-0000-0000-000000000003',
        name: 'Gokul 500ml',
        brand: 'Gokul',
        packetSize: '500ml',
        purchasePrice: 20,
        sellingPrice: 26,
        stock: 200,
        lowStockThreshold: 40,
        createdBy: owner.id,
      },
    }),
    prisma.product.upsert({
      where: { id: '20000000-0000-0000-0000-000000000004' },
      update: {},
      create: {
        id: '20000000-0000-0000-0000-000000000004',
        name: 'Gokul 1L',
        brand: 'Gokul',
        packetSize: '1L',
        purchasePrice: 52,
        sellingPrice: 62,
        stock: 150,
        lowStockThreshold: 25,
        createdBy: owner.id,
      },
    }),
  ]);

  const vendor = await prisma.vendor.upsert({
    where: { id: '30000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '30000000-0000-0000-0000-000000000001',
      name: 'Amul Distributor Mumbai',
      contactNumber: '9876543210',
      address: 'Andheri East, Mumbai',
      milkBrands: ['Amul'],
      paymentTerms: 'Net 15 days',
      createdBy: owner.id,
    },
  });

  const worker = await prisma.worker.upsert({
    where: { userId: workerUser.id },
    update: {},
    create: {
      userId: workerUser.id,
      address: 'Andheri West, Mumbai',
      joiningDate: new Date('2024-01-15'),
      salary: 15000,
      routeId: route1.id,
      createdBy: owner.id,
    },
  });

  const customers = await Promise.all([
    prisma.customer.upsert({
      where: { mobile: '7777777777' },
      update: {},
      create: {
        userId: customerUser.id,
        name: 'Amit Shah',
        mobile: '7777777777',
        address: 'Flat 302, Sunshine Apartments, Lokhandwala',
        area: 'Andheri West',
        routeId: route1.id,
        productId: products[0].id,
        quantity: 2,
        morningDelivery: true,
        eveningDelivery: false,
        status: CustomerStatus.ACTIVE,
        createdBy: owner.id,
      },
    }),
    prisma.customer.upsert({
      where: { mobile: '6666666666' },
      update: {},
      create: {
        name: 'Priya Mehta',
        mobile: '6666666666',
        address: 'B-12, Green Valley, Versova',
        area: 'Andheri West',
        routeId: route1.id,
        productId: products[1].id,
        quantity: 1,
        morningDelivery: true,
        eveningDelivery: true,
        status: CustomerStatus.ACTIVE,
        createdBy: owner.id,
      },
    }),
    prisma.customer.upsert({
      where: { mobile: '5555555555' },
      update: {},
      create: {
        name: 'Vikram Singh',
        mobile: '5555555555',
        address: '14th Road, Bandra West',
        area: 'Bandra',
        routeId: route2.id,
        productId: products[2].id,
        quantity: 3,
        morningDelivery: true,
        eveningDelivery: false,
        status: CustomerStatus.ACTIVE,
        createdBy: owner.id,
      },
    }),
  ]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (const customer of customers) {
    await prisma.delivery.upsert({
      where: { id: `40000000-0000-0000-0000-${customer.mobile.slice(-12).padStart(12, '0')}` },
      update: {},
      create: {
        id: `40000000-0000-0000-0000-${customer.mobile.slice(-12).padStart(12, '0')}`,
        customerId: customer.id,
        workerId: worker.id,
        routeId: customer.routeId,
        productId: customer.productId,
        quantity: customer.quantity,
        slot: DeliverySlot.MORNING,
        status: DeliveryStatus.PENDING,
        deliveryDate: today,
        createdBy: owner.id,
      },
    });
  }

  await prisma.expense.createMany({
    data: [
      { category: 'FUEL', amount: 2500, description: 'Fuel for delivery van', createdBy: owner.id },
      { category: 'VEHICLE_MAINTENANCE', amount: 5000, description: 'Van service', createdBy: owner.id },
    ],
    skipDuplicates: true,
  });

  console.log('Seed completed!');
  console.log('Demo credentials:');
  console.log('  Owner:    9999999999 / Owner@123');
  console.log('  Worker:   8888888888 / Worker@123');
  console.log('  Customer: 7777777777 / Customer@123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
