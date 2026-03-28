const express = require('express');
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');
const upload = require('../middleware/upload');
const {
  parseInvoiceFile,
  uploadInvoice,
  getInvoices,
  getInvoiceById,
  updateInvoice,
  deleteInvoice,
} = require('../controllers/invoiceController');

const router = express.Router();

router.use(auth);

router.post('/parse', upload.single('invoice'), parseInvoiceFile);
router.post('/upload', upload.single('invoice'), uploadInvoice);
router.get('/', getInvoices);
router.get('/:id', getInvoiceById);
router.put('/:id', updateInvoice);
router.delete('/:id', roleAuth('admin'), deleteInvoice);

module.exports = router;
