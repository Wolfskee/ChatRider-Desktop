// 模拟数据服务
import mockOrdersData from '@/data/mockOrdersData.json';

// 模拟API延迟
const simulateApiDelay = (ms: number = 500) => 
  new Promise(resolve => setTimeout(resolve, ms));

export const mockOrdersService = {
  // 获取所有订单
  async getAllOrders() {
    await simulateApiDelay();
    return mockOrdersData;
  },

  // 根据ID获取单个订单
  async getOrderById(id: number) {
    await simulateApiDelay();
    return mockOrdersData.find(order => order.id === id);
  },

  // 根据OrderID获取订单
  async getOrderByOrderID(orderID: string) {
    await simulateApiDelay();
    return mockOrdersData.find(order => order.orderID === orderID);
  },

  // 创建新订单
  async createOrder(orderData: any) {
    await simulateApiDelay();
    const newOrder = {
      id: Math.max(...mockOrdersData.map(o => o.id)) + 1,
      ...orderData,
      date: new Date().toISOString().split('T')[0]
    };
    // 在实际应用中，这里会发送到后端
    console.log('Creating new order:', newOrder);
    return newOrder;
  },

  // 更新订单
  async updateOrder(id: number, orderData: any) {
    await simulateApiDelay();
    const existingOrder = mockOrdersData.find(order => order.id === id);
    if (!existingOrder) {
      throw new Error('Order not found');
    }
    const updatedOrder = { ...existingOrder, ...orderData };
    console.log('Updating order:', updatedOrder);
    return updatedOrder;
  },

  // 删除订单
  async deleteOrder(id: number) {
    await simulateApiDelay();
    const orderIndex = mockOrdersData.findIndex(order => order.id === id);
    if (orderIndex === -1) {
      throw new Error('Order not found');
    }
    console.log('Deleting order with id:', id);
    return { success: true };
  }
};

export default mockOrdersService;
