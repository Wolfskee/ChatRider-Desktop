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
import { useLowQuantity } from "@/hooks/useDashboard";

export default function LowQuantityStock() {

    const lowQuantityStockItems = useLowQuantity();

    const [page, setPage] = React.useState(1);
    const rowsPerPage = 10;
    const pages = Math.ceil(lowQuantityStockItems.length / rowsPerPage);

    const items = React.useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        return lowQuantityStockItems.slice(start, end);
    }, [page]);

    return (
        <Card className="p-3 dark:bg-[#2b292b]" shadow="none">
            <CardHeader>
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                        <Warehouse className="w-4 h-4 text-white" />
                    </div>
                    <h2 className="text-xl font-semibold text-default-800">Low Quantity Stock</h2>
                </div>
            </CardHeader>
            <CardBody>
                <Table
                    removeWrapper
                    aria-label="Low Quantity Stock Table"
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
                    classNames={{ wrapper: "min-h-[222px]" }}
                >
                    <TableHeader>
                        <TableColumn key="name">ITEM</TableColumn>
                        <TableColumn key="remainingQuantity" className="text-right">
                            LEFT
                        </TableColumn>
                    </TableHeader>

                    <TableBody items={items}>
                        {(item) => (
                            <TableRow key={item.name}>
                                {(columnKey) => {
                                    if (columnKey === "name") return <TableCell>{item.name}</TableCell>;
                                    if (columnKey === "remainingQuantity")
                                        return <TableCell className="text-right">{item.remainingQuantity}</TableCell>;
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
