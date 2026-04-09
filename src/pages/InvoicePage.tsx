/**
 * InvoicePage — Invoice/Quotation view with PDF download, share, and PAID watermark.
 * Professional layout for VIDYUT B2B Commerce.
 */
import { useParams, Link } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { Printer, Download, Share2, ArrowLeft, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCallback, useRef } from 'react';

const InvoicePage = () => {
  const { billId } = useParams();
  const { bills } = useCart();
  const bill = bills.find(b => b.id === billId);
  const billRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => window.print();

  const handleDownloadPDF = useCallback(async () => {
    if (!billRef.current) return;
    try {
      const { default: html2canvas } = await import('html2canvas');
      const { default: jsPDF } = await import('jspdf');
      const canvas = await html2canvas(billRef.current, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${bill?.billNumber || 'document'}.pdf`);
    } catch { window.print(); }
  }, [bill]);

  const handleShare = useCallback(async () => {
    if (!billRef.current || !bill) return;
    try {
      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(billRef.current, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        const file = new File([blob], `${bill.billNumber}.png`, { type: 'image/png' });
        if (navigator.share && navigator.canShare({ files: [file] })) {
          await navigator.share({ title: `${bill.type === 'quotation' ? 'Quotation' : 'Invoice'} ${bill.billNumber}`, files: [file] });
        } else {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url; a.download = `${bill.billNumber}.png`; a.click();
          URL.revokeObjectURL(url);
        }
      }, 'image/png');
    } catch { handleDownloadPDF(); }
  }, [bill, handleDownloadPDF]);

  if (!bill) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <p className="text-muted-foreground mb-4">Document not found</p>
        <Link to="/admin"><Button>Go to Dashboard</Button></Link>
      </div>
    );
  }

  const isQuotation = bill.type === 'quotation';
  const isPaid = bill.paymentStatus === 'Paid';
  const serviceItems = bill.serviceItems || [];
  let rowNum = 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-4">
        {/* Actions */}
        <div className="flex items-center justify-between mb-6 print:hidden">
          <div className="flex items-center gap-2">
            <Link to="/admin/billing" className="p-2 rounded-lg hover:bg-secondary"><ArrowLeft className="h-4 w-4" /></Link>
            <h1 className="text-sm font-medium text-foreground">{isQuotation ? 'Quotation' : 'Invoice'}</h1>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleShare} variant="outline" size="sm" className="text-xs"><Share2 className="mr-1.5 h-3.5 w-3.5" /> Share</Button>
            <Button onClick={handleDownloadPDF} variant="outline" size="sm" className="text-xs"><Download className="mr-1.5 h-3.5 w-3.5" /> PDF</Button>
            <Button onClick={handlePrint} variant="outline" size="sm" className="text-xs"><Printer className="mr-1.5 h-3.5 w-3.5" /> Print</Button>
          </div>
        </div>

        {/* Document content */}
        <div ref={billRef} className="bg-white text-gray-900 rounded-lg border p-6 print:border-0 print:shadow-none relative overflow-hidden">
          {/* PAID Watermark */}
          {isPaid && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
              <div className="text-green-500/15 text-8xl font-black tracking-widest transform -rotate-30 select-none"
                style={{ transform: 'rotate(-30deg)' }}>
                PAID
              </div>
            </div>
          )}

          {/* Header */}
          <div className="flex justify-between items-start mb-6 pb-4 border-b border-gray-200 relative z-20">
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-lg bg-blue-600 flex items-center justify-center">
                <Zap className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="font-bold text-lg text-gray-900 tracking-tight">VIDYUT</p>
                <p className="text-[10px] text-gray-500">B2B Commerce Platform</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold text-sm text-gray-900 uppercase">{isQuotation ? 'QUOTATION' : 'TAX INVOICE'}</p>
              <p className="text-xs text-gray-500 mt-0.5">{bill.billNumber}</p>
              <p className="text-[10px] text-gray-400">{new Date(bill.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
              {isPaid && <p className="text-[10px] font-bold text-green-600 mt-1">PAID</p>}
            </div>
          </div>

          {/* Customer */}
          <div className="mb-6 pb-4 border-b border-gray-200 relative z-20">
            <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">Bill To</p>
            <p className="font-bold text-sm text-gray-900">{bill.customer.name}</p>
            <p className="text-xs text-gray-500">{bill.customer.phone}</p>
            {bill.customer.address && <p className="text-xs text-gray-500">{bill.customer.address}</p>}
          </div>

          {/* Items table */}
          <table className="w-full text-xs mb-6 relative z-20">
            <thead>
              <tr className="border-b border-gray-200 text-gray-400">
                <th className="text-left py-2 font-medium text-[10px] uppercase tracking-wider">#</th>
                <th className="text-left py-2 font-medium text-[10px] uppercase tracking-wider">Item</th>
                <th className="text-center py-2 font-medium text-[10px] uppercase tracking-wider">Qty</th>
                {bill.showPrices && <th className="text-right py-2 font-medium text-[10px] uppercase tracking-wider">Rate</th>}
                {bill.showPrices && <th className="text-right py-2 font-medium text-[10px] uppercase tracking-wider">Amount</th>}
              </tr>
            </thead>
            <tbody>
              {bill.items.map((item, i) => {
                rowNum++;
                return (
                  <tr key={`p-${i}`} className="border-b border-gray-100">
                    <td className="py-2 text-gray-400">{rowNum}</td>
                    <td className="py-2 text-gray-900">
                      {item.product.name}
                      {(item.selectedSize || item.selectedColor) && (
                        <span className="text-gray-400 text-[10px] block">
                          {item.selectedSize}{item.selectedColor ? ` / ${item.selectedColor}` : ''}
                        </span>
                      )}
                    </td>
                    <td className="py-2 text-center text-gray-600">{item.quantity}</td>
                    {bill.showPrices && <td className="py-2 text-right text-gray-600">{'\u20B9'}{item.product.price.toLocaleString('en-IN')}</td>}
                    {bill.showPrices && <td className="py-2 text-right font-medium text-gray-900">{'\u20B9'}{(item.product.price * item.quantity).toLocaleString('en-IN')}</td>}
                  </tr>
                );
              })}
              {serviceItems.map((si, i) => {
                rowNum++;
                return (
                  <tr key={`s-${i}`} className="border-b border-gray-100">
                    <td className="py-2 text-gray-400">{rowNum}</td>
                    <td className="py-2 text-gray-900">{si.name}<span className="text-gray-400 text-[10px] block">Service</span></td>
                    <td className="py-2 text-center text-gray-600">{si.quantity}</td>
                    {bill.showPrices && <td className="py-2 text-right text-gray-600">{'\u20B9'}{si.amount.toLocaleString('en-IN')}</td>}
                    {bill.showPrices && <td className="py-2 text-right font-medium text-gray-900">{'\u20B9'}{(si.amount * si.quantity).toLocaleString('en-IN')}</td>}
                  </tr>
                );
              })}
              {bill.customItems.map((ci, i) => {
                rowNum++;
                return (
                  <tr key={`c-${i}`} className="border-b border-gray-100">
                    <td className="py-2 text-gray-400">{rowNum}</td>
                    <td className="py-2 text-gray-900">{ci.description}</td>
                    <td className="py-2 text-center text-gray-600">{ci.quantity}</td>
                    {bill.showPrices && <td className="py-2 text-right text-gray-600">{'\u20B9'}{ci.price.toLocaleString('en-IN')}</td>}
                    {bill.showPrices && <td className="py-2 text-right font-medium text-gray-900">{'\u20B9'}{(ci.price * ci.quantity).toLocaleString('en-IN')}</td>}
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Totals */}
          {bill.showPrices && (
            <div className="flex justify-end relative z-20">
              <div className="w-56 space-y-1 text-xs">
                <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>{'\u20B9'}{bill.subtotal.toLocaleString('en-IN')}</span></div>
                {bill.gstRate > 0 && (
                  <div className="flex justify-between text-gray-500"><span>GST ({bill.gstRate}%)</span><span>{'\u20B9'}{bill.gstAmount.toLocaleString('en-IN')}</span></div>
                )}
                <div className="flex justify-between font-bold text-sm pt-2 border-t border-gray-200 text-gray-900">
                  <span>Total</span><span>{'\u20B9'}{bill.total.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          )}

          {/* Note */}
          {bill.customNote && (
            <div className="mt-6 p-3 bg-gray-50 rounded-lg relative z-20">
              <p className="text-[10px] font-medium text-gray-400 uppercase tracking-wider mb-1">Note</p>
              <p className="text-xs text-gray-600 whitespace-pre-wrap">{bill.customNote}</p>
            </div>
          )}

          {/* Quotation validity */}
          {isQuotation && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg relative z-20">
              <p className="text-[10px] font-medium text-blue-600 uppercase tracking-wider mb-1">Terms</p>
              <ul className="text-[10px] text-blue-800 space-y-0.5">
                <li>This quotation is valid for 30 days from the date of issue</li>
                <li>Prices are subject to change without prior notice</li>
                <li>Payment terms: 50% advance, 50% on completion</li>
                <li>GST extra as applicable</li>
              </ul>
            </div>
          )}

          {/* UPI Payment section for invoices */}
          {!isQuotation && !isPaid && bill.showPrices && (
            <div className="mt-4 p-3 bg-green-50 rounded-lg relative z-20">
              <p className="text-[10px] font-medium text-green-700 uppercase tracking-wider mb-1">Payment</p>
              <p className="text-[10px] text-green-800">Scan QR code or use UPI ID to pay</p>
              <div className="flex items-center gap-3 mt-2">
                <div className="h-16 w-16 bg-white border border-green-200 rounded flex items-center justify-center">
                  <div className="text-center">
                    <div className="grid grid-cols-4 gap-px">
                      {Array.from({ length: 16 }).map((_, i) => (
                        <div key={i} className={`h-1.5 w-1.5 ${Math.random() > 0.4 ? 'bg-gray-800' : 'bg-white'}`} />
                      ))}
                    </div>
                    <p className="text-[6px] text-gray-500 mt-0.5">UPI QR</p>
                  </div>
                </div>
                <div className="text-[10px] text-green-800">
                  <p>UPI ID: vidyut@upi</p>
                  <p>Amount: Rs.{bill.total.toLocaleString('en-IN')}</p>
                  <p className="text-green-600 mt-0.5">Bank: VIDYUT Business Account</p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 pt-4 border-t border-gray-200 text-center text-[10px] text-gray-400 relative z-20">
            <p>Thank you for your business</p>
            <p className="mt-1">VIDYUT B2B Commerce Platform</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoicePage;
