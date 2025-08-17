import React from "react";
import {
    Table,
    TableHeader,
    TableColumn,
    TableBody,
    TableRow,
    TableCell,
    Pagination,
    Card,
    CardBody,
    CardHeader,
} from "@heroui/react";
import { Warehouse } from "lucide-react";
import { useTopSelling } from "@/hooks/useDashboard";

export default function TopSellingStock() {

    const topSellingData = useTopSelling();

    const [page, setPage] = React.useState(1);
    const rowsPerPage = 10;

    const pages = Math.ceil(topSellingData.length / rowsPerPage);

    const items = React.useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;

        return topSellingData.slice(start, end);
    }, [page, topSellingData]);

    return (
        <Card className="p-3 dark:bg-[#2b292b]" shadow="none">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                            <Warehouse className="w-4 h-4 text-white" />
                        </div>
                        <h2 className="text-xl font-semibold text-default-800">
                            Top Selling Stock
                        </h2>
                    </div>
                </div>
            </CardHeader>
            <CardBody>
                <Table
                    removeWrapper
                    aria-label="Example table with client side pagination"
                    bottomContent={
                        <div className="flex w-full justify-center">
                            <Pagination
                                isCompact
                                showControls
                                showShadow
                                color="secondary"
                                page={page}
                                total={pages}
                                onChange={(page) => setPage(page)}
                            />
                        </div>
                    }
                    classNames={{
                        wrapper: "min-h-[222px]",
                    }}
                >
                    <TableHeader>
                        <TableColumn key="name">NAME</TableColumn>
                        <TableColumn key="soldQuantity" className="text-right">SOLD QUANTITY</TableColumn>
                        <TableColumn key="remainingQuantity" className="text-right">REMAINING QUANTITY</TableColumn>
                        <TableColumn key="price" className="text-right">PRICE</TableColumn>
                    </TableHeader>
                    <TableBody items={items}>
                        {(item) => (
                            <TableRow key={item.name}>
                                {(columnKey) => {
                                    if (columnKey === "name") return <TableCell>{item.name}</TableCell>;
                                    if (columnKey === "soldQuantity") return <TableCell className="text-right">{Math.floor(Math.random() * 200)}</TableCell>;
                                    if (columnKey === "remainingQuantity") return <TableCell className="text-right">{Math.floor(Math.random() * 100)}</TableCell>;
                                    if (columnKey === "price") return <TableCell className="text-right">${(Math.random() * 100).toFixed(2)}</TableCell>;
                                    return <TableCell>—</TableCell>;
                                }}
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardBody>
        </Card>

    );
}

