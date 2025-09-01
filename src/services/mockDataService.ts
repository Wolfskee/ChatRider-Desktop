// Mock data service
import mockOrdersData from '@/data/mockOrdersData.json';

// Simulate API delay
const simulateApiDelay = (ms: number = 500) => 
  new Promise(resolve => setTimeout(resolve, ms));

// Get orders from localStorage or use default mock data
const getOrdersFromStorage = () => {
  try {
    const stored = localStorage.getItem('mockOrders');
    return stored ? JSON.parse(stored) : mockOrdersData;
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return mockOrdersData;
  }
};

// Save orders to localStorage
const saveOrdersToStorage = (orders: any[]) => {
  try {
    localStorage.setItem('mockOrders', JSON.stringify(orders));
    return true;
  } catch (error) {
    console.error('Error saving to localStorage:', error);
    return false;
  }
};

export const mockOrdersService = {
  // Get all orders
  async getAllOrders() {
    await simulateApiDelay();
    return getOrdersFromStorage();
  },

  // Get order by ID
  async getOrderById(id: number) {
    await simulateApiDelay();
    const orders = getOrdersFromStorage();
    return orders.find(order => order.id === id);
  },

  // Get order by OrderID
  async getOrderByOrderID(orderID: string) {
    await simulateApiDelay();
    const orders = getOrdersFromStorage();
    return orders.find(order => order.orderID === orderID);
  },

  // Create new order
  async createOrder(orderData: any) {
    await simulateApiDelay();
    const orders = getOrdersFromStorage();
    const newOrder = {
      id: orders.length > 0 ? Math.max(...orders.map(o => o.id)) + 1 : 1,
      ...orderData,
      date: new Date().toISOString().split('T')[0]
    };
    
    // Add to orders array
    orders.push(newOrder);
    
    // Save to localStorage
    const saved = saveOrdersToStorage(orders);
    if (!saved) {
      throw new Error('Failed to save order to storage');
    }
    
    console.log('Order created and saved:', newOrder);
    return newOrder;
  },

  // Update order
  async updateOrder(id: number, orderData: any) {
    await simulateApiDelay();
    const orders = getOrdersFromStorage();
    const orderIndex = orders.findIndex(order => order.id === id);
    
    if (orderIndex === -1) {
      throw new Error('Order not found');
    }
    
    const updatedOrder = { ...orders[orderIndex], ...orderData };
    orders[orderIndex] = updatedOrder;
    
    // Save to localStorage
    const saved = saveOrdersToStorage(orders);
    if (!saved) {
      throw new Error('Failed to update order in storage');
    }
    
    console.log('Order updated and saved:', updatedOrder);
    return updatedOrder;
  },

  // Delete order
  async deleteOrder(id: number) {
    await simulateApiDelay();
    const orders = getOrdersFromStorage();
    const orderIndex = orders.findIndex(order => order.id === id);
    
    if (orderIndex === -1) {
      throw new Error('Order not found');
    }
    
    orders.splice(orderIndex, 1);
    
    // Save to localStorage
    const saved = saveOrdersToStorage(orders);
    if (!saved) {
      throw new Error('Failed to delete order from storage');
    }
    
    console.log('Order deleted:', id);
    return { success: true };
  }
};

export default mockOrdersService;
