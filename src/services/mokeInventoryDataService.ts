import mockInventoryData from '@/data/mockInvenroryData.json';


// Simulate API delay
const simulateApiDelay = (ms: number = 500) =>
  new Promise(resolve => setTimeout(resolve, ms));

const getInventoriesFromStorage = () => {
  try {
    const data = localStorage.getItem('mockInventory');
    return data ? JSON.parse(data) : mockInventoryData;
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return mockInventoryData;
  }
};

// Save orders to localStorage
const saveInventoriesToStorage = (inventories: unknown) => {
  try {
    localStorage.setItem('mockOrders', JSON.stringify(inventories));
    return true;
  } catch (error) {
    console.error('Error saving to localStorage:', error);
    return false;
  }
};

export const mockInventoryService = {
  async getAllInventories() {
    await simulateApiDelay();
    return getInventoriesFromStorage();
  },

  async getInventoryById(id: number): Promise<object | undefined> {
    await simulateApiDelay();
    const inventories= getInventoriesFromStorage();
    return inventories.find((inventory: { id: number }) => inventory.id === id);
  },
  //
  // "id": 1,
  // "itemID": "2025-01-10-001",
  // "name": "Bagel",
  // "category": "snack",
  // "quantity": 17,
  // "unit": "packs",
  // "price": 4.78,
  // "supplier": "Pepsi",
  // "lastUpdated": "2025-01-10",
  // "status": "Processing"
  // async createInventory({itemID}) {
  //   await simulateApiDelay();
  //   const inventories = getInventoriesFromStorage();
  //
  // },
  async updateInventory(id: number, data: unknown[]) {
    await simulateApiDelay();
    const inventories = getInventoriesFromStorage();
    const index = inventories.findIndex((inventory: {id: number}) => inventory.id === id);

    if(index === -1) {
      throw new Error('Inventory not found');
    }
    inventories[index] = {... inventories[index], data}
    const saved = saveInventoriesToStorage(inventories);

    if(!saved) {
      throw new Error('Failed to update inventories in storage');
    }

    return inventories[index];
  },
  async deleteInventoryById(id: number) {
    await simulateApiDelay();

    const inventories = getInventoriesFromStorage();
    const index = inventories.findIndex((inventory: {id: number}) => inventory.id === id);

    if(index === -1) {
      throw new Error('Inventory not found');
    }

    inventories.splice(index, 1);
    const saved = saveInventoriesToStorage(inventories);
    if(!saved) {
      throw new Error('Failed to delete inventories in storage');
    }

    console.log('Inventory deleted:', id);
    return {success: true};
  },
}
