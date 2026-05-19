import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ArrowLeft, Download } from "lucide-react";
import jsPDF from "jspdf";

export default function InvoiceDetail() {
  const { id } = useParams<{ id: string }>();
  const [invoice, setInvoice] = useState<any>(null);
  const [plan, setPlan] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const { token } = useAuth();

  useEffect(() => {
    if (token && id) {
      fetch(`/api/invoices/${id}`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => {
          if (!res.ok) throw new Error("Invoice not found or unauthorized");
          return res.json();
        })
        .then(data => {
          setInvoice(data.invoice);
          // Fetch plan details based on invoice.planId
          return fetch("/api/plans");
        })
        .then(res => res.json())
        .then(data => {
          if (invoice) {
            const currentPlan = data.plans?.find((p: any) => p.id === invoice.planId);
            setPlan(currentPlan);
          }
        })
        .catch(err => setError(err.message))
        .finally(() => setIsLoading(false));
    }
  }, [id, token, invoice?.planId]); // Add dependency so that once invoice is loaded, it tries to find the plan

  const handleDownload = () => {
    if (!invoice) return;
    
    const doc = new jsPDF();
    
    doc.setFontSize(22);
    doc.text("SmartBill SaaS", 20, 20);
    
    doc.setFontSize(16);
    doc.text("INVOICE", 20, 35);
    
    doc.setFontSize(12);
    doc.text(`Invoice ID: ${invoice.invoiceId}`, 20, 50);
    doc.text(`Date: ${new Date(invoice.createdAt).toLocaleDateString()}`, 20, 60);
    doc.text(`Status: ${invoice.status}`, 20, 70);
    
    doc.text("---------------------------------------------------------", 20, 85);
    doc.text("Description", 20, 95);
    doc.text("Amount", 150, 95);
    doc.text("---------------------------------------------------------", 20, 105);
    
    doc.text(`Subscription to ${plan ? plan.name : invoice.planId} Plan`, 20, 115);
    doc.text(`$${invoice.amount.toFixed(2)}`, 150, 115);
    
    doc.text("---------------------------------------------------------", 20, 130);
    doc.text("Total:", 120, 140);
    doc.text(`$${invoice.amount.toFixed(2)}`, 150, 140);
    
    doc.save(`invoice_${invoice.invoiceId}.pdf`);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center p-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-bold text-red-600 mb-2">Error</h2>
        <p className="text-gray-600">{error || "Invoice not found"}</p>
        <Link to="/invoices" className="text-blue-600 hover:underline mt-4 inline-block">
          Back to Invoices
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4 pb-4 border-b border-gray-200">
        <Link to="/invoices" className="text-gray-500 hover:text-gray-900 transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          Invoice Details
        </h1>
        <div className="ml-auto">
          <button 
            onClick={handleDownload}
            className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-md font-medium text-sm hover:bg-gray-50 transition"
          >
            <Download className="w-4 h-4" />
            Download PDF
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">SmartBill</h2>
            <p className="text-gray-500 mt-1">contact@smartbill.example.com</p>
          </div>
          <div className="text-right">
            <h2 className="text-2xl font-bold text-gray-900">INVOICE</h2>
            <p className="text-gray-500 mt-1 font-mono">{invoice.invoiceId}</p>
          </div>
        </div>

        <div className="flex justify-between items-start mb-8 py-6 border-y border-gray-100">
          <div>
            <p className="text-sm font-medium text-gray-500 mb-1">Billed To</p>
            <p className="font-medium text-gray-900">User ID: {invoice.userId}</p>
          </div>
          <div className="text-right">
            <div className="mb-4">
              <p className="text-sm font-medium text-gray-500 mb-1">Invoice Date</p>
              <p className="font-medium text-gray-900">{new Date(invoice.createdAt).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Status</p>
              <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                {invoice.status}
              </span>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <table className="min-w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="py-3 text-left text-sm font-medium text-gray-500">Description</th>
                <th className="py-3 text-right text-sm font-medium text-gray-500">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100">
                <td className="py-4 text-sm text-gray-900">
                  Subscription to <span className="font-medium">{plan ? plan.name : invoice.planId}</span> Plan
                </td>
                <td className="py-4 text-right text-sm text-gray-900 font-medium">
                  ${invoice.amount.toFixed(2)}
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td className="py-4 text-right text-base text-gray-900 font-bold" colSpan={1}>Total</td>
                <td className="py-4 text-right text-xl text-gray-900 font-bold">${invoice.amount.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
