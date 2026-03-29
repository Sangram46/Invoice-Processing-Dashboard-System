const Invoice = require('../models/Invoice');
const { parsePDF, parseImage } = require('../utils/invoiceParser');
const path = require('path');
const fs = require('fs');

const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg'];

const parseInvoiceFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a file.' });
    }

    let parsedData = { invoiceNumber: null, date: null, amount: null, vendor: null, description: null };

    if (req.file.mimetype === 'application/pdf') {
      parsedData = await parsePDF(req.file.path);
    } else if (IMAGE_TYPES.includes(req.file.mimetype)) {
      parsedData = await parseImage(req.file.path);
    }

    // Clean up the temp file after parsing
    fs.unlink(req.file.path, () => {});

    res.json({ parsedData });
  } catch (error) {
    if (req.file?.path) fs.unlink(req.file.path, () => {});
    next(error);
  }
};

const uploadInvoice = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a file.' });
    }

    let parsedData = { invoiceNumber: null, date: null, amount: null, vendor: null, description: null };

    if (req.file.mimetype === 'application/pdf') {
      parsedData = await parsePDF(req.file.path);
    } else if (IMAGE_TYPES.includes(req.file.mimetype)) {
      parsedData = await parseImage(req.file.path);
    }

    const invoiceData = {
      userId: req.user.id,
      invoiceNumber: req.body.invoiceNumber || parsedData.invoiceNumber || `INV-${Date.now()}`,
      date: req.body.date || parsedData.date || new Date(),
      amount: req.body.amount ? parseFloat(req.body.amount) : parsedData.amount || 0,
      vendor: req.body.vendor || parsedData.vendor || 'Unknown',
      description: req.body.description || parsedData.description || '',
      status: req.body.status || 'pending',
      fileName: req.file.originalname,
      filePath: `/uploads/${req.file.filename}`,
      fileType: req.file.mimetype,
    };

    const invoice = await Invoice.create(invoiceData);

    res.status(201).json({
      message: 'Invoice uploaded successfully.',
      invoice,
      parsedData,
    });
  } catch (error) {
    next(error);
  }
};

const getInvoices = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      status,
      startDate,
      endDate,
      minAmount,
      maxAmount,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    const filter = {};

    if (req.user.role !== 'admin') {
      filter.userId = req.user.id;
    }

    if (search) {
      filter.$or = [
        { invoiceNumber: { $regex: search, $options: 'i' } },
        { vendor: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    if (status) {
      filter.status = status;
    }

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    if (minAmount || maxAmount) {
      filter.amount = {};
      if (minAmount) filter.amount.$gte = parseFloat(minAmount);
      if (maxAmount) filter.amount.$lte = parseFloat(maxAmount);
    }

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const [invoices, total] = await Promise.all([
      Invoice.find(filter)
        .populate('userId', 'name email')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Invoice.countDocuments(filter),
    ]);

    res.json({
      invoices,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

const getInvoiceById = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('userId', 'name email')
      .lean();

    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found.' });
    }

    if (req.user.role !== 'admin' && invoice.userId._id.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    res.json({ invoice });
  } catch (error) {
    next(error);
  }
};

const updateInvoice = async (req, res, next) => {
  try {
    const { invoiceNumber, date, amount, vendor, description, status } = req.body;

    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found.' });
    }

    if (req.user.role !== 'admin' && invoice.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    if (invoiceNumber !== undefined) invoice.invoiceNumber = invoiceNumber;
    if (date !== undefined) invoice.date = date;
    if (amount !== undefined) invoice.amount = parseFloat(amount);
    if (vendor !== undefined) invoice.vendor = vendor;
    if (description !== undefined) invoice.description = description;
    if (status !== undefined) invoice.status = status;

    await invoice.save();

    // Re-fetch with populated userId so frontend gets full user info
    const populated = await Invoice.findById(invoice._id)
      .populate('userId', 'name email')
      .lean();

    res.json({ message: 'Invoice updated successfully.', invoice: populated });
  } catch (error) {
    next(error);
  }
};

const deleteInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found.' });
    }

    if (req.user.role !== 'admin' && invoice.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    const filePath = path.join(__dirname, '..', invoice.filePath);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await Invoice.deleteOne({ _id: invoice._id });

    res.json({ message: 'Invoice deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { parseInvoiceFile, uploadInvoice, getInvoices, getInvoiceById, updateInvoice, deleteInvoice };
