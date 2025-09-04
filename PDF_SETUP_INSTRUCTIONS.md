# PDF Export and Print Functionality Setup

## Required Dependencies

To use the PDF export and print functionality, you need to install the following packages:

```bash
npm install html2canvas jspdf
npm install @types/html2canvas @types/jspdf --save-dev
```

## Files Created/Modified

### 1. New File: `src/services/pdfService.ts`
- **Purpose**: Handles PDF export and print functionality
- **Features**:
  - Export order details as PDF file
  - Print order details directly using browser print
  - High-quality PDF generation with proper formatting
  - Print-friendly HTML layout

### 2. Modified File: `src/features/orders/OrdersDetails.tsx`
- **Changes Made**:
  - Added `useRef` import for DOM element reference
  - Added `pdfService` import
  - Added `orderDetailsRef` to capture order content
  - Updated `handlePrintFile` function to use PDF service
  - Updated `handleExportPDF` function to use PDF service
  - Added `ref={orderDetailsRef}` to main container div

## How It Works

### PDF Export (`Export PDF` button)
1. Captures the order details content using `html2canvas`
2. Converts the captured content to a high-quality image
3. Creates a PDF document using `jsPDF`
4. Saves the PDF with filename format: `Order_{OrderID}_{Date}.pdf`

### Print Function (`Print File` button)
1. Opens a new browser window
2. Generates print-friendly HTML with proper styling
3. Displays the order details in a clean, printable format
4. Automatically triggers the browser's print dialog
5. Closes the print window after printing

## Features

- **High Quality**: 2x scale for crisp PDF output
- **Print Optimized**: Special CSS for print media
- **Complete Data**: Includes all order information, items, and totals
- **Error Handling**: Proper error messages and fallbacks
- **Type Safety**: Full TypeScript support

## Usage

1. Install the required dependencies
2. The functionality is automatically available in OrdersDetails page
3. Click "Export PDF" to download a PDF file
4. Click "Print File" to print the order directly

## Print Format Includes

- Order header with ID, type, status, and date
- Client information (if available)
- Items table with all details
- Financial summary (subtotal, tax, shipping, total)
- Payment and shipping information
