import InvoiceUpload from '../components/Invoices/InvoiceUpload';

export default function UploadPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Upload Invoice</h1>
        <p className="text-gray-500 mt-1">Upload a PDF or image to extract invoice data automatically</p>
      </div>
      <InvoiceUpload />
    </div>
  );
}
