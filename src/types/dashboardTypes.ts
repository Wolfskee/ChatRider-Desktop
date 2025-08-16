export interface InventoryType {
    amount: string;
    label: string;
}

export interface LowQuantityType {
    name: string;
    remainingQuantity: number;
}

export interface OrderSummaryType {
    date: string[],
    data: number[]
}

export interface ProductSummaryType {
    amount: string;
    label: string
}

export interface PurchaseOverviewType {
    amount: string;
    label: string;
}

export interface SalesOverviewType {
    amount: string;
    label: string
}

export interface SalesPurchaseType {
    categories: string[];
    sales: {
        name: "Sales",
        data: number[];
    },
    purchase: {
        name: "Purchase",
        data: number[];
    }
}

export interface TopSellingType {
    name: string;
    soldQuantity: number;
    remainingQnantity: number;
    price: number;
}

export interface DashboardDataTypes {
    inventory: InventoryType[];
    lowQuantity: LowQuantityType[];
    orderSummary: OrderSummaryType;
    productSummary: ProductSummaryType[];
    purchaseOverview: PurchaseOverviewType[];
    salesOverview: SalesOverviewType[];
    salesPurchase: SalesPurchaseType;
    topSelling: TopSellingType[];
}
