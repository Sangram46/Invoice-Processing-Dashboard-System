const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const sampleDir = path.join(__dirname, '..', 'sample');
if (!fs.existsSync(sampleDir)) {
  fs.mkdirSync(sampleDir, { recursive: true });
}

function generateInvoicePDF(invoiceData, filePath) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // Header
    doc.fontSize(24).font('Helvetica-Bold').text(invoiceData.company, 50, 50);
    doc.fontSize(10).font('Helvetica')
      .text('123 Business Avenue', 50, 80)
      .text('New York, NY 10001', 50, 95)
      .text('Phone: (555) 123-4567', 50, 110)
      .text('Email: billing@company.com', 50, 125);

    // Invoice title
    doc.fontSize(28).font('Helvetica-Bold')
      .fillColor('#2563EB')
      .text('INVOICE', 400, 50, { align: 'right' });

    doc.fillColor('#000000');

    // Invoice details
    doc.fontSize(10).font('Helvetica-Bold').text('Invoice Number:', 400, 95);
    doc.font('Helvetica').text(invoiceData.invoiceNumber, 500, 95);

    doc.font('Helvetica-Bold').text('Date:', 400, 112);
    doc.font('Helvetica').text(invoiceData.date, 500, 112);

    doc.font('Helvetica-Bold').text('Due Date:', 400, 129);
    doc.font('Helvetica').text(invoiceData.dueDate, 500, 129);

    // Separator
    doc.moveTo(50, 160).lineTo(545, 160).stroke('#2563EB');

    // Bill To
    doc.fontSize(11).font('Helvetica-Bold').text('Bill To:', 50, 175);
    doc.fontSize(10).font('Helvetica')
      .text(invoiceData.billTo.name, 50, 192)
      .text(invoiceData.billTo.address, 50, 207)
      .text(invoiceData.billTo.city, 50, 222)
      .text(invoiceData.billTo.email, 50, 237);

    // Table Header
    const tableTop = 275;
    doc.fillColor('#2563EB')
      .rect(50, tableTop, 495, 25)
      .fill();

    doc.fillColor('#FFFFFF').fontSize(10).font('Helvetica-Bold');
    doc.text('#', 60, tableTop + 7, { width: 30 });
    doc.text('Description', 100, tableTop + 7, { width: 230 });
    doc.text('Qty', 340, tableTop + 7, { width: 40, align: 'center' });
    doc.text('Rate', 390, tableTop + 7, { width: 70, align: 'right' });
    doc.text('Amount', 470, tableTop + 7, { width: 70, align: 'right' });

    // Table Rows
    doc.fillColor('#000000').font('Helvetica');
    let yPos = tableTop + 30;
    let subtotal = 0;

    invoiceData.items.forEach((item, i) => {
      const amount = item.qty * item.rate;
      subtotal += amount;

      if (i % 2 === 0) {
        doc.fillColor('#F3F4F6').rect(50, yPos - 3, 495, 22).fill();
      }

      doc.fillColor('#000000').fontSize(9);
      doc.text(String(i + 1), 60, yPos, { width: 30 });
      doc.text(item.description, 100, yPos, { width: 230 });
      doc.text(String(item.qty), 340, yPos, { width: 40, align: 'center' });
      doc.text(`$${item.rate.toFixed(2)}`, 390, yPos, { width: 70, align: 'right' });
      doc.text(`$${amount.toFixed(2)}`, 470, yPos, { width: 70, align: 'right' });

      yPos += 22;
    });

    // Totals
    yPos += 15;
    doc.moveTo(350, yPos).lineTo(545, yPos).stroke('#E5E7EB');

    yPos += 10;
    const tax = subtotal * 0.1;
    const total = subtotal + tax;

    doc.font('Helvetica').fontSize(10);
    doc.text('Subtotal:', 370, yPos, { width: 90, align: 'right' });
    doc.text(`$${subtotal.toFixed(2)}`, 470, yPos, { width: 70, align: 'right' });

    yPos += 20;
    doc.text('Tax (10%):', 370, yPos, { width: 90, align: 'right' });
    doc.text(`$${tax.toFixed(2)}`, 470, yPos, { width: 70, align: 'right' });

    yPos += 25;
    doc.fillColor('#2563EB').rect(350, yPos - 5, 195, 28).fill();
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(12);
    doc.text('Total:', 370, yPos, { width: 90, align: 'right' });
    doc.text(`$${total.toFixed(2)}`, 470, yPos, { width: 70, align: 'right' });

    // Footer
    doc.fillColor('#6B7280').fontSize(9).font('Helvetica');
    doc.text('Thank you for your business!', 50, 700, { align: 'center', width: 495 });
    doc.text('Payment is due within 30 days of the invoice date.', 50, 715, { align: 'center', width: 495 });

    doc.end();
    stream.on('finish', resolve);
    stream.on('error', reject);
  });
}

async function generateSamples() {
  const invoices = [
    {
      company: 'Acme Corp',
      invoiceNumber: 'INV-2026-001',
      date: 'March 15, 2026',
      dueDate: 'April 14, 2026',
      billTo: {
        name: 'TechStart Inc.',
        address: '456 Innovation Drive',
        city: 'San Francisco, CA 94102',
        email: 'accounts@techstart.com',
      },
      items: [
        { description: 'Web Application Development', qty: 40, rate: 150 },
        { description: 'UI/UX Design Services', qty: 20, rate: 120 },
        { description: 'Server Setup & Configuration', qty: 8, rate: 175 },
        { description: 'Quality Assurance Testing', qty: 16, rate: 95 },
      ],
    },
    {
      company: 'TechFlow Solutions',
      invoiceNumber: 'INV-2026-002',
      date: 'March 20, 2026',
      dueDate: 'April 19, 2026',
      billTo: {
        name: 'Global Media Corp',
        address: '789 Media Blvd',
        city: 'Los Angeles, CA 90001',
        email: 'finance@globalmedia.com',
      },
      items: [
        { description: 'Cloud Infrastructure Setup', qty: 1, rate: 2500 },
        { description: 'Data Migration Services', qty: 1, rate: 1800 },
        { description: 'Monthly Maintenance (3 months)', qty: 3, rate: 500 },
        { description: 'Staff Training Session', qty: 2, rate: 350 },
      ],
    },
    {
      company: 'DesignPro Agency',
      invoiceNumber: 'INV-2026-003',
      date: 'March 25, 2026',
      dueDate: 'April 24, 2026',
      billTo: {
        name: 'StartUp Dynamics',
        address: '321 Venture Lane',
        city: 'Austin, TX 73301',
        email: 'billing@startupdynamics.io',
      },
      items: [
        { description: 'Brand Identity Package', qty: 1, rate: 3500 },
        { description: 'Website Redesign (5 pages)', qty: 5, rate: 800 },
        { description: 'Social Media Kit', qty: 1, rate: 1200 },
        { description: 'Print Marketing Collateral', qty: 1, rate: 650 },
      ],
    },
  ];

  console.log('Generating sample PDF invoices...\n');

  for (const inv of invoices) {
    const filename = `Sample_Invoice_${inv.invoiceNumber.replace(/[^A-Z0-9-]/gi, '_')}.pdf`;
    const filePath = path.join(sampleDir, filename);
    await generateInvoicePDF(inv, filePath);
    console.log(`Created: sample/${filename}`);
  }

  console.log('\nAll sample PDFs generated in the "sample" folder.');
  console.log('You can upload these PDFs through the dashboard to test the parsing feature.');
}

generateSamples().catch(console.error);
