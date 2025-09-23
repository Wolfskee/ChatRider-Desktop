import mockInventoryData from '@/data/mockInvenroryData.json';


// Simulate API delay
const simulateApiDelay = (ms: number = 500) =>
  new Promise(resolve => setTimeout(resolve, ms));

const getInventoriesFromStorage = () => {
  try {
    const data = localStorage.getItem('mockInventories')
    return data ? JSON.parse(data) : mockInventoryData;
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return mockInventoryData;
  }
};

// Save orders to localStorage
const saveInventoriesToStorage = (inventories: unknown) => {
  try {
    localStorage.setItem('mockInventories', JSON.stringify(inventories));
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

  async createInventory(data: object) {
    await simulateApiDelay();
    const inventories = getInventoriesFromStorage();
    const newItem = {
      id: inventories.length > 0 ? Math.max(...inventories.map(i => i.id)) + 1 : 1,
      ...data,
      lastUpdated: new Date().toISOString().split('T')[0]
    }

    inventories.push(newItem);
    const saved = saveInventoriesToStorage(inventories);
    if (!saved) {
      throw new Error('Failed to save inventories to storage');
    }

    console.log('Inventories created and saved:', newItem);
    return newItem;
  },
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
