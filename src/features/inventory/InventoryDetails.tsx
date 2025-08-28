import React, { useState, useEffect } from 'react';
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
  Pagination,
  Card,
  CardBody,
  Divider,
} from '@heroui/react';

interface StockLevel {
  location: string;
  id: string;
  quantity: number;
  date: string;
}

interface ProductInfo {
  category: string;
  brand: string;
  unit: string;
  dimensions: string;
  cost: number;
  price: number;
  suppliers: Array<{
    name: string;
    tags: string;
    trackingReturn: boolean;
  }>;
}

interface StockLedgerEntry {
  date: string;
  type: 'Order' | 'Receipt' | 'Adjustment';
  reference: string;
  name: string;
  quantity: number;
}

interface InventoryDetailsProps {
  itemName: string;
  sku: string;
  images: string[];
  stockMetrics: {
    onHand: number;
    allocated: number;
    available: number;
    onOrder: number;
    safetyStock: number;
  };
  stockLevels: StockLevel[];
  productInfo: ProductInfo;
  stockLedger: StockLedgerEntry[];
  totalPages?: number;
}

export default function InventoryDetails() {
  const location = useLocation();
  const navigate = useNavigate();
  const existItem = location.state?.existItem;
  const isNewItem = !existItem;
  
  // 如果是新增项目，使用默认值；否则使用传入的数据
  const [itemName, setItemName] = useState(existItem?.name || '');
  const [sku, setSku] = useState(existItem?.sku || '');
  const [images, setImages] = useState(existItem?.images || ['/placeholder-image.jpg']);
  const [stockMetrics, setStockMetrics] = useState(existItem?.stockMetrics || {
    onHand: 0,
    allocated: 0,
    available: 0,
    onOrder: 0,
    safetyStock: 0
  });
  const [stockLevels, setStockLevels] = useState(existItem?.stockLevels || []);
  const [productInfo, setProductInfo] = useState(existItem?.productInfo || {
    category: '',
    brand: '',
    unit: '',
    dimensions: '',
    cost: 0,
    price: 0,
    suppliers: []
  });
  const [stockLedger, setStockLedger] = useState(existItem?.stockLedger || []);
  const [totalPages] = useState(10);
  
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isEditMode, setIsEditMode] = useState(isNewItem); // 新增项目默认为编辑模式
  const [currentPage, setCurrentPage] = useState(1);

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Order':
        return 'success';
      case 'Receipt':
        return 'warning';
      case 'Adjustment':
        return 'danger';
      default:
        return 'default';
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* First Row: Back + Item Name + Edit Switcher + Print + Export */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="light"
            startContent="←"
            className="text-gray-600"
            onPress={() => navigate('/inventory')}
          >
            ← Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isNewItem ? 'Add New Item' : `Item Name: ${itemName}`}
            </h1>
            <p className="text-gray-600">SKU: {sku || 'Auto-generated'}</p>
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
          {!isNewItem && (
            <>
              <Button color="primary" variant="solid">
                Print File
              </Button>
              <Button color="default" variant="bordered">
                Export PDF
              </Button>
            </>
          )}
          {isNewItem && (
            <Button color="success" variant="solid">
              Save Item
            </Button>
          )}
        </div>
      </div>

      {/* Second Row: Image + Stock Metrics + Stock Levels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Image with Navigation */}
        <div className="space-y-4">
          <div className="relative">
            <img
              src={images[currentImageIndex] || '/placeholder-image.jpg'}
              alt={isNewItem ? 'Add Image' : `${itemName} - Image ${currentImageIndex + 1}`}
              className="w-full h-64 object-cover rounded-lg bg-gray-200"
            />
            {!isNewItem && images.length > 1 && (
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex items-center space-x-2 bg-white bg-opacity-90 px-3 py-1 rounded-full">
                <Button
                  size="sm"
                  variant="light"
                  onPress={prevImage}
                  className="min-w-0 p-1"
                >
                  ←
                </Button>
                <span className="text-sm text-gray-700">
                  {currentImageIndex + 1} of {images.length}
                </span>
                <Button
                  size="sm"
                  variant="light"
                  onPress={nextImage}
                  className="min-w-0 p-1"
                >
                  →
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Stock Metrics + Stock Levels */}
        <div className="space-y-6">
          {/* Stock Metrics */}
          <div className="grid grid-cols-5 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stockMetrics.onHand.toLocaleString()}</div>
              <div className="text-sm text-gray-600">On Hand</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{stockMetrics.allocated.toLocaleString()}</div>
              <div className="text-sm text-gray-600">Allocated</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{stockMetrics.available.toLocaleString()}</div>
              <div className="text-sm text-gray-600">Available</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{stockMetrics.onOrder.toLocaleString()}</div>
              <div className="text-sm text-gray-600">On Order</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{stockMetrics.safetyStock.toLocaleString()}</div>
              <div className="text-sm text-gray-600">Safety Stock</div>
            </div>
          </div>

          {/* Stock Levels Table */}
          <Card>
            <CardBody>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Stock Levels</h3>
                {isNewItem && (
                  <Button size="sm" color="primary" variant="bordered">
                    + Add Location
                  </Button>
                )}
              </div>
              {stockLevels.length > 0 ? (
                <Table aria-label="Stock levels table">
                  <TableHeader>
                    <TableColumn>Location</TableColumn>
                    <TableColumn>Quantity</TableColumn>
                  </TableHeader>
                  <TableBody>
                    {stockLevels.map((level: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{level.location}</div>
                            <div className="text-sm text-gray-500">ID: {level.id}</div>
                            <div className="text-sm text-gray-500">{level.date}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-blue-600 font-medium cursor-pointer">
                            {level.quantity.toLocaleString()}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  {isNewItem ? 'No stock levels added yet' : 'No stock levels found'}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Third Row: Product Information + Stock Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Product Information */}
        <Card>
          <CardBody>
            <h3 className="text-lg font-semibold mb-4">Product Information</h3>
                          <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Category:</span>
                  {isEditMode ? (
                    <input
                      type="text"
                      value={productInfo.category}
                      onChange={(e) => setProductInfo((prev: ProductInfo) => ({ ...prev, category: e.target.value }))}
                      className="border rounded px-2 py-1 text-right"
                    />
                  ) : (
                    <span className="font-medium">{productInfo.category}</span>
                  )}
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Brand:</span>
                  {isEditMode ? (
                    <input
                      type="text"
                      value={productInfo.brand}
                      onChange={(e) => setProductInfo((prev: ProductInfo) => ({ ...prev, brand: e.target.value }))}
                      className="border rounded px-2 py-1 text-right"
                    />
                  ) : (
                    <span className="font-medium">{productInfo.brand}</span>
                  )}
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Unit:</span>
                  {isEditMode ? (
                    <input
                      type="text"
                      value={productInfo.unit}
                      onChange={(e) => setProductInfo((prev: ProductInfo) => ({ ...prev, unit: e.target.value }))}
                      className="border rounded px-2 py-1 text-right"
                    />
                  ) : (
                    <span className="font-medium">{productInfo.unit}</span>
                  )}
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Dimensions:</span>
                  {isEditMode ? (
                    <input
                      type="text"
                      value={productInfo.dimensions}
                      onChange={(e) => setProductInfo((prev: ProductInfo) => ({ ...prev, dimensions: e.target.value }))}
                      className="border rounded px-2 py-1 text-right"
                    />
                  ) : (
                    <span className="font-medium">{productInfo.dimensions}</span>
                  )}
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Cost:</span>
                  {isEditMode ? (
                    <input
                      type="number"
                      value={productInfo.cost}
                      onChange={(e) => setProductInfo((prev: ProductInfo) => ({ ...prev, cost: parseFloat(e.target.value) || 0 }))}
                      className="border rounded px-2 py-1 text-right"
                    />
                  ) : (
                    <span className="font-medium">${productInfo.cost}</span>
                  )}
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Price:</span>
                  {isEditMode ? (
                    <input
                      type="number"
                      value={productInfo.price}
                      onChange={(e) => setProductInfo((prev: ProductInfo) => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                      className="border rounded px-2 py-1 text-right"
                    />
                  ) : (
                    <span className="font-medium">${productInfo.price}</span>
                  )}
                </div>
              <Divider />
              <div className="space-y-2">
                <span className="text-gray-600">Suppliers:</span>
                {productInfo.suppliers.map((supplier: any, index: number) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-blue-600 cursor-pointer">+</span>
                      <span className="font-medium">{supplier.name}</span>
                    </div>
                    <Button
                      size="sm"
                      color={supplier.trackingReturn ? "success" : "danger"}
                      variant="bordered"
                    >
                      Tags + {supplier.trackingReturn ? "Tracking Return" : "Not Tracking Return"}
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Stock Ledger */}
        <Card>
          <CardBody>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Stock Ledger</h3>
              {isNewItem && (
                <Button size="sm" color="primary" variant="bordered">
                  + Add Entry
                </Button>
              )}
            </div>
            {stockLedger.length > 0 ? (
              <Table aria-label="Stock ledger table">
                <TableHeader>
                  <TableColumn>Date</TableColumn>
                  <TableColumn>Type</TableColumn>
                  <TableColumn>Reference</TableColumn>
                  <TableColumn>Name</TableColumn>
                  <TableColumn>Quantity</TableColumn>
                </TableHeader>
                <TableBody>
                  {stockLedger.map((entry: any, index: number) => (
                    <TableRow key={index}>
                      <TableCell>{entry.date}</TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          color={getTypeColor(entry.type)}
                          variant="bordered"
                        >
                          {entry.type}
                        </Button>
                      </TableCell>
                      <TableCell>
                        <span className="text-blue-600 cursor-pointer">
                          {entry.reference}
                        </span>
                      </TableCell>
                      <TableCell>{entry.name}</TableCell>
                      <TableCell className={entry.quantity > 0 ? "text-green-600" : "text-red-600"}>
                        {entry.quantity > 0 ? "+" : ""}{entry.quantity}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-8 text-gray-500">
                {isNewItem ? 'No ledger entries added yet' : 'No ledger entries found'}
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Fourth Row: Pagination - Only show for existing items */}
      {!isNewItem && (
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
      )}
    </div>
  );
}
