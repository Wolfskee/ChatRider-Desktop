// PDF service for order export and printing
// 使用动态导入避免构建时解析问题

interface OrderData {
  orderID: string;
  orderDate: string;
  storeName: string;
  clientName: string;
  dueDate: string;
  status: string;
  orderType: string;
  tags: string[];
  clientInfo?: {
    companyName: string;
    phone: string;
    email: string;
    address: string;
    billingAddress: string;
  };
  items: Array<{
    description: string;
    sku: string;
    quantity: number;
    unitPrice: number;
    discount: number;
    tax: string;
    amount: number;
  }>;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  payment: {
    status: string;
    method: string;
  };
  shippingDetails: {
    via: string;
    trackingNumber: string;
    date: string;
  };
}

export const pdfService = {
  // Export order as PDF using the same template as print
  async exportOrderToPDF(orderData: OrderData, _elementRef: React.RefObject<HTMLDivElement | null>) {
    try {
      // 动态导入模块
      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');
      // Create the same HTML content as printOrder
      const printHTML = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Order ${orderData.orderID}</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              margin: 20px; 
              color: #000;
              background: #fff;
            }
            .print-header {
              text-align: center;
              margin-bottom: 30px;
              border-bottom: 2px solid #000;
              padding-bottom: 20px;
            }
            .print-section {
              margin-bottom: 20px;
            }
            .print-table {
              width: 100%;
              border-collapse: collapse;
              margin: 10px 0;
            }
            .print-table th,
            .print-table td {
              border: 1px solid #000;
              padding: 8px;
              text-align: left;
            }
            .print-table th {
              background-color: #f5f5f5;
              font-weight: bold;
            }
            .print-summary {
              text-align: right;
              margin-top: 20px;
            }
            .print-total {
              font-weight: bold;
              font-size: 1.2em;
              border-top: 2px solid #000;
              padding-top: 10px;
            }
          </style>
        </head>
        <body>
          <div class="print-header">
            <h1>Order Details</h1>
            <h2>Order ID: ${orderData.orderID}</h2>
            <p>Date: ${orderData.orderDate} | Type: ${orderData.orderType} | Status: ${orderData.status}</p>
          </div>
          
          <div class="print-section">
            <div style="display: flex; gap: 30px;">
              <div style="flex: 1;">
                <h3>Order Information</h3>
                <p><strong>Store:</strong> ${orderData.storeName}</p>
                <p><strong>Client:</strong> ${orderData.clientName}</p>
                <p><strong>Due Date:</strong> ${orderData.dueDate}</p>
              </div>
              <div style="flex: 1;">
                <h3>Client Information</h3>
                ${orderData.clientInfo ? `
                  <p><strong>Company:</strong> ${orderData.clientInfo.companyName || 'N/A'}</p>
                  <p><strong>Phone:</strong> ${orderData.clientInfo.phone || 'N/A'}</p>
                  <p><strong>Email:</strong> ${orderData.clientInfo.email || 'N/A'}</p>
                  <p><strong>Address:</strong> ${orderData.clientInfo.address || 'N/A'}</p>
                  <p><strong>Billing Address:</strong> ${orderData.clientInfo.billingAddress || 'N/A'}</p>
                ` : `
                  <p><em>No client information available</em></p>
                `}
              </div>
            </div>
          </div>

          <div class="print-section">
            <h3>Items</h3>
            <table class="print-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>SKU</th>
                  <th>Qty</th>
                  <th>Unit Price</th>
                  <th>Discount</th>
                  <th>Tax</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                ${orderData.items.map(item => `
                  <tr>
                    <td>${item.description}</td>
                    <td>${item.sku}</td>
                    <td>${item.quantity}</td>
                    <td>$${item.unitPrice.toFixed(2)}</td>
                    <td>${item.discount}%</td>
                    <td>${item.tax}</td>
                    <td>$${item.amount.toFixed(2)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div class="print-summary">
            <p>Subtotal: $${orderData.subtotal.toFixed(2)}</p>
            <p>Tax: $${orderData.tax.toFixed(2)}</p>
            <p>Shipping: $${orderData.shipping.toFixed(2)}</p>
            <p class="print-total">Total: $${orderData.total.toFixed(2)}</p>
          </div>

          <div class="print-section">
            <div style="display: flex; gap: 30px;">
              <div style="flex: 1;">
                <h3>Payment Information</h3>
                <p><strong>Payment Status:</strong> ${orderData.payment.status}</p>
                <p><strong>Payment Method:</strong> ${orderData.payment.method}</p>
              </div>
              <div style="flex: 1;">
                <h3>Shipping Information</h3>
                ${orderData.shippingDetails.via ? `
                  <p><strong>Shipping Via:</strong> ${orderData.shippingDetails.via}</p>
                  <p><strong>Tracking Number:</strong> ${orderData.shippingDetails.trackingNumber}</p>
                  <p><strong>Shipping Date:</strong> ${orderData.shippingDetails.date}</p>
                ` : `
                  <p><em>No shipping information available</em></p>
                `}
              </div>
            </div>
          </div>
        </body>
        </html>
      `;

      // Create a temporary container to render the HTML
      const tempContainer = document.createElement('div');
      tempContainer.innerHTML = printHTML;
      tempContainer.style.position = 'absolute';
      tempContainer.style.left = '-9999px';
      tempContainer.style.top = '0';
      tempContainer.style.width = '800px'; // Fixed width for consistent PDF generation
      
      document.body.appendChild(tempContainer);

      // Create canvas from the temporary container
      const canvas = await html2canvas(tempContainer, {
        useCORS: true,
        allowTaint: true,
        background: '#ffffff',
        width: 800,
        height: tempContainer.scrollHeight,
        logging: false,
      });

      // Clean up temporary container
      document.body.removeChild(tempContainer);

      // Create PDF document
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      // Calculate dimensions to fit content properly
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      
      // Calculate ratio to fit content within page width, maintaining aspect ratio
      const ratio = pdfWidth / imgWidth;
      const scaledHeight = imgHeight * ratio;
      
      // Always scale content to fit within one page to avoid blank pages
      if (scaledHeight <= pdfHeight) {
        const imgX = 0;
        const imgY = 0;
        pdf.addImage(imgData, 'PNG', imgX, imgY, pdfWidth, scaledHeight);
      } else {
        // Scale down to fit the page height
        const fitRatio = pdfHeight / imgHeight;
        const fitWidth = imgWidth * fitRatio;
        const imgX = (pdfWidth - fitWidth) / 2;
        const imgY = 0;
        pdf.addImage(imgData, 'PNG', imgX, imgY, fitWidth, pdfHeight);
      }
      
      // Remove any extra pages that might have been created
      const totalPages = pdf.internal.getNumberOfPages();
      if (totalPages > 1) {
        for (let i = totalPages; i > 1; i--) {
          pdf.deletePage(i);
        }
      }
      
      // Generate filename with order ID and current date
      const fileName = `Order_${orderData.orderID}_${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);
      
      return { success: true, fileName };
    } catch (error) {
      console.error('Error exporting PDF:', error);
      throw new Error('Failed to export PDF');
    }
  },

  // Print order directly using browser print functionality
  async printOrder(orderData: OrderData, elementRef: React.RefObject<HTMLDivElement | null>) {
    try {
      if (!elementRef.current) {
        throw new Error('Element reference not found');
      }

      // Create a new window for printing
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        throw new Error('Unable to open print window');
      }

      // Create print-friendly HTML with proper styling
      const printHTML = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Order ${orderData.orderID}</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              margin: 20px; 
              color: #000;
              background: #fff;
            }
            .print-header {
              text-align: center;
              margin-bottom: 30px;
              border-bottom: 2px solid #000;
              padding-bottom: 20px;
            }
            .print-section {
              margin-bottom: 20px;
            }
            .print-table {
              width: 100%;
              border-collapse: collapse;
              margin: 10px 0;
            }
            .print-table th,
            .print-table td {
              border: 1px solid #000;
              padding: 8px;
              text-align: left;
            }
            .print-table th {
              background-color: #f5f5f5;
              font-weight: bold;
            }
            .print-summary {
              text-align: right;
              margin-top: 20px;
            }
            .print-total {
              font-weight: bold;
              font-size: 1.2em;
              border-top: 2px solid #000;
              padding-top: 10px;
            }
            @media print {
              body { margin: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="print-header">
            <h1>Order Details</h1>
            <h2>Order ID: ${orderData.orderID}</h2>
            <p>Date: ${orderData.orderDate} | Type: ${orderData.orderType} | Status: ${orderData.status}</p>
          </div>
          
          <div class="print-section">
            <div style="display: flex; gap: 30px;">
              <div style="flex: 1;">
                <h3>Order Information</h3>
                <p><strong>Store:</strong> ${orderData.storeName}</p>
                <p><strong>Client:</strong> ${orderData.clientName}</p>
                <p><strong>Due Date:</strong> ${orderData.dueDate}</p>
              </div>
              <div style="flex: 1;">
                <h3>Client Information</h3>
                ${orderData.clientInfo ? `
                  <p><strong>Company:</strong> ${orderData.clientInfo.companyName || 'N/A'}</p>
                  <p><strong>Phone:</strong> ${orderData.clientInfo.phone || 'N/A'}</p>
                  <p><strong>Email:</strong> ${orderData.clientInfo.email || 'N/A'}</p>
                  <p><strong>Address:</strong> ${orderData.clientInfo.address || 'N/A'}</p>
                  <p><strong>Billing Address:</strong> ${orderData.clientInfo.billingAddress || 'N/A'}</p>
                ` : `
                  <p><em>No client information available</em></p>
                `}
              </div>
            </div>
          </div>

          <div class="print-section">
            <h3>Items</h3>
            <table class="print-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>SKU</th>
                  <th>Qty</th>
                  <th>Unit Price</th>
                  <th>Discount</th>
                  <th>Tax</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                ${orderData.items.map(item => `
                  <tr>
                    <td>${item.description}</td>
                    <td>${item.sku}</td>
                    <td>${item.quantity}</td>
                    <td>$${item.unitPrice.toFixed(2)}</td>
                    <td>${item.discount}%</td>
                    <td>${item.tax}</td>
                    <td>$${item.amount.toFixed(2)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div class="print-summary">
            <p>Subtotal: $${orderData.subtotal.toFixed(2)}</p>
            <p>Tax: $${orderData.tax.toFixed(2)}</p>
            <p>Shipping: $${orderData.shipping.toFixed(2)}</p>
            <p class="print-total">Total: $${orderData.total.toFixed(2)}</p>
          </div>

          <div class="print-section">
            <div style="display: flex; gap: 30px;">
              <div style="flex: 1;">
                <h3>Payment Information</h3>
                <p><strong>Payment Status:</strong> ${orderData.payment.status}</p>
                <p><strong>Payment Method:</strong> ${orderData.payment.method}</p>
              </div>
              <div style="flex: 1;">
                <h3>Shipping Information</h3>
                ${orderData.shippingDetails.via ? `
                  <p><strong>Shipping Via:</strong> ${orderData.shippingDetails.via}</p>
                  <p><strong>Tracking Number:</strong> ${orderData.shippingDetails.trackingNumber}</p>
                  <p><strong>Shipping Date:</strong> ${orderData.shippingDetails.date}</p>
                ` : `
                  <p><em>No shipping information available</em></p>
                `}
              </div>
            </div>
          </div>
        </body>
        </html>
      `;

      // Write content to print window
      printWindow.document.write(printHTML);
      printWindow.document.close();
      
      // Wait for content to load, then trigger print dialog
      printWindow.onload = () => {
        printWindow.print();
        printWindow.close();
      };

      return { success: true };
    } catch (error) {
      console.error('Error printing order:', error);
      throw new Error('Failed to print order');
    }
  }
};

export default pdfService;
