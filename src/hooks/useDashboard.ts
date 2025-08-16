import { useDashboardStore } from "@/store/DashboardStore";

export const useInventory = () => (
    useDashboardStore((state) => state.data.inventory)
)

export const useLowQuantity = () => (
    useDashboardStore((state) => state.data.lowQuantity)
)

export const useOrderSummary = () => (
    useDashboardStore((state) => state.data.orderSummary)
)

export const useProductSummary = () => (
    useDashboardStore((state) => state.data.productSummary)
)

export const usePurchaseOverview = () => (
    useDashboardStore((state) => state.data.purchaseOverview)
)

export const useSalesOverview = () => (
    useDashboardStore((state) => state.data.salesOverview)
)

export const useSalesPurchase = () => (
    useDashboardStore((state) => state.data.salesPurchase)
)

export const useTopSelling = () => (
    useDashboardStore((state) => state.data.topSelling)
)