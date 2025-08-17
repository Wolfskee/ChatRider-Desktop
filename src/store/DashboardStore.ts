import type { DashboardDataTypes, InventoryType, LowQuantityType, OrderSummaryType, ProductSummaryType, PurchaseOverviewType, SalesOverviewType, SalesPurchaseType, TopSellingType } from "@/types/dashboardTypes";
import { create } from "zustand";

// Mock data
const inventoryData: InventoryType[] = [
    { amount: "$125.2K", label: "Items In Stock" },
    { amount: "1,234", label: "Items Reserved" }
];

const lowQuantityStockItems: LowQuantityType[] = [
    { name: "Item A", remainingQuantity: 50 },
    { name: "Item B", remainingQuantity: 20 },
    { name: "Item C", remainingQuantity: 100 },
    { name: "Item D", remainingQuantity: 10 },
    { name: "Item E", remainingQuantity: 60 },
    { name: "Item F", remainingQuantity: 150 },
    { name: "Item G", remainingQuantity: 45 },
    { name: "Item H", remainingQuantity: 30 },
    { name: "Item I", remainingQuantity: 75 },
    { name: "Item J", remainingQuantity: 200 },
    { name: "Item K", remainingQuantity: 80 },
    { name: "Item L", remainingQuantity: 60 },
    { name: "Item M", remainingQuantity: 25 },
    { name: "Item N", remainingQuantity: 40 },
    { name: "Item O", remainingQuantity: 15 },
];

const orderSummaryData = {
    date: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    data: [30, 45, 40, 60, 55, 70, 65],
};


const productSummaryData: ProductSummaryType[] = [
    { amount: "$125.2K", label: "Total Products" },
    { amount: "1,234", label: "Active Products" },
];

const purchaseOverviewData: PurchaseOverviewType[] = [
    { amount: "$125.2K", label: "Purchases" },
    { amount: "$1,234", label: "Cost" },
    { amount: "89", label: "Cancel" },
    { amount: "$98.5", label: "Return" },
];

const salesOverviewData: SalesOverviewType[] = [
    { amount: "$125.2K", label: "Revenue" },
    { amount: "1,234", label: "Orders" },
    { amount: "89.3%", label: "Conversion" },
    { amount: "$98.5", label: "Avg Order" },
];

const salesPurchaseData: SalesPurchaseType = {
    categories: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    sales: {
        name: "Sales",
        data: [30, 40, 45, 50, 49, 60],
    },
    purchase: {
        name: "Purchase",
        data: [25, 35, 40, 48, 44, 55],
    }
};

const topSellingData: TopSellingType[] = [
    { name: "Item A", soldQuantity: 150, remainingQnantity: 50, price: 12.5 },
    { name: "Item B", soldQuantity: 200, remainingQnantity: 20, price: 8.99 },
    { name: "Item C", soldQuantity: 75, remainingQnantity: 100, price: 15.0 },
    { name: "Item D", soldQuantity: 300, remainingQnantity: 10, price: 5.5 },
    { name: "Item E", soldQuantity: 180, remainingQnantity: 60, price: 20.0 },
    { name: "Item F", soldQuantity: 90, remainingQnantity: 150, price: 7.25 },
    { name: "Item G", soldQuantity: 130, remainingQnantity: 45, price: 9.5 },
    { name: "Item H", soldQuantity: 210, remainingQnantity: 30, price: 14.0 },
    { name: "Item I", soldQuantity: 160, remainingQnantity: 75, price: 11.75 },
    { name: "Item J", soldQuantity: 50, remainingQnantity: 200, price: 6.0 },
    { name: "Item K", soldQuantity: 110, remainingQnantity: 80, price: 13.99 },
    { name: "Item L", soldQuantity: 95, remainingQnantity: 60, price: 16.5 },
    { name: "Item M", soldQuantity: 140, remainingQnantity: 25, price: 18.0 },
    { name: "Item N", soldQuantity: 170, remainingQnantity: 40, price: 10.5 },
    { name: "Item O", soldQuantity: 220, remainingQnantity: 15, price: 21.0 },
];

interface DashboardStore {
    data: DashboardDataTypes;
    setData: (data: Partial<DashboardDataTypes>) => void;
}

export const useDashboardStore = create<DashboardStore>((set) => ({
    data: {
        inventory: inventoryData,
        lowQuantity: lowQuantityStockItems,
        orderSummary: orderSummaryData,
        productSummary: productSummaryData,
        purchaseOverview: purchaseOverviewData,
        salesOverview: salesOverviewData,
        salesPurchase: salesPurchaseData,
        topSelling: topSellingData,
    },
    setData: (newData) =>
        set((state) => ({
            data: { ...state.data, ...newData },
        })),
}));
