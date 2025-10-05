import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Button,
  Switch,
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Card,
  CardBody,
  Chip,
  Input,
  Divider,
  Select,
  SelectItem,
} from '@heroui/react';
import { ArrowLeft, PrinterIcon, FileDown, Send, Plus, Trash2 } from 'lucide-react';
import fetcher from '@/lib/apiFetcher';
import { mockOrdersService } from '@/services/mockDataService';
import { pdfService } from '@/services/pdfService';

interface OrderItem {
  description: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  tax: string;
  amount: number;
}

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
  items: OrderItem[];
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

// Function to generate the next OrderID
const generateNextOrderID = (orders: any[]): string => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  const datePart = `${year}-${month}-${day}`;
  
  // If no order data, return the default first ID
  if (!orders || orders.length === 0) {
    return `${datePart}-001`;
  }

  // Get all order IDs with the same date
  const orderIDPattern = /^(\d{4}-\d{2}-\d{2})-(\d{3})$/;
  const todayOrders = orders.filter(order => {
    if (!order.orderID) return false;
    const match = order.orderID.match(orderIDPattern);
    return match && match[1] === datePart;
  });

  // If no orders for today, return 001
  if (todayOrders.length === 0) {
    return `${datePart}-001`;
  }

  // Find the maximum order number for today
  let maxNumber = 0;
  todayOrders.forEach(order => {
    const match = order.orderID.match(orderIDPattern);
    if (match) {
      const number = parseInt(match[2], 10);
      if (number > maxNumber) {
        maxNumber = number;
      }
    }
  });

  // Generate the next unique order number
  let nextNumber = maxNumber + 1;
  let newOrderID = `${datePart}-${String(nextNumber).padStart(3, '0')}`;
  
  // Check uniqueness, if exists continue +1 until finding unique one
  while (orders.some(order => order.orderID === newOrderID)) {
    nextNumber++;
    newOrderID = `${datePart}-${String(nextNumber).padStart(3, '0')}`;
  }

  return newOrderID;
};

export default function OrdersDetails() {
  const location = useLocation();
  const navigate = useNavigate();
  const existOrder = location.state?.existOrder;
  const isNewOrder = !existOrder;
  
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  
  // PDF export and print functionality - ref to capture the order details content
  const orderDetailsRef = useRef<HTMLDivElement>(null);

  // Initialize order data
  const [orderData, setOrderData] = useState<OrderData>({
    orderID: "",
    orderDate: new Date().toISOString().split('T')[0],
    storeName: "",
    clientName: "",
    dueDate: "",
    status: "pending",
    orderType: "Sales Order",
    tags: [],
    clientInfo: {
      companyName: "",
      phone: "",
      email: "",
      address: "",
      billingAddress: ""
    },
    items: isNewOrder ? [{
      description: "",
      sku: "",
      quantity: 1,
      unitPrice: 0,
      discount: 0,
      tax: "GST 5%",
      amount: 0
    }] : [],
    subtotal: 0,
    tax: 0,
    shipping: 0,
    total: 0,
    payment: {
      status: "pending",
      method: ""
    },
    shippingDetails: {
      via: "",
      trackingNumber: "",
      date: ""
    }
  });

  const [isEditMode, setIsEditMode] = useState(isNewOrder);
  const [currentOrderIndex, setCurrentOrderIndex] = useState(0);
  const [allOrders, setAllOrders] = useState<any[]>([]);
  const [originalOrder, setOriginalOrder] = useState<OrderData | null>(null);

  // Load all orders and initialize current order
  useEffect(() => {
    const loadAllOrders = async () => {
      try {
        const orders = await mockOrdersService.getAllOrders();
        setAllOrders(orders);
        
        if (!isNewOrder && existOrder) {
          // Find current order index
          const currentIndex = orders.findIndex(o => o.id === existOrder.id);
          setCurrentOrderIndex(currentIndex >= 0 ? currentIndex : 0);
        }
      } catch (error) {
        console.error('Failed to load orders:', error);
      }
    };

    loadAllOrders();
  }, [isNewOrder, existOrder]);

  // Get all order data to generate OrderID
  useEffect(() => {
    if (isNewOrder) {
      const loadOrdersForID = async () => {
        try {
          // Prioritize using mock data
          const data = await mockOrdersService.getAllOrders();
          const nextOrderID = generateNextOrderID(data);
          // Extract date part from OrderID
          const dateFromOrderID = nextOrderID.split('-').slice(0, 3).join('-');
          setOrderData(prev => ({ 
            ...prev, 
            orderID: nextOrderID,
            orderDate: dateFromOrderID
          }));
          setLoadingOrders(false);
        } catch (error) {
          console.error('Failed to get mock order data:', error);
          // If mock data fails, try real API
          try {
            const realData = await fetcher('/api/orders');
            const nextOrderID = generateNextOrderID(realData);
            // Extract date part from OrderID
            const dateFromOrderID = nextOrderID.split('-').slice(0, 3).join('-');
            setOrderData(prev => ({ 
              ...prev, 
              orderID: nextOrderID,
              orderDate: dateFromOrderID
            }));
            setLoadingOrders(false);
          } catch (apiError) {
            console.error('Failed to get order data:', apiError);
            setLoadingOrders(false);
            // Use default OrderID
            const today = new Date();
            const year = today.getFullYear();
            const month = String(today.getMonth() + 1).padStart(2, '0');
            const day = String(today.getDate()).padStart(2, '0');
            const defaultOrderID = `${year}-${month}-${day}-001`;
            setOrderData(prev => ({ 
              ...prev, 
              orderID: defaultOrderID,
              orderDate: `${year}-${month}-${day}`
            }));
          }
        }
      };

      loadOrdersForID();
    } else {
      // If editing existing order, use passed data
      const loaded: OrderData = {
        orderID: existOrder.orderID || "2025-08-08-001",
        orderDate: existOrder.date || "2025-01-20",
        storeName: existOrder.salesChannel || "Store Name",
        clientName: existOrder.customer || "Client Name",
        dueDate: existOrder.dueDate || "2025-01-25",
        status: existOrder.status || "completed",
        orderType: existOrder.orderType || "Sales Order",
        tags: existOrder.tags || ["VIP", "Not visible when printing and invoicing"],
        clientInfo: {
          companyName: "Company Name",
          phone: "Phone",
          email: "Email",
          address: "Address",
          billingAddress: "Billing Address"
        },
        items: [
          {
            description: "Product 1",
            sku: "xxx-111",
            quantity: 1,
            unitPrice: 45,
            discount: -10,
            tax: "GST 5%",
            amount: 37.8
          },
          {
            description: "Product 2", 
            sku: "SKU-112",
            quantity: 3,
            unitPrice: 45,
            discount: -15,
            tax: "QST+PST 12%",
            amount: 114.75
          },
          {
            description: "Product 3",
            sku: "SKX-1001", 
            quantity: 1,
            unitPrice: 45,
            discount: 0,
            tax: "PST 7%",
            amount: 45
          }
        ],
        subtotal: 197.55,
        tax: 18.95,
        shipping: 10,
        total: 226.50,
        payment: {
          status: "Paid",
          method: "Method"
        },
        shippingDetails: {
          via: "Shipping Via",
          trackingNumber: "Tracking Number",
          date: "Shipping Date"
        }
      };
      setOrderData(loaded);
      setOriginalOrder(JSON.parse(JSON.stringify(loaded)) as OrderData);
      setLoadingOrders(false);
    }
  }, [isNewOrder, existOrder]);

  // Helper function to calculate tax rate from tax string
  const calculateTaxRate = (taxString: string): number => {
    switch (taxString) {
      case "GST 5%":
        return 0.05;
      case "GST+PST 5%+7%":
        return 0.12; // 5% + 7%
      case "PST 7%":
        return 0.07;
      case "GST+HST 5%+8%":
        return 0.13; // 5% + 8%
      default:
        return 0.05; // Default to GST 5%
    }
  };

  // Automatically recalculate total amount when items change
  useEffect(() => {
    if (orderData.items && orderData.items.length > 0) {
      const subtotal = orderData.items.reduce((sum, item) => sum + (item.amount || 0), 0);
      
      // Calculate tax based on individual item tax rates
      let totalTax = 0;
      orderData.items.forEach(item => {
        const taxRate = calculateTaxRate(item.tax);
        const itemTax = (item.amount || 0) * taxRate;
        totalTax += itemTax;
      });
      
      const total = subtotal + totalTax + (orderData.shipping || 0);
      
      setOrderData(prev => ({
        ...prev,
        subtotal: Math.round(subtotal * 100) / 100,
        tax: Math.round(totalTax * 100) / 100,
        total: Math.round(total * 100) / 100
      }));
    }
  }, [orderData.items, orderData.shipping]);

  // Function to update order information
  const handleOrderInfoChange = (key: keyof OrderData, value: any) => {
    setOrderData(prev => ({ ...prev, [key]: value }));
  };

  // Function to switch to next order
  const handleNextOrder = () => {
    if (currentOrderIndex < allOrders.length - 1) {
      const nextIndex = currentOrderIndex + 1;
      const nextOrder = allOrders[nextIndex];
      setCurrentOrderIndex(nextIndex);
      
      // Update order data with next order
      setOrderData({
        orderID: nextOrder.orderID || "2025-08-08-001",
        orderDate: nextOrder.date || "2025-01-20",
        storeName: nextOrder.salesChannel || "Store Name",
        clientName: nextOrder.customer || "Client Name",
        dueDate: nextOrder.dueDate || "2025-01-25",
        status: nextOrder.status || "completed",
        orderType: nextOrder.orderType || "Sales Order",
        tags: nextOrder.tags || ["VIP", "Not visible when printing and invoicing"],
        clientInfo: {
          companyName: "Company Name",
          phone: "Phone",
          email: "Email",
          address: "Address",
          billingAddress: "Billing Address"
        },
        items: [
          {
            description: "Product 1",
            sku: "xxx-111",
            quantity: 1,
            unitPrice: 45,
            discount: -10,
            tax: "GST 5%",
            amount: 37.8
          },
          {
            description: "Product 2", 
            sku: "SKU-112",
            quantity: 3,
            unitPrice: 45,
            discount: -15,
            tax: "QST+PST 12%",
            amount: 114.75
          },
          {
            description: "Product 3",
            sku: "SKX-1001", 
            quantity: 1,
            unitPrice: 45,
            discount: 0,
            tax: "PST 7%",
            amount: 45
          }
        ],
        subtotal: 197.55,
        tax: 18.95,
        shipping: 10,
        total: 226.50,
        payment: {
          status: "Paid",
          method: "Method"
        },
        shippingDetails: {
          via: "Shipping Via",
          trackingNumber: "Tracking Number",
          date: "Shipping Date"
        }
      });
      
      // Navigate to next order
      navigate('/orders-details', { state: { existOrder: nextOrder } });
    }
  };

  // Function to switch to previous order
  const handlePreviousOrder = () => {
    if (currentOrderIndex > 0) {
      const prevIndex = currentOrderIndex - 1;
      const prevOrder = allOrders[prevIndex];
      setCurrentOrderIndex(prevIndex);
      
      // Update order data with previous order
      setOrderData({
        orderID: prevOrder.orderID || "2025-08-08-001",
        orderDate: prevOrder.date || "2025-01-20",
        storeName: prevOrder.salesChannel || "Store Name",
        clientName: prevOrder.customer || "Client Name",
        dueDate: prevOrder.dueDate || "2025-01-25",
        status: prevOrder.status || "completed",
        orderType: prevOrder.orderType || "Sales Order",
        tags: prevOrder.tags || ["VIP", "Not visible when printing and invoicing"],
        clientInfo: {
          companyName: "Company Name",
          phone: "Phone",
          email: "Email",
          address: "Address",
          billingAddress: "Billing Address"
        },
        items: [
          {
            description: "Product 1",
            sku: "xxx-111",
            quantity: 1,
            unitPrice: 45,
            discount: -10,
            tax: "GST 5%",
            amount: 37.8
          },
          {
            description: "Product 2", 
            sku: "SKU-112",
            quantity: 3,
            unitPrice: 45,
            discount: -15,
            tax: "QST+PST 12%",
            amount: 114.75
          },
          {
            description: "Product 3",
            sku: "SKX-1001", 
            quantity: 1,
            unitPrice: 45,
            discount: 0,
            tax: "PST 7%",
            amount: 45
          }
        ],
        subtotal: 197.55,
        tax: 18.95,
        shipping: 10,
        total: 226.50,
        payment: {
          status: "Paid",
          method: "Method"
        },
        shippingDetails: {
          via: "Shipping Via",
          trackingNumber: "Tracking Number",
          date: "Shipping Date"
        }
      });
      
      // Navigate to previous order
      navigate('/orders-details', { state: { existOrder: prevOrder } });
    }
  };

  // Add new item
  const handleAddItem = () => {
    const newItem: OrderItem = {
      description: "",
      sku: "",
      quantity: 1,
      unitPrice: 0,
      discount: 0,
      tax: "GST 5%",
      amount: 0
    };
    setOrderData(prev => ({
      ...prev,
      items: [...(prev.items || []), newItem]
    }));
  };

  // Remove item
  const handleRemoveItem = (index: number) => {
    if (!orderData.items || orderData.items.length <= 1) {
      alert('Order must have at least one item');
      return;
    }
    
    const isConfirmed = window.confirm('Are you sure you want to delete this item?');
    if (isConfirmed) {
      setOrderData(prev => ({
        ...prev,
        items: (prev.items || []).filter((_, i) => i !== index)
      }));
    }
  };

  // Update item
  const handleItemChange = (index: number, field: keyof OrderItem, value: any) => {
    setOrderData(prev => {
      if (!prev.items || index >= prev.items.length) {
        return prev; // Safety check to prevent array out of bounds
      }
      
      const newItems = [...prev.items];
      newItems[index] = { ...newItems[index], [field]: value };
      
      // If quantity, unit price or discount changes, recalculate item amount
      if (field === 'quantity' || field === 'unitPrice' || field === 'discount') {
        const item = newItems[index];
        const quantity = item.quantity || 0;
        const unitPrice = item.unitPrice || 0;
        const discount = item.discount || 0;
        
        const subtotal = quantity * unitPrice;
        const discountAmount = subtotal * (Math.abs(discount) / 100);
        newItems[index].amount = Math.round((subtotal - discountAmount) * 100) / 100;
      }
      
      // If tax changes, we need to recalculate totals (handled by useEffect)
      // The useEffect will automatically recalculate when items change
      
      return { ...prev, items: newItems };
    });
  };

  // Print order directly using browser print functionality
  const handlePrintFile = async () => {
    try {
      await pdfService.printOrder(orderData, orderDetailsRef);
    } catch (error) {
      console.error('Print failed:', error);
      alert('Failed to print order. Please try again.');
    }
  };

  // Export order as PDF file
  const handleExportPDF = async () => {
    try {
      const result = await pdfService.exportOrderToPDF(orderData, orderDetailsRef);
      alert(`PDF exported successfully: ${result.fileName}`);
    } catch (error) {
      console.error('PDF export failed:', error);
      alert('Failed to export PDF. Please try again.');
    }
  };

  const handleSendInvoice = () => {
    console.log('Send invoice');
  };

  // Save order function
  const handleSaveOrder = async () => {
    setSaving(true);
    setSaveMessage('');
    
    try {
      // Convert orderData to the format expected by mock service
      const orderToSave = {
        orderID: orderData.orderID,
        date: orderData.orderDate,
        customer: orderData.clientName,
        salesChannel: orderData.storeName,
        destination: orderData.clientInfo?.address || '',
        items: orderData.items?.length || 0,
        status: orderData.status,
        orderType: orderData.orderType,
        dueDate: orderData.dueDate,
        tags: orderData.tags,
        // Additional fields for detailed order data
        orderDetails: {
          clientInfo: orderData.clientInfo,
          items: orderData.items,
          subtotal: orderData.subtotal,
          tax: orderData.tax,
          shipping: orderData.shipping,
          total: orderData.total,
          payment: orderData.payment,
          shippingDetails: orderData.shippingDetails
        }
      };

      if (isNewOrder) {
        // Create new order
        const savedOrder = await mockOrdersService.createOrder(orderToSave);
        console.log('Order saved successfully:', savedOrder);
        setSaveMessage('Order saved successfully!');
        
        // Show success message for 2 seconds then navigate back
        setTimeout(() => {
          navigate('/orders');
        }, 2000);
      } else {
        // Update existing order
        if (existOrder && existOrder.id) {
          const updatedOrder = await mockOrdersService.updateOrder(existOrder.id, orderToSave);
          console.log('Order updated successfully:', updatedOrder);
          setSaveMessage('Order updated successfully!');
          
          // Show success message for 2 seconds
          setTimeout(() => {
            setSaveMessage('');
          }, 2000);
        } else {
          setSaveMessage('Order not found. Cannot update.');
        }
      }
    } catch (error) {
      console.error('Failed to save order:', error);
      setSaveMessage('Failed to save order. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  // If loading order data (only needed for new orders), show loading state
  if (isNewOrder && loadingOrders) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Generating Order ID...</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={orderDetailsRef} className="p-6 space-y-6">
      {/* First Row: Back + Order ID + Edit Switcher + Action Buttons */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="light"
            startContent={<ArrowLeft size={16} />}
            className="text-gray-600"
            onPress={() => navigate('/orders')}
          >
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isNewOrder ? `Create New Order: ${orderData.orderID}` : `Order ID: ${orderData.orderID}`}
            </h1>
            <Chip 
              color={
                orderData.status === 'completed' || orderData.status === 'Completed' ? 'success' : 
                orderData.status === 'pending' || orderData.status === 'Pending' ? 'warning' : 
                orderData.status === 'processing' || orderData.status === 'Processing' ? 'secondary' : 
                orderData.status === 'cancelled' || orderData.status === 'Cancelled' ? 'danger' :
                orderData.status === 'shipped' || orderData.status === 'Shipped' ? 'primary' :
                'default'
              } 
              variant="flat" 
              size="sm" 
              className="mt-1"
            >
              {orderData.status}
            </Chip>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Edit</span>
            <Switch
              isSelected={isEditMode}
              onValueChange={(val) => {
                if (!val && !isNewOrder && originalOrder) {
                  setOrderData(JSON.parse(JSON.stringify(originalOrder)) as OrderData);
                }
                setIsEditMode(val);
              }}
              color="primary"
            />
          </div>
          <Button 
            color="primary" 
            variant="solid"
            startContent={<PrinterIcon size={16} />}
            onPress={handlePrintFile}
          >
            Print File
          </Button>
          <Button 
            color="default" 
            variant="bordered"
            startContent={<FileDown size={16} />}
            onPress={handleExportPDF}
          >
            Export PDF
          </Button>
          <Button 
            color="secondary" 
            variant="solid"
            startContent={<Send size={16} />}
            onPress={handleSendInvoice}
          >
            Send Invoice
          </Button>
          {(isNewOrder || isEditMode) && (
            <Button 
              color="success" 
              variant="solid"
              onPress={handleSaveOrder}
              isLoading={saving}
              disabled={saving}
            >
              {saving ? 'Saving...' : (isNewOrder ? 'Save Order' : 'Save Changes')}
            </Button>
          )}
        </div>
      </div>

      {/* Save Message */}
      {saveMessage && (
        <div className={`p-4 rounded-lg ${
          saveMessage.includes('successfully') 
            ? 'bg-green-100 text-green-800 border border-green-200' 
            : 'bg-red-100 text-red-800 border border-red-200'
        }`}>
          <div className="flex items-center gap-2">
            {saveMessage.includes('successfully') ? (
              <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs">✓</span>
              </div>
            ) : (
              <div className="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs">✗</span>
              </div>
            )}
            <span className="font-medium">{saveMessage}</span>
          </div>
        </div>
      )}

      {/* Second Row: Order Information Table */}
      <Card>
        <CardBody>
          <h3 className="text-lg font-semibold mb-4">Order Information</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Order ID:</span>
                <span className="font-medium">{orderData.orderID}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Order Date:</span>
                {isEditMode ? (
                  <Input
                    type="date"
                    size="sm"
                    value={orderData.orderDate}
                    onValueChange={(value) => handleOrderInfoChange('orderDate', value)}
                    className="max-w-[200px]"
                  />
                ) : (
                  <span className="font-medium">{orderData.orderDate}</span>
                )}
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Store Name:</span>
                {isEditMode ? (
                  <Input
                    size="sm"
                    value={orderData.storeName}
                    onValueChange={(value) => handleOrderInfoChange('storeName', value)}
                    className="max-w-[200px]"
                  />
                ) : (
                  <span className="font-medium">{orderData.storeName}</span>
                )}
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Client Name:</span>
                {isEditMode ? (
                  <Input
                    size="sm"
                    value={orderData.clientName}
                    onValueChange={(value) => handleOrderInfoChange('clientName', value)}
                    className="max-w-[200px]"
                  />
                ) : (
                  <span className="font-medium">{orderData.clientName}</span>
                )}
              </div>
            </div>
            
            {/* Right Column */}
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Due Date:</span>
                {isEditMode ? (
                  <Input
                    type="date"
                    size="sm"
                    value={orderData.dueDate}
                    onValueChange={(value) => handleOrderInfoChange('dueDate', value)}
                    className="max-w-[200px]"
                  />
                ) : (
                  <span className="font-medium">{orderData.dueDate}</span>
                )}
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                {isEditMode ? (
                  <Select
                    size="sm"
                    selectedKeys={[orderData.status]}
                    onSelectionChange={(keys: any) => {
                      const selectedKey = Array.from(keys)[0] as string;
                      if (selectedKey) {
                        handleOrderInfoChange('status', selectedKey);
                      }
                    }}
                    className="max-w-[200px]"
                  >
                    <SelectItem key="completed" textValue="completed">Completed</SelectItem>
                    <SelectItem key="processing" textValue="processing">Processing</SelectItem>
                    <SelectItem key="pending" textValue="pending">Pending</SelectItem>
                    <SelectItem key="cancelled" textValue="cancelled">Cancelled</SelectItem>
                  </Select>
                ) : (
                  <Chip 
                    color={
                      orderData.status === 'completed' || orderData.status === 'Completed' ? 'success' : 
                      orderData.status === 'pending' || orderData.status === 'Pending' ? 'warning' : 
                      orderData.status === 'processing' || orderData.status === 'Processing' ? 'secondary' : 
                      orderData.status === 'cancelled' || orderData.status === 'Cancelled' ? 'danger' :
                      orderData.status === 'shipped' || orderData.status === 'Shipped' ? 'primary' :
                      'default'
                    } 
                    variant="flat" 
                    size="sm"
                  >
                    {orderData.status}
                  </Chip>
                )}
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Order Type:</span>
                {isEditMode ? (
                  <Select
                    size="sm"
                    selectedKeys={[orderData.orderType]}
                    onSelectionChange={(keys: any) => {
                      const selectedKey = Array.from(keys)[0] as string;
                      if (selectedKey) {
                        handleOrderInfoChange('orderType', selectedKey);
                      }
                    }}
                    className="max-w-[200px]"
                  >
                    <SelectItem key="Sales Order" textValue="Sales Order">Sales Order</SelectItem>
                    <SelectItem key="Purchase Order" textValue="Purchase Order">Purchase Order</SelectItem>
                    <SelectItem key="Return Order" textValue="Return Order">Return Order</SelectItem>
                    <SelectItem key="Transfer Order" textValue="Transfer Order">Transfer Order</SelectItem>
                  </Select>
                ) : (
                  <Chip 
                    color={
                      orderData.orderType === 'Sales Order' ? 'primary' : 
                      orderData.orderType === 'Purchase Order' ? 'secondary' : 
                      orderData.orderType === 'Return Order' ? 'warning' : 
                      orderData.orderType === 'Transfer Order' ? 'success' :
                      'default'
                    } 
                    variant="flat" 
                    size="sm"
                  >
                    {orderData.orderType}
                  </Chip>
                )}
              </div>
              <div className="flex justify-between items-start">
                <span className="text-gray-600">Tags:</span>
                <div className="flex gap-1 flex-wrap max-w-[200px]">
                  {orderData.tags.map((tag, index) => (
                    <Chip key={index} size="sm" variant="flat" color="primary">
                      {tag}
                    </Chip>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <span className="text-gray-600">Notes:</span>
                <div className="text-sm text-gray-500 max-w-[250px]">
                  <p>AI-powered news summaries in your language — fast, focused, and multilingual.</p>
                  <p>Listen or read. Stay updated in seconds.</p>
                </div>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Third Row: Client Information (Optional) */}
      {orderData.clientInfo && (
        <Card>
          <CardBody>
            <h3 className="text-lg font-semibold mb-4">Client Information (Optional)</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Company Name:</span>
                  {isEditMode ? (
                    <Input
                      size="sm"
                      value={orderData.clientInfo.companyName}
                      onValueChange={(value) => handleOrderInfoChange('clientInfo', { ...orderData.clientInfo, companyName: value })}
                      className="max-w-[200px]"
                    />
                  ) : (
                    <span className="font-medium">{orderData.clientInfo.companyName}</span>
                  )}
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Phone:</span>
                  {isEditMode ? (
                    <Input
                      size="sm"
                      value={orderData.clientInfo.phone}
                      onValueChange={(value) => handleOrderInfoChange('clientInfo', { ...orderData.clientInfo, phone: value })}
                      className="max-w-[200px]"
                    />
                  ) : (
                    <span className="font-medium">{orderData.clientInfo.phone}</span>
                  )}
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Email:</span>
                  {isEditMode ? (
                    <Input
                      size="sm"
                      value={orderData.clientInfo.email}
                      onValueChange={(value) => handleOrderInfoChange('clientInfo', { ...orderData.clientInfo, email: value })}
                      className="max-w-[200px]"
                    />
                  ) : (
                    <span className="font-medium">{orderData.clientInfo.email}</span>
                  )}
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Address:</span>
                  {isEditMode ? (
                    <Input
                      size="sm"
                      value={orderData.clientInfo.address}
                      onValueChange={(value) => handleOrderInfoChange('clientInfo', { ...orderData.clientInfo, address: value })}
                      className="max-w-[200px]"
                    />
                  ) : (
                    <span className="font-medium">{orderData.clientInfo.address}</span>
                  )}
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Billing Address:</span>
                  {isEditMode ? (
                    <Input
                      size="sm"
                      value={orderData.clientInfo.billingAddress}
                      onValueChange={(value) => handleOrderInfoChange('clientInfo', { ...orderData.clientInfo, billingAddress: value })}
                      className="max-w-[200px]"
                    />
                  ) : (
                    <span className="font-medium">{orderData.clientInfo.billingAddress}</span>
                  )}
                </div>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Fourth Row: Items Table + Summary */}
      <div className="space-y-4">
        {/* Items Table */}
        <Card>
          <CardBody>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Items</h3>
              {isEditMode && (
                <Button
                  color="primary"
                  variant="bordered"
                  size="sm"
                  startContent={<Plus size={16} />}
                  onPress={handleAddItem}
                >
                  Add Item
                </Button>
              )}
            </div>
            <Table aria-label="Order items table">
              <TableHeader>
                <TableColumn>Description</TableColumn>
                <TableColumn>SKU</TableColumn>
                <TableColumn>Quantity</TableColumn>
                <TableColumn>Unit Price</TableColumn>
                <TableColumn>Discount (%)</TableColumn>
                <TableColumn>Tax</TableColumn>
                <TableColumn>Amount</TableColumn>
                <TableColumn>{isEditMode ? 'Actions' : ''}</TableColumn>
              </TableHeader>
              <TableBody emptyContent="No items added yet.">
                {(orderData.items || []).map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      {isEditMode ? (
                        <Input
                          size="sm"
                          value={item.description}
                          onValueChange={(value) => handleItemChange(index, 'description', value)}
                          placeholder="Product description"
                        />
                      ) : (
                        item.description
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditMode ? (
                        <Input
                          size="sm"
                          value={item.sku}
                          onValueChange={(value) => handleItemChange(index, 'sku', value)}
                          placeholder="SKU"
                        />
                      ) : (
                        item.sku
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditMode ? (
                        <Input
                          type="number"
                          size="sm"
                          value={item.quantity.toString()}
                          onValueChange={(value) => handleItemChange(index, 'quantity', parseInt(value) || 0)}
                          min="1"
                        />
                      ) : (
                        item.quantity
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditMode ? (
                        <Input
                          type="number"
                          size="sm"
                          value={item.unitPrice.toString()}
                          onValueChange={(value) => handleItemChange(index, 'unitPrice', parseFloat(value) || 0)}
                          startContent="$"
                          min="0"
                          step="0.01"
                        />
                      ) : (
                        `$${item.unitPrice}`
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditMode ? (
                        <Input
                          type="number"
                          size="sm"
                          value={item.discount.toString()}
                          onValueChange={(value) => handleItemChange(index, 'discount', parseFloat(value) || 0)}
                          min="0"
                          max="100"
                          step="0.1"
                        />
                      ) : (
                        <span className="text-red-600">{item.discount}%</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditMode ? (
                        <Select
                          size="sm"
                          selectedKeys={[item.tax]}
                          onSelectionChange={(keys: any) => {
                            const selectedKey = Array.from(keys)[0] as string;
                            if (selectedKey) {
                              handleItemChange(index, 'tax', selectedKey);
                            }
                          }}
                          className="max-w-[150px]"
                        >
                          <SelectItem key="GST 5%" textValue="GST 5%">GST 5%</SelectItem>
                          <SelectItem key="GST+PST 5%+7%" textValue="GST+PST 5%+7%">GST+PST 5%+7%</SelectItem>
                          <SelectItem key="PST 7%" textValue="PST 7%">PST 7%</SelectItem>
                          <SelectItem key="GST+HST 5%+8%" textValue="GST+HST 5%+8%">GST+HST 5%+8%</SelectItem>
                        </Select>
                      ) : (
                        item.tax
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditMode ? (
                        <Input
                          type="number"
                          size="sm"
                          value={item.amount.toString()}
                          onValueChange={(value) => handleItemChange(index, 'amount', parseFloat(value) || 0)}
                          startContent="$"
                          min="0"
                          step="0.01"
                        />
                      ) : (
                        `$${item.amount.toFixed(2)}`
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditMode ? (
                        <Button
                          isIconOnly
                          color="danger"
                          variant="light"
                          size="sm"
                          onPress={() => handleRemoveItem(index)}
                          aria-label="Delete item"
                        >
                          <Trash2 size={16} />
                        </Button>
                      ) : null}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            
            {/* Summary Section */}
            <div className="mt-6 flex justify-end">
              <div className="w-64 space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>${orderData.subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax:</span>
                  <span>${orderData.tax}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping:</span>
                  <span>${orderData.shipping}</span>
                </div>
                <Divider />
                <div className="flex justify-between font-bold text-lg">
                  <span>Total:</span>
                  <span>${orderData.total}</span>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Fifth Row: Payment + Shipping Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Details */}
        <Card>
          <CardBody>
            <h3 className="text-lg font-semibold mb-4">Payment</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <Chip color="success" variant="flat" size="sm">
                  {orderData.payment.status}
                </Chip>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Method:</span>
                <span className="font-medium">{orderData.payment.method}</span>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Shipping Details */}
        <Card>
          <CardBody>
            <h3 className="text-lg font-semibold mb-4">Shipping (Optional)</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Shipping Via:</span>
                <span className="font-medium">{orderData.shippingDetails.via}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tracking Number:</span>
                <span className="font-medium">{orderData.shippingDetails.trackingNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Shipping Date:</span>
                <span className="font-medium">{orderData.shippingDetails.date}</span>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Order Navigation */}
      {!isNewOrder && allOrders.length > 0 && (
        <div className="flex items-center justify-center space-x-4">
          <Button 
            color="default" 
            variant="bordered"
            disabled={currentOrderIndex === 0}
            onPress={handlePreviousOrder}
          >
            Previous Order
          </Button>
          
          <span className="text-gray-600">
            Order {currentOrderIndex + 1} of {allOrders.length}
          </span>
          
          <Button 
            color="default" 
            variant="bordered"
            disabled={currentOrderIndex === allOrders.length - 1}
            onPress={handleNextOrder}
          >
            Next Order
          </Button>
        </div>
      )}
    </div>
  );
}
