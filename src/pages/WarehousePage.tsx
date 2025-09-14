import ShowUp from "@/components/animation/ShowUp.tsx";
import {
    Button,
    Card,
    CardBody,
    Input,
    Switch,
    Table,
    TableBody,
    TableCell,
    TableColumn,
    TableHeader,
    TableRow,
    Chip,
} from "@heroui/react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2 } from "lucide-react";

interface WarehouseItem {
    name: string;
    sku: string;
    quantity: number;
    location: string;
}

type LedgerType = "Order" | "Receipt" | "Adjustment";
interface StockLedgerEntry {
    date: string;
    type: LedgerType;
    reference: string;
    name: string;
    quantity: number;
}

type AlertType = "Available below Safety Stock" | "Slow Moving" | "Occupancy";
interface AlertEntry {
    type: AlertType;
    referencePrimary: string;   // e.g., Product / Warehouse id label
    referenceSecondary?: string; // e.g., SKU or sub-note
    href?: string;              // optional link (for order id etc.)
    infoText: string;           // e.g., "500/109", "+15 days", "90% Occupancy"
    infoTone?: "good" | "bad" | "neutral";
}

const initialItems: WarehouseItem[] = [
    { name: "item1", sku: "sku-example-1", quantity: 500, location: "row 1" },
    { name: "item2", sku: "sku-example-2", quantity: 200, location: "row 2" },
    { name: "item3", sku: "sku-example-3", quantity: 1200, location: "row 3" },
    { name: "item4", sku: "sku-example-4", quantity: 800, location: "row 4" },
];

const initialLedger: StockLedgerEntry[] = [
    { date: "2025-09-10", type: "Receipt",    reference: "2025-09-10-001", name: "PO #1001",        quantity: +300 },
    { date: "2025-09-11", type: "Order",      reference: "2025-09-11-014", name: "Sales Order #14", quantity: -120 },
    { date: "2025-09-12", type: "Adjustment", reference: "ADJ-2025-09-12", name: "Cycle Count",     quantity: -5  },
    { date: "2025-09-13", type: "Receipt",    reference: "2025-09-13-007", name: "PO #1012",        quantity: +90 },
];

const initialAlerts: AlertEntry[] = [
    {
        type: "Available below Safety Stock",
        referencePrimary: "Iphone5",
        referenceSecondary: "Kit-008t",
        infoText: "500/109",          // green/red split is handled by styling below
        infoTone: "neutral",
    },
    {
        type: "Slow Moving",
        referencePrimary: "Order ID: 2025-07-09-0121",
        href: "#",                    // make it look link-like; wire later
        infoText: "+15 days",
        infoTone: "good",
    },
    {
        type: "Occupancy",
        referencePrimary: "Warehouse id : D001-k",
        infoText: "90% Occupancy",
        infoTone: "bad",
    },
];

export default function WarehousePage() {
    const [isEditMode, setIsEditMode] = useState(false);
    const navigate = useNavigate();
    const [id, setId] = useState("example-warehouse-id");
    const [manager, setManager] = useState("Weiyu Sun");
    const [address, setAddress] = useState("80 Bison Dr, Winnipeg, MB, 123 456");
    const [items, setItems] = useState<WarehouseItem[]>(initialItems);

    const [stockLedger] = useState<StockLedgerEntry[]>(initialLedger);
    const [alerts] = useState<AlertEntry[]>(initialAlerts);

    const getTypeColor = (type: LedgerType) => {
        switch (type) {
            case "Order": return "success";
            case "Receipt": return "warning";
            case "Adjustment": return "danger";
            default: return "default";
        }
    };

    const getAlertChipColor = (type: AlertType) => {
        switch (type) {
            case "Available below Safety Stock": return "warning";
            case "Slow Moving": return "secondary";
            case "Occupancy": return "danger";
            default: return "default";
        }
    };

    const handleAddItem = () => {
        setItems((prev) => [...prev, { name: "", sku: "", quantity: 0, location: "" }]);
    };

    const handleRemoveItem = (index: number) => {
        setItems((prev) => prev.filter((_, i) => i !== index));
    };

    const handleItemChange = (index: number, field: keyof WarehouseItem, value: string | number) => {
        setItems((prev) => {
            const newItems = [...prev];
            newItems[index] = { ...newItems[index], [field]: value };
            return newItems;
        });
    };

    // Small helper for the green/red mix like "500/109"
    const renderStockRatio = (text: string) => {
        const [left, right] = text.split("/");
        if (!right) return <span>{text}</span>;
        return (
            <span>
        <span className="text-green-600 font-medium">{left}</span>
        <span className="mx-1">/</span>
        <span className="text-red-600 font-medium">{right}</span>
      </span>
        );
    };

    return (
        <ShowUp>
            <div className="p-6 flex flex-col gap-6">
                {/* First Row */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button
                            variant="light"
                            startContent="←"
                            className="text-gray-600"
                            onPress={() => navigate("/inventory")}
                        >
                            ← Back
                        </Button>
                        <h1 className="text-2xl font-bold text-gray-900">Warehouse Name: warehouse 1</h1>
                    </div>

                    <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                            <span className="text-sm text-gray-600">Edit</span>
                            <Switch
                                isSelected={isEditMode}
                                onValueChange={() => setIsEditMode(!isEditMode)}
                                color="primary"
                            />
                        </div>
                        <Button color="primary" variant="solid">Print File</Button>
                        <Button color="default" variant="bordered">Export PDF</Button>
                    </div>
                </div>
            <div className="grid grid-cols-[1fr_1fr_2fr]">
                    <div>
                        <Input
                            isDisabled={!isEditMode}
                            fullWidth
                            label="ID"
                            onValueChange={setId}
                            value={id}
                            labelPlacement="outside-left"
                        />
                    </div>
                    <div className="col-span-1">
                        <Input
                            isDisabled={!isEditMode}
                            fullWidth
                            label="Manager"
                            onValueChange={setManager}
                            value={manager}
                            labelPlacement="outside-left"
                        />
                    </div>
                    <div className="col-span-1">
                        <Input
                            isDisabled={!isEditMode}
                            fullWidth
                            label="Address"
                            onValueChange={setAddress}
                            value={address}
                            labelPlacement="outside-left"
                        />
                    </div>
                </div>

                <div>
                    <div className="grid grid-cols-5 gap-4">
                        <div className="text-center">
                            <div className="text-2xl font-bold text-blue-600">1</div>
                            <div className="text-sm text-gray-600">Capacity</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-orange-600">2</div>
                            <div className="text-sm text-gray-600">Available</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-green-600">1</div>
                            <div className="text-sm text-gray-600">Occupancy</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-purple-600">3</div>
                            <div className="text-sm text-gray-600">In Bound</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-green-600">8</div>
                            <div className="text-sm text-gray-600">Out Bound</div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-x-2">
                    <Card>
                        <CardBody className="p-4">
                            <div className="flex justify-between items-center mb-3">
                                <h3 className="text-base font-semibold">Items</h3>
                                {isEditMode && (
                                    <Button
                                        color="primary"
                                        variant="bordered"
                                        size="sm"
                                        startContent={<Plus size={16} />}
                                        onPress={handleAddItem}
                                    >
                                        Add Item
                                    </Button>
                                )}
                            </div>
                            <Table aria-label="Warehouse items table" classNames={{ th: "py-2 text-sm", td: "py-2 text-sm" }}>
                                <TableHeader>
                                    <TableColumn>Name</TableColumn>
                                    <TableColumn>SKU</TableColumn>
                                    <TableColumn>Quantity</TableColumn>
                                    <TableColumn>Location</TableColumn>
                                    <TableColumn>{isEditMode ? "Actions" : ""}</TableColumn>
                                </TableHeader>
                                <TableBody emptyContent="No items found.">
                                    {items.map((item, index) => (
                                        <TableRow key={index}>
                                            <TableCell>
                                                {isEditMode ? (
                                                    <Input size="sm" value={item.name} onValueChange={(v) => handleItemChange(index, "name", v)} />
                                                ) : item.name}
                                            </TableCell>
                                            <TableCell>
                                                {isEditMode ? (
                                                    <Input size="sm" value={item.sku} onValueChange={(v) => handleItemChange(index, "sku", v)} />
                                                ) : item.sku}
                                            </TableCell>
                                            <TableCell>
                                                {isEditMode ? (
                                                    <Input
                                                        type="number"
                                                        size="sm"
                                                        value={item.quantity.toString()}
                                                        onValueChange={(v) => handleItemChange(index, "quantity", parseInt(v) || 0)}
                                                    />
                                                ) : item.quantity}
                                            </TableCell>
                                            <TableCell>
                                                {isEditMode ? (
                                                    <Input size="sm" value={item.location} onValueChange={(v) => handleItemChange(index, "location", v)} />
                                                ) : item.location}
                                            </TableCell>
                                            <TableCell>
                                                {isEditMode && (
                                                    <Button isIconOnly color="danger" variant="light" size="sm" onPress={() => handleRemoveItem(index)}>
                                                        <Trash2 size={16} />
                                                    </Button>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardBody>
                    </Card>

                    <div className="grid grid-rows-2 gap-y-2">
                        <Card>
                            <CardBody className="p-4">
                                <div className="flex justify-between items-center mb-3">
                                    <h3 className="text-base font-semibold">Stock Ledger</h3>
                                </div>
                                <Table aria-label="Stock ledger table" classNames={{ th: "py-2 text-sm", td: "py-2 text-sm" }}>
                                    <TableHeader>
                                        <TableColumn>Date</TableColumn>
                                        <TableColumn>Type</TableColumn>
                                        <TableColumn>Reference</TableColumn>
                                        <TableColumn>Name</TableColumn>
                                        <TableColumn>Quantity</TableColumn>
                                    </TableHeader>
                                    <TableBody emptyContent="No ledger entries found">
                                        {stockLedger.map((entry, i) => (
                                            <TableRow key={`${entry.reference}-${i}`}>
                                                <TableCell>{entry.date}</TableCell>
                                                <TableCell>
                                                    <Chip size="sm" variant="flat" color={getTypeColor(entry.type)} className="rounded-full">
                                                        {entry.type}
                                                    </Chip>
                                                </TableCell>
                                                <TableCell>
                                                    <span className="text-blue-600 cursor-pointer">{entry.reference}</span>
                                                </TableCell>
                                                <TableCell>{entry.name}</TableCell>
                                                <TableCell className={entry.quantity >= 0 ? "text-green-600" : "text-red-600"}>
                                                    {entry.quantity >= 0 ? "+" : ""}
                                                    {entry.quantity}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardBody>
                        </Card>

                        <Card>
                            <CardBody className="p-4">
                                <h3 className="text-base font-semibold mb-3">Alerts</h3>
                                <Table aria-label="Alerts table" classNames={{ th: "py-2 text-sm", td: "py-2 text-sm" }}>
                                    <TableHeader>
                                        <TableColumn>Type</TableColumn>
                                        <TableColumn>Reference</TableColumn>
                                        <TableColumn>Info</TableColumn>
                                    </TableHeader>
                                    <TableBody emptyContent="No alerts">
                                        {alerts.map((a, idx) => (
                                            <TableRow key={idx}>
                                                <TableCell>
                                                    <Chip size="sm" variant="flat" color={getAlertChipColor(a.type)} className="rounded-full">
                                                        {a.type}
                                                    </Chip>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex flex-col">
                                                        {a.href ? (
                                                            <a href={a.href} className="text-blue-600 underline underline-offset-2">
                                                                {a.referencePrimary}
                                                            </a>
                                                        ) : (
                                                            <span className="font-medium">{a.referencePrimary}</span>
                                                        )}
                                                        {a.referenceSecondary && (
                                                            <span className="text-xs text-gray-500">{a.referenceSecondary}</span>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {a.infoText.includes("/") ? (
                                                        renderStockRatio(a.infoText)
                                                    ) : (
                                                        <span
                                                            className={
                                                                a.infoTone === "good"
                                                                    ? "text-green-600 font-medium"
                                                                    : a.infoTone === "bad"
                                                                        ? "text-red-600 font-medium"
                                                                        : "text-gray-700"
                                                            }
                                                        >
                              {a.infoText}
                            </span>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardBody>
                        </Card>
                    </div>
                </div>
            </div>
        </ShowUp>
    );
}
