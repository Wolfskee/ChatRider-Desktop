import { Card, CardBody, CardHeader } from "@heroui/react";
import { TrendingUp } from "lucide-react";

const salesData = [
    { amount: "$125.2K", label: "Revenue", },
    { amount: "1,234", label: "Orders" },
    { amount: "89.3%", label: "Conversion" },
    { amount: "$98.5", label: "Avg Order" },
];

export default function SalesOverview() {
    return (
        <Card shadow="sm" className="w-full h-full border-0 p-3 bg-gradient-to-br from-primary-50 to-primary-100">
            {/* Header */}
            <CardHeader className="pb-10">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                            <TrendingUp className="w-4 h-4 text-white" />
                        </div>
                        <h2 className="text-xl font-semibold text-default-800">
                            Sales Overview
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
                            <div className="text-2xl font-bold text-primary-600">{amount}</div>

                            {/* Label & Change */}
                            <div className="mt-1">
                                <div className="text-sm font-medium text-gray-600">{label}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </CardBody>
        </Card>
    );
}
