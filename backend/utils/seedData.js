require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Invoice = require('../models/Invoice');
const RefreshToken = require('../models/RefreshToken');

const sampleInvoices = [
  { invoiceNumber: 'INV-001', date: new Date('2026-01-15'), amount: 1250.00, vendor: 'Acme Corp', description: 'Web hosting services - Q1 2026', status: 'paid' },
  { invoiceNumber: 'INV-002', date: new Date('2026-01-22'), amount: 3400.50, vendor: 'TechFlow Solutions', description: 'Software licenses annual renewal', status: 'paid' },
  { invoiceNumber: 'INV-003', date: new Date('2026-02-05'), amount: 890.00, vendor: 'CloudNet Services', description: 'Cloud infrastructure - February', status: 'paid' },
  { invoiceNumber: 'INV-004', date: new Date('2026-02-14'), amount: 5600.75, vendor: 'DesignPro Agency', description: 'UI/UX redesign project', status: 'pending' },
  { invoiceNumber: 'INV-005', date: new Date('2026-02-28'), amount: 2100.00, vendor: 'DataSync Inc', description: 'Database migration service', status: 'paid' },
  { invoiceNumber: 'INV-006', date: new Date('2026-03-01'), amount: 750.25, vendor: 'PrintHub', description: 'Marketing materials printing', status: 'overdue' },
  { invoiceNumber: 'INV-007', date: new Date('2026-03-10'), amount: 4200.00, vendor: 'SecureIT Solutions', description: 'Security audit and penetration testing', status: 'pending' },
  { invoiceNumber: 'INV-008', date: new Date('2026-03-15'), amount: 1800.00, vendor: 'Acme Corp', description: 'Web hosting services - Q2 2026', status: 'pending' },
  { invoiceNumber: 'INV-009', date: new Date('2026-03-18'), amount: 6500.00, vendor: 'AI Analytics Ltd', description: 'Machine learning model training', status: 'pending' },
  { invoiceNumber: 'INV-010', date: new Date('2026-03-25'), amount: 950.50, vendor: 'FastShip Logistics', description: 'Equipment shipping and handling', status: 'cancelled' },
  { invoiceNumber: 'INV-011', date: new Date('2026-03-26'), amount: 3200.00, vendor: 'TechFlow Solutions', description: 'Custom API integration', status: 'pending' },
  { invoiceNumber: 'INV-012', date: new Date('2026-03-27'), amount: 475.00, vendor: 'Office Supplies Co', description: 'Monthly office supplies', status: 'paid' },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await Promise.all([
      User.deleteMany({}),
      Invoice.deleteMany({}),
      RefreshToken.deleteMany({}),
    ]);
    console.log('Cleared existing data');

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'Admin@123',
      role: 'admin',
    });

    const user = await User.create({
      name: 'John Doe',
      email: 'user@example.com',
      password: 'User@123',
      role: 'user',
    });

    console.log('Created users:');
    console.log(`  Admin: admin@example.com / Admin@123`);
    console.log(`  User:  user@example.com / User@123`);

    const invoicesWithUser = sampleInvoices.map((inv, i) => ({
      ...inv,
      userId: i % 3 === 0 ? admin._id : user._id,
      fileName: `sample-invoice-${inv.invoiceNumber}.pdf`,
      filePath: `/uploads/sample-invoice-${inv.invoiceNumber}.pdf`,
      fileType: 'application/pdf',
    }));

    await Invoice.insertMany(invoicesWithUser);
    console.log(`Created ${invoicesWithUser.length} sample invoices`);

    console.log('\nSeed completed successfully!');
    console.log('\nDatabase: invoice_dashboard');
    console.log('Collections: users, invoices, refreshtokens');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();
