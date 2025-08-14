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

export const stockItems = [
    { key: "1", name: "Item A", remainingQuantity: 50 },
    { key: "2", name: "Item B", remainingQuantity: 20 },
    { key: "3", name: "Item C", remainingQuantity: 100 },
    { key: "4", name: "Item D", remainingQuantity: 10 },
    { key: "5", name: "Item E", remainingQuantity: 60 },
    { key: "6", name: "Item F", remainingQuantity: 150 },
    { key: "7", name: "Item G", remainingQuantity: 45 },
    { key: "8", name: "Item H", remainingQuantity: 30 },
    { key: "9", name: "Item I", remainingQuantity: 75 },
    { key: "10", name: "Item J", remainingQuantity: 200 },
    { key: "11", name: "Item K", remainingQuantity: 80 },
    { key: "12", name: "Item L", remainingQuantity: 60 },
    { key: "13", name: "Item M", remainingQuantity: 25 },
    { key: "14", name: "Item N", remainingQuantity: 40 },
    { key: "15", name: "Item O", remainingQuantity: 15 },
];

export default function LowQuantityStock() {
    const [page, setPage] = React.useState(1);
    const rowsPerPage = 10;
    const pages = Math.ceil(stockItems.length / rowsPerPage);

    const items = React.useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        return stockItems.slice(start, end);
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
                            <TableRow key={item.key}>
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
