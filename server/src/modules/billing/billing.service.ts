import PDFDocument from 'pdfkit';
import prisma from '../../config/database.js';
import { NotFoundError, ConflictError } from '../../shared/utils/errors.js';
import { buildPaginationMeta, getPagination } from '../../shared/utils/response.js';
import { BillStatus, CustomerStatus, DeliveryStatus } from '@prisma/client';
import { whatsappService } from '../../notifications/whatsapp/whatsapp.service.js';

function countDeliveryDays(morning: boolean, evening: boolean, month: number, year: number): number {
  const daysInMonth = new Date(year, month, 0).getDate();
  let count = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month - 1, d);
    const day = date.getDay();
    if (day !== 0) {
      if (morning) count++;
      if (evening) count++;
    }
  }
  return count;
}

async function getBillingSettings() {
  let settings = await prisma.billingSettings.findFirst();
  if (!settings) {
    settings = await prisma.billingSettings.create({ data: {} });
  }
  return settings;
}

export class BillingService {
  async findAll(query: {
    page?: string;
    limit?: string;
    month?: string;
    year?: string;
    status?: BillStatus;
    customerId?: string;
  }) {
    const { page, limit, skip } = getPagination(query.page, query.limit);
    const where = {
      deletedAt: null,
      ...(query.customerId && { customerId: query.customerId }),
      ...(query.month && { month: parseInt(query.month, 10) }),
      ...(query.year && { year: parseInt(query.year, 10) }),
      ...(query.status && { status: query.status }),
    };
    const [data, total] = await Promise.all([
      prisma.bill.findMany({
        where,
        skip,
        take: limit,
        include: { customer: { select: { id: true, name: true, mobile: true } } },
        orderBy: [{ year: 'desc' }, { month: 'desc' }],
      }),
      prisma.bill.count({ where }),
    ]);
    return { data, pagination: buildPaginationMeta(page, limit, total) };
  }

  async findById(id: string) {
    const bill = await prisma.bill.findFirst({
      where: { id, deletedAt: null },
      include: { customer: true, payments: true },
    });
    if (!bill) throw new NotFoundError('Bill not found');
    return bill;
  }

  async generateForCustomer(customerId: string, month: number, year: number, createdBy?: string) {
    const existing = await prisma.bill.findUnique({ where: { customerId_month_year: { customerId, month, year } } });
    if (existing) throw new ConflictError('Bill already exists for this period');

    const customer = await prisma.customer.findFirst({
      where: { id: customerId, deletedAt: null },
      include: { product: true },
    });
    if (!customer || !customer.product) throw new NotFoundError('Customer or product not found');

    const deliveredCount = await prisma.delivery.count({
      where: {
        customerId,
        status: DeliveryStatus.DELIVERED,
        deliveryDate: {
          gte: new Date(year, month - 1, 1),
          lt: new Date(year, month, 1),
        },
      },
    });

    const deliveryDays = deliveredCount || countDeliveryDays(customer.morningDelivery, customer.eveningDelivery, month, year);
    const unitPrice = customer.product.sellingPrice;
    const quantity = customer.quantity;
    const subtotal = quantity * unitPrice * deliveryDays;

    const settings = await getBillingSettings();
    const gstAmount = settings.gstEnabled ? (subtotal * settings.gstRate) / 100 : 0;
    const total = subtotal + gstAmount;

    const count = await prisma.bill.count();
    const invoiceNumber = `${settings.invoicePrefix}-${year}${String(month).padStart(2, '0')}-${String(count + 1).padStart(5, '0')}`;

    const dueDate = new Date(year, month - 1, settings.billingDay + settings.dueDays);

    return prisma.bill.create({
      data: {
        invoiceNumber,
        customerId,
        month,
        year,
        quantity,
        deliveryDays,
        unitPrice,
        subtotal,
        gstAmount,
        total,
        dueDate,
        status: BillStatus.GENERATED,
        createdBy,
      },
      include: { customer: true },
    });
  }

  async generateMonthly(month: number, year: number, createdBy?: string) {
    const customers = await prisma.customer.findMany({
      where: { deletedAt: null, status: CustomerStatus.ACTIVE },
    });
    const bills = [];
    for (const customer of customers) {
      try {
        const bill = await this.generateForCustomer(customer.id, month, year, createdBy);
        bills.push(bill);
      } catch {
        // Skip if bill already exists
      }
    }
    return bills;
  }

  async generatePdf(id: string): Promise<Buffer> {
    const bill = await this.findById(id);
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const chunks: Buffer[] = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(20).text('INVOICE', { align: 'center' });
      doc.moveDown();
      doc.fontSize(12);
      doc.text(`Invoice #: ${bill.invoiceNumber}`);
      doc.text(`Customer: ${bill.customer.name}`);
      doc.text(`Mobile: ${bill.customer.mobile}`);
      doc.text(`Period: ${bill.month}/${bill.year}`);
      doc.moveDown();
      doc.text(`Quantity: ${bill.quantity} packets/day`);
      doc.text(`Delivery Days: ${bill.deliveryDays}`);
      doc.text(`Unit Price: ₹${bill.unitPrice}`);
      doc.text(`Subtotal: ₹${bill.subtotal.toFixed(2)}`);
      if (bill.gstAmount > 0) doc.text(`GST: ₹${bill.gstAmount.toFixed(2)}`);
      doc.fontSize(14).text(`Total: ₹${bill.total.toFixed(2)}`, { underline: true });
      doc.end();
    });
  }

  async sendInvoice(id: string) {
    const bill = await this.findById(id);
    const pdf = await this.generatePdf(id);
    await whatsappService.sendDocument(bill.customer.mobile, pdf, `${bill.invoiceNumber}.pdf`, `Your milk bill for ${bill.month}/${bill.year}: ₹${bill.total}`);
    return prisma.bill.update({ where: { id }, data: { status: BillStatus.SENT } });
  }
}

export const billingService = new BillingService();
