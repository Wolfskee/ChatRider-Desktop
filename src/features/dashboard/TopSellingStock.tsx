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
  { key: "1",  name: "Item A", soldQuantity: 150, remainingQuantity: 50,  price: 12.5  },
  { key: "2",  name: "Item B", soldQuantity: 200, remainingQuantity: 20,  price: 8.99  },
  { key: "3",  name: "Item C", soldQuantity: 75,  remainingQuantity: 100, price: 15.0  },
  { key: "4",  name: "Item D", soldQuantity: 300, remainingQuantity: 10,  price: 5.5   },
  { key: "5",  name: "Item E", soldQuantity: 180, remainingQuantity: 60,  price: 20.0  },
  { key: "6",  name: "Item F", soldQuantity: 90,  remainingQuantity: 150, price: 7.25  },
  { key: "7",  name: "Item G", soldQuantity: 130, remainingQuantity: 45,  price: 9.5   },
  { key: "8",  name: "Item H", soldQuantity: 210, remainingQuantity: 30,  price: 14.0  },
  { key: "9",  name: "Item I", soldQuantity: 160, remainingQuantity: 75,  price: 11.75 },
  { key: "10", name: "Item J", soldQuantity: 50,  remainingQuantity: 200, price: 6.0   },
  { key: "11", name: "Item K", soldQuantity: 110, remainingQuantity: 80,  price: 13.99 },
  { key: "12", name: "Item L", soldQuantity: 95,  remainingQuantity: 60,  price: 16.5  },
  { key: "13", name: "Item M", soldQuantity: 140, remainingQuantity: 25,  price: 18.0  },
  { key: "14", name: "Item N", soldQuantity: 170, remainingQuantity: 40,  price: 10.5  },
  { key: "15", name: "Item O", soldQuantity: 220, remainingQuantity: 15,  price: 21.0  },
];

export default function TopSellingStock() {
    const [page, setPage] = React.useState(1);
    const rowsPerPage = 10;

    const pages = Math.ceil(stockItems.length / rowsPerPage);

    const items = React.useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;

        return stockItems.slice(start, end);
    }, [page, stockItems]);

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
                            <TableRow key={item.key}>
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

