import ShowUp from "@/components/animation/ShowUp";
import InventorySummary from "@/features/dashboard/InventorySummary";
import LowQuantityStock from "@/features/dashboard/LowQuantityStock";
import OrderSummaryChart from "@/features/dashboard/OrderSummaryChart";
import ProductSummary from "@/features/dashboard/ProductSummary";
import PurchaseOverview from "@/features/dashboard/PurchaseOverview";
import SalesOverview from "@/features/dashboard/SalesOverview";
import SalesPurchaseBarChart from "@/features/dashboard/SalesPurchaseBarChart";
import TopSellngStock from "@/features/dashboard/TopSellingStock";

export default function DashboardPage() {

    return (
        <ShowUp>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8 w-full">
                <SalesOverview />
                <InventorySummary />
                <PurchaseOverview />
                <ProductSummary />
                <SalesPurchaseBarChart />
                <OrderSummaryChart />
                <TopSellngStock />
                <LowQuantityStock />
            </div>
        </ShowUp>

    )
}