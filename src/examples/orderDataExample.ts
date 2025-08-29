// 示例：如何使用订单模拟数据服务
import { mockOrdersService } from '@/services/mockDataService';

export const orderDataExamples = {
  // 示例1: 获取所有订单
  async getAllOrdersExample() {
    try {
      const orders = await mockOrdersService.getAllOrders();
      console.log('所有订单:', orders);
      console.log('订单总数:', orders.length);
      return orders;
    } catch (error) {
      console.error('获取订单失败:', error);
    }
  },

  // 示例2: 获取特定订单
  async getSpecificOrderExample() {
    try {
      const order = await mockOrdersService.getOrderById(1);
      console.log('订单详情:', order);
      return order;
    } catch (error) {
      console.error('获取订单失败:', error);
    }
  },

  // 示例3: 根据OrderID查找订单
  async findOrderByOrderIDExample() {
    try {
      const order = await mockOrdersService.getOrderByOrderID('2025-01-20-001');
      console.log('找到的订单:', order);
      return order;
    } catch (error) {
      console.error('查找订单失败:', error);
    }
  },

  // 示例4: 创建新订单
  async createNewOrderExample() {
    const newOrderData = {
      orderID: '2025-01-21-001',
      customer: 'Test Customer',
      salesChannel: 'Online Store',
      destination: 'Test City, TS',
      items: 2,
      status: 'Pending',
      dueDate: '2025-01-26',
      tags: ['Test', 'Example']
    };

    try {
      const createdOrder = await mockOrdersService.createOrder(newOrderData);
      console.log('创建的订单:', createdOrder);
      return createdOrder;
    } catch (error) {
      console.error('创建订单失败:', error);
    }
  },

  // 示例5: 更新订单
  async updateOrderExample() {
    const updateData = {
      status: 'Completed',
      items: 5
    };

    try {
      const updatedOrder = await mockOrdersService.updateOrder(1, updateData);
      console.log('更新的订单:', updatedOrder);
      return updatedOrder;
    } catch (error) {
      console.error('更新订单失败:', error);
    }
  },

  // 示例6: 分析订单数据
  async analyzeOrdersExample() {
    try {
      const orders = await mockOrdersService.getAllOrders();
      
      // 按状态分组
      const statusGroups = orders.reduce((acc, order) => {
        acc[order.status] = (acc[order.status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // 按销售渠道分组
      const channelGroups = orders.reduce((acc, order) => {
        acc[order.salesChannel] = (acc[order.salesChannel] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // 计算总商品数量
      const totalItems = orders.reduce((sum, order) => sum + order.items, 0);

      const analysis = {
        totalOrders: orders.length,
        statusDistribution: statusGroups,
        channelDistribution: channelGroups,
        totalItems,
        averageItemsPerOrder: (totalItems / orders.length).toFixed(2)
      };

      console.log('订单数据分析:', analysis);
      return analysis;
    } catch (error) {
      console.error('分析订单数据失败:', error);
    }
  },

  // 示例7: 获取最新OrderID (用于生成新的OrderID)
  async getLatestOrderIDExample() {
    try {
      const orders = await mockOrdersService.getAllOrders();
      const latestOrder = orders.reduce((latest, current) => {
        return current.orderID > latest.orderID ? current : latest;
      }, orders[0]);

      console.log('最新订单ID:', latestOrder.orderID);
      
      // 生成下一个OrderID的示例逻辑
      const match = latestOrder.orderID.match(/^(\d{4}-\d{2}-\d{2})-(\d{3})$/);
      if (match) {
        const datePart = match[1];
        const numberPart = parseInt(match[2], 10);
        const nextOrderID = `${datePart}-${String(numberPart + 1).padStart(3, '0')}`;
        console.log('下一个OrderID应该是:', nextOrderID);
        return nextOrderID;
      }
    } catch (error) {
      console.error('获取最新OrderID失败:', error);
    }
  }
};

// 运行所有示例（仅在开发环境中使用）
export const runAllExamples = async () => {
  if (process.env.NODE_ENV === 'development') {
    console.log('=== 订单数据示例演示 ===');
    
    await orderDataExamples.getAllOrdersExample();
    await orderDataExamples.getSpecificOrderExample();
    await orderDataExamples.findOrderByOrderIDExample();
    await orderDataExamples.analyzeOrdersExample();
    await orderDataExamples.getLatestOrderIDExample();
    
    console.log('=== 示例演示完成 ===');
  }
};
