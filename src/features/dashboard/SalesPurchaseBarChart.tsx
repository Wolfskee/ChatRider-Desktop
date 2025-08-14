import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";
import { Card, CardBody, CardHeader } from "@heroui/react";
import { BarChart } from "lucide-react";

export default function SalesPurchaseBarChart() {
    const chartOptions: ApexOptions = {
        chart: {
            type: "bar",
            toolbar: { show: false },
        },
        plotOptions: {
            bar: {
                columnWidth: "50%",
                distributed: false,
                borderRadius: 10,
                borderRadiusApplication: "end",
            },
        },
        dataLabels: {
            enabled: false,
        },
        grid: {
            strokeDashArray: 2,
        },
        xaxis: {
            categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
        },
        colors: ["#17C964", "#F31260"],
        legend: {
            position: "top",
            horizontalAlign: "right",
        },
    };

    const chartSeries: ApexAxisChartSeries = [
        {
            name: "Sales",
            data: [30, 40, 45, 50, 49, 60],
        },
        {
            name: "Purchase",
            data: [25, 35, 40, 48, 44, 55],
        },
    ];

    return (
        <Card shadow="none" className="w-full p-3 dark:bg-[#2b292b]">
            <CardHeader >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                            <BarChart className="w-4 h-4 text-white" />
                        </div>
                        <h2 className="text-xl font-semibold text-default-800">
                            Sales & Purchase Bar Chart
                        </h2>
                    </div>
                </div>
            </CardHeader>
            <CardBody>
                <Chart
                    options={chartOptions}
                    series={chartSeries}
                    type="bar"
                    height={350}
                    width={'100%'}
                />
            </CardBody>
        </Card>
    );
}
