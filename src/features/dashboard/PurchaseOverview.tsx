import { Card, CardBody, CardHeader } from "@heroui/react";
import { ShoppingCart } from "lucide-react";

const salesData = [
    { amount: "$125.2K", label: "Purchases", },
    { amount: "$1,234", label: "Cost" },
    { amount: "89", label: "Cancel" },
    { amount: "$98.5", label: "Return" },
];

export default function PurchaseOverview() {
    return (
        <Card shadow="none" className="w-full h-full border-0 p-3 bg-warning-200">
            {/* Header */}
            <CardHeader className="pb-10">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-warning rounded-lg flex items-center justify-center">
                            <ShoppingCart className="w-4 h-4 text-white" />
                        </div>
                        <h2 className="text-xl font-semibold text-default-800">
                            Purchase Overview
                        </h2>
                    </div>
                </div>
            </CardHeader>

            {/* Body */}
            <CardBody className="pt-0">
                <div className="grid grid-cols-4 gap-x-8 items-center justify-center">
                    {salesData.map(({ amount, label }, idx) => (
                        <div
                            key={idx}
                            className="text-center group cursor-pointer flex flex-col items-center"
                        >
                            {/* Amount */}
                            <div className="text-2xl font-bold text-warning-600">{amount}</div>

                            {/* Label & Change */}
                            <div className="mt-1">
                                <div className="text-sm font-medium text-default-600">{label}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </CardBody>
        </Card>
    );
}
