import { useState, useEffect } from 'react';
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
} from '@heroui/react';
import { ArrowLeft, PrinterIcon, FileDown, Send, Plus, Trash2 } from 'lucide-react';
import fetcher from '@/lib/apiFetcher';
import { mockOrdersService } from '@/services/mockDataService';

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

// 生成下一个OrderID的函数
const generateNextOrderID = (orders: any[]): string => {
  if (!orders || orders.length === 0) {
    // 如果没有订单数据，返回默认的第一个ID
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}-001`;
  }

  // 查找最新的OrderID
  const latestOrder = orders.reduce((latest, current) => {
    if (!latest.orderID || current.orderID > latest.orderID) {
      return current;
    }
    return latest;
  }, orders[0]);

  if (!latestOrder.orderID) {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}-001`;
  }

  // 解析最新的OrderID
  const orderIDPattern = /^(\d{4}-\d{2}-\d{2})-(\d{3})$/;
  const match = latestOrder.orderID.match(orderIDPattern);
  
  if (match) {
    const datePart = match[1];
    const numberPart = parseInt(match[2], 10);
    const nextNumber = String(numberPart + 1).padStart(3, '0');
    return `${datePart}-${nextNumber}`;
  }

  // 如果格式不匹配，生成新的
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}-001`;
};

export default function OrdersDetails() {
  const location = useLocation();
  const navigate = useNavigate();
  const existOrder = location.state?.existOrder;
  const isNewOrder = !existOrder;
  
  const [loadingOrders, setLoadingOrders] = useState(true);

  // 初始化订单数据
  const [orderData, setOrderData] = useState<OrderData>({
    orderID: "",
    orderDate: new Date().toISOString().split('T')[0],
    storeName: "",
    clientName: "",
    dueDate: "",
    status: "Pending",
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
      tax: "",
      amount: 0
    }] : [],
    subtotal: 0,
    tax: 0,
    shipping: 0,
    total: 0,
    payment: {
      status: "Pending",
      method: ""
    },
    shippingDetails: {
      via: "",
      trackingNumber: "",
      date: ""
    }
  });

  const [isEditMode, setIsEditMode] = useState(isNewOrder);
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = 10;

  // 获取所有订单数据以生成OrderID
  useEffect(() => {
    if (isNewOrder) {
      const loadOrdersForID = async () => {
        try {
          // 优先使用模拟数据
          const data = await mockOrdersService.getAllOrders();
          const nextOrderID = generateNextOrderID(data);
          setOrderData(prev => ({ ...prev, orderID: nextOrderID }));
          setLoadingOrders(false);
        } catch (error) {
          console.error('获取模拟订单数据失败:', error);
          // 如果模拟数据失败，尝试真实API
          try {
            const realData = await fetcher('/api/orders');
            const nextOrderID = generateNextOrderID(realData);
            setOrderData(prev => ({ ...prev, orderID: nextOrderID }));
            setLoadingOrders(false);
          } catch (apiError) {
            console.error('获取订单数据失败:', apiError);
            setLoadingOrders(false);
            // 使用默认OrderID
            const today = new Date();
            const year = today.getFullYear();
            const month = String(today.getMonth() + 1).padStart(2, '0');
            const day = String(today.getDate()).padStart(2, '0');
            setOrderData(prev => ({ ...prev, orderID: `${year}-${month}-${day}-001` }));
          }
        }
      };

      loadOrdersForID();
    } else {
      // 如果是编辑现有订单，使用传入的数据
      setOrderData({
        orderID: existOrder.orderID || "2025-08-08-001",
        orderDate: existOrder.date || "2025-01-20",
        storeName: existOrder.salesChannel || "Store Name",
        clientName: existOrder.customer || "Client Name",
        dueDate: existOrder.dueDate || "2025-01-25",
        status: existOrder.status || "Completed",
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
      });
      setLoadingOrders(false);
    }
  }, [isNewOrder, existOrder]);

  // 当 items 变化时自动重新计算总金额
  useEffect(() => {
    if (orderData.items && orderData.items.length > 0) {
      const subtotal = orderData.items.reduce((sum, item) => sum + (item.amount || 0), 0);
      const tax = subtotal * 0.1; // 假设税率为10%
      const total = subtotal + tax + (orderData.shipping || 0);
      
      setOrderData(prev => ({
        ...prev,
        subtotal: Math.round(subtotal * 100) / 100,
        tax: Math.round(tax * 100) / 100,
        total: Math.round(total * 100) / 100
      }));
    }
  }, [orderData.items, orderData.shipping]);

  // 更新订单信息的函数
  const handleOrderInfoChange = (key: keyof OrderData, value: any) => {
    setOrderData(prev => ({ ...prev, [key]: value }));
  };

  // 添加新商品项目
  const handleAddItem = () => {
    const newItem: OrderItem = {
      description: "",
      sku: "",
      quantity: 1,
      unitPrice: 0,
      discount: 0,
      tax: "",
      amount: 0
    };
    setOrderData(prev => ({
      ...prev,
      items: [...(prev.items || []), newItem]
    }));
  };

  // 删除商品项目
  const handleRemoveItem = (index: number) => {
    if (!orderData.items || orderData.items.length <= 1) {
      alert('订单至少需要一个商品项目');
      return;
    }
    
    const isConfirmed = window.confirm('确定要删除这个商品项目吗？');
    if (isConfirmed) {
      setOrderData(prev => ({
        ...prev,
        items: (prev.items || []).filter((_, i) => i !== index)
      }));
    }
  };

  // 更新商品项目
  const handleItemChange = (index: number, field: keyof OrderItem, value: any) => {
    setOrderData(prev => {
      if (!prev.items || index >= prev.items.length) {
        return prev; // 安全检查，防止数组越界
      }
      
      const newItems = [...prev.items];
      newItems[index] = { ...newItems[index], [field]: value };
      
      // 如果改变的是数量、单价或折扣，重新计算该项目的金额
      if (field === 'quantity' || field === 'unitPrice' || field === 'discount') {
        const item = newItems[index];
        const quantity = item.quantity || 0;
        const unitPrice = item.unitPrice || 0;
        const discount = item.discount || 0;
        
        const subtotal = quantity * unitPrice;
        const discountAmount = subtotal * (Math.abs(discount) / 100);
        newItems[index].amount = Math.round((subtotal - discountAmount) * 100) / 100;
      }
      
      return { ...prev, items: newItems };
    });
  };

  const handlePrintFile = () => {
    console.log('Print file');
  };

  const handleExportPDF = () => {
    console.log('Export PDF');
  };

  const handleSendInvoice = () => {
    console.log('Send invoice');
  };

  // 如果正在加载订单数据（仅新订单需要），显示加载状态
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
    <div className="p-6 space-y-6">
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
              color={orderData.status === 'Completed' ? 'success' : orderData.status === 'Pending' ? 'warning' : 'default'} 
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
              onValueChange={setIsEditMode}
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
          {isNewOrder && (
            <Button 
              color="success" 
              variant="solid"
              onPress={() => {
                console.log('保存新订单:', orderData);
                // 这里可以添加保存到后端的逻辑
                // 保存成功后跳转回订单列表
                navigate('/orders');
              }}
            >
              Save Order
            </Button>
          )}
        </div>
      </div>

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
                  <Input
                    size="sm"
                    value={orderData.status}
                    onValueChange={(value) => handleOrderInfoChange('status', value)}
                    className="max-w-[200px]"
                  />
                ) : (
                  <Chip color={orderData.status === 'Completed' ? 'success' : orderData.status === 'Pending' ? 'warning' : 'default'} variant="flat" size="sm">
                    {orderData.status}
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
                        <Input
                          size="sm"
                          value={item.tax}
                          onValueChange={(value) => handleItemChange(index, 'tax', value)}
                          placeholder="Tax type"
                        />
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

      {/* Pagination - Same as InventoryDetails */}
      <div className="flex items-center justify-center space-x-4">
        <Button 
          color="default" 
          variant="bordered"
          disabled={currentPage === 1}
          onPress={() => setCurrentPage(prev => Math.max(1, prev - 1))}
        >
          Previous
        </Button>
        
        <span className="text-gray-600">
          Page {currentPage} of {totalPages}
        </span>
        
        <Button 
          color="default" 
          variant="bordered"
          disabled={currentPage === totalPages}
          onPress={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
