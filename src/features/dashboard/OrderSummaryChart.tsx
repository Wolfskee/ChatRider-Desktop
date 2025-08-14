import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";
import { Card, CardBody, CardHeader } from "@heroui/react";
import { LineChart } from "lucide-react";

export default function OrderSummaryChart() {
    const chartOptions: ApexOptions = {
        chart: {
            type: "area",
            toolbar: { show: false },
            zoom: { enabled: false },
        },
        dataLabels: {
            enabled: false,
        },
        stroke: {
            curve: "smooth",
            width: 3,
        },
        xaxis: {
            categories: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        },
        grid: {
            strokeDashArray: 4,
        },
        colors: ["#4F46E5"], // Indigo
        tooltip: {
            theme: "dark",
        },
    };

    const chartSeries = [
        {
            name: "Orders",
            data: [30, 45, 40, 60, 55, 70, 65],
        },
    ];

    return (
        <Card shadow="none" className="w-full p-3 dark:bg-[#2b292b]">
            <CardHeader >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                            <LineChart className="w-4 h-4 text-white" />
                        </div>
                        <h2 className="text-xl font-semibold text-default-800">
                            Order Sumary Chart
                        </h2>
                    </div>
                </div>
            </CardHeader>
            <CardBody>
                <Chart options={chartOptions}
                    series={chartSeries}
                    type="area"
                    height={350}
                    width={'100%'}
                />
            </CardBody>
        </Card>
    );
}
