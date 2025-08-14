import type { SVGProps } from "react";
import type { Selection, ChipProps, SortDescriptor } from "@heroui/react";

import React from "react";
import {
    Table,
    TableHeader,
    TableColumn,
    TableBody,
    TableRow,
    TableCell,
    Input,
    Button,
    DropdownTrigger,
    Dropdown,
    DropdownMenu,
    DropdownItem,
    Chip,
    Pagination,
    Select,
    SelectItem,
} from "@heroui/react";
import { ChevronDownIcon, Download, EllipsisVertical, PlusIcon, SearchIcon } from "lucide-react";
import AddFileButtonDialog from "./AddFileButtonDialog";
import CalendarButton from "./CalendarButton";

export type IconSvgProps = SVGProps<SVGSVGElement> & {
    size?: number;
};

export function capitalize(s: string) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "";
}


export const columns = [
    { name: "FILE NAME", uid: "fileName", sortable: true },
    { name: "FILE TYPE", uid: "fileType", sortable: true },
    { name: "STATUS", uid: "status", sortable: true },
    { name: "DESCRIPTION", uid: "fileDescription", sortable: true },
    { name: "LAST MODIFIED", uid: "lastModifyTime", sortable: true },
    { name: "TAGS", uid: "tags", sortable: true },
    { name: "SIZE", uid: "fileSize", sortable: true },
    { name: "ACTIONS", uid: "actions", sortable: true },
];

export const statusOptions = [
    { name: "Approval", uid: "approval" },
    { name: "Pending", uid: "pending" },
    { name: "Expired", uid: "expired" },
];

export const docs = [
    { id: 1, fileName: "report_q3_2024.pdf", fileType: "PDF", status: "approval", fileDescription: "Quarterly financial report", lastModifyTime: "2024-08-14T10:00:00Z", tags: ["Finance", "Report", "Q3"], fileSize: 1250000 },
    { id: 2, fileName: "project_notes.docx", fileType: "DOCX", status: "pending", fileDescription: "Notes for the new project launch", lastModifyTime: "2024-08-13T15:30:00Z", tags: ["Project", "Notes"], fileSize: 80000 },
    { id: 3, fileName: "meeting_summary.txt", fileType: "TXT", status: "approval", fileDescription: "Summary of last week's meeting", lastModifyTime: "2024-08-12T09:00:00Z", tags: ["Meeting", "Summary"], fileSize: 5400 },
    { id: 4, fileName: "marketing_plan_2025.xlsx", fileType: "XLSX", status: "expired", fileDescription: "Marketing plan for the upcoming year", lastModifyTime: "2024-08-10T14:45:00Z", tags: ["Marketing", "Plan", "2025"], fileSize: 225000 },
    { id: 5, fileName: "logo_design.png", fileType: "PNG", status: "pending", fileDescription: "High-resolution company logo", lastModifyTime: "2024-08-09T18:20:00Z", tags: ["Design", "Logo"], fileSize: 350000 },
    { id: 6, fileName: "employee_handbook.pdf", fileType: "PDF", status: "approval", fileDescription: "Updated employee handbook", lastModifyTime: "2024-08-08T08:00:00Z", tags: ["HR", "Handbook"], fileSize: 975000 },
    { id: 7, fileName: "data_backup_20240807.zip", fileType: "ZIP", status: "approval", fileDescription: "Full data backup", lastModifyTime: "2024-08-07T23:59:00Z", tags: ["Backup", "Data"], fileSize: 452000000 },
    { id: 8, fileName: "presentation_launch.pptx", fileType: "PPTX", status: "pending", fileDescription: "Presentation slides for product launch", lastModifyTime: "2024-08-06T11:00:00Z", tags: ["Presentation", "Launch"], fileSize: 1150000 },
    { id: 9, fileName: "customer_feedback.csv", fileType: "CSV", status: "approval", fileDescription: "Survey results from customers", lastModifyTime: "2024-08-05T16:15:00Z", tags: ["Customer", "Feedback"], fileSize: 64000 },
    { id: 10, fileName: "video_advert.mp4", fileType: "MP4", status: "pending", fileDescription: "30-second advertisement video", lastModifyTime: "2024-08-04T19:30:00Z", tags: ["Video", "Advertisement"], fileSize: 25200000 },
    { id: 11, fileName: "supplier_contract.pdf", fileType: "PDF", status: "approval", fileDescription: "Contract with main supplier", lastModifyTime: "2024-08-03T13:00:00Z", tags: ["Contract", "Supplier"], fileSize: 890000 },
    { id: 12, fileName: "bug_report_082024.json", fileType: "JSON", status: "approval", fileDescription: "System bug reports for August", lastModifyTime: "2024-08-02T10:10:00Z", tags: ["Bug", "Report"], fileSize: 43000 },
    { id: 13, fileName: "training_materials.pdf", fileType: "PDF", status: "pending", fileDescription: "Employee training materials", lastModifyTime: "2024-08-01T15:00:00Z", tags: ["Training", "HR"], fileSize: 1500000 },
    { id: 14, fileName: "invoice_10023.pdf", fileType: "PDF", status: "approval", fileDescription: "Invoice for July 2024", lastModifyTime: "2024-07-31T12:00:00Z", tags: ["Finance", "Invoice"], fileSize: 120000 },
    { id: 15, fileName: "code_archive.tar.gz", fileType: "TAR.GZ", status: "approval", fileDescription: "Archived source code", lastModifyTime: "2024-07-30T22:00:00Z", tags: ["Code", "Archive"], fileSize: 8000000 },
    { id: 16, fileName: "security_policy.docx", fileType: "DOCX", status: "pending", fileDescription: "Updated security policy document", lastModifyTime: "2024-07-29T09:45:00Z", tags: ["Security", "Policy"], fileSize: 99000 },
    { id: 17, fileName: "analytics_dashboard.png", fileType: "PNG", status: "approval", fileDescription: "Screenshot of analytics dashboard", lastModifyTime: "2024-07-28T17:00:00Z", tags: ["Analytics", "Screenshot"], fileSize: 210000 },
    { id: 18, fileName: "legal_disclaimer.txt", fileType: "TXT", status: "approval", fileDescription: "Company legal disclaimer text", lastModifyTime: "2024-07-27T07:20:00Z", tags: ["Legal", "Disclaimer"], fileSize: 3200 },
    { id: 19, fileName: "team_photo.jpg", fileType: "JPG", status: "pending", fileDescription: "Group photo of the team", lastModifyTime: "2024-07-26T20:00:00Z", tags: ["Team", "Photo"], fileSize: 1400000 },
    { id: 20, fileName: "api_documentation.md", fileType: "MD", status: "approval", fileDescription: "Markdown API documentation", lastModifyTime: "2024-07-25T08:40:00Z", tags: ["API", "Documentation"], fileSize: 55000 }
];


const statusColorMap: Record<string, ChipProps["color"]> = {
    approval: "success",
    pending: "warning",
    expired: "danger",
};

const INITIAL_VISIBLE_COLUMNS = ["fileName", "fileType", "status", "fileDescription", "lastModifyTime", "tags", "fileSize"];

type User = (typeof docs)[0];

export default function DocumentationTable() {
    const [filterValue, setFilterValue] = React.useState("");
    const [selectedKeys, setSelectedKeys] = React.useState<Selection>(new Set([]));
    const [visibleColumns, setVisibleColumns] = React.useState<Selection>(
        new Set(INITIAL_VISIBLE_COLUMNS),
    );
    const [statusFilter, setStatusFilter] = React.useState<Selection>("all");
    const [rowsPerPage, setRowsPerPage] = React.useState(10);
    const [sortDescriptor, setSortDescriptor] = React.useState<SortDescriptor>({
        column: "File Size",
        direction: "ascending",
    });

    const [page, setPage] = React.useState(1);

    const hasSearchFilter = Boolean(filterValue);

    const headerColumns = React.useMemo(() => {
        if (visibleColumns === "all") return columns;

        return columns.filter((column) => Array.from(visibleColumns).includes(column.uid));
    }, [visibleColumns]);

    const filteredItems = React.useMemo(() => {
        let filteredDocs = [...docs];


        if (hasSearchFilter) {
            filteredDocs = filteredDocs.filter((doc) =>
                doc.fileName.toLowerCase().includes(filterValue.toLowerCase()),
            );
        }
        if (statusFilter !== "all" && Array.from(statusFilter).length !== statusOptions.length) {
            filteredDocs = filteredDocs.filter((user) =>
                Array.from(statusFilter).includes(user.status),
            );
        }
        return filteredDocs;
    }, [docs, filterValue, statusFilter]);

    const pages = Math.ceil(filteredItems.length / rowsPerPage) || 1;

    const items = React.useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;

        return filteredItems.slice(start, end);
    }, [page, filteredItems, rowsPerPage]);

    const sortedItems = React.useMemo(() => {
        return [...items].sort((a: User, b: User) => {
            const first = a[sortDescriptor.column as keyof User] as number;
            const second = b[sortDescriptor.column as keyof User] as number;
            const cmp = first < second ? -1 : first > second ? 1 : 0;

            return sortDescriptor.direction === "descending" ? -cmp : cmp;
        });
    }, [sortDescriptor, items]);

    const renderCell = React.useCallback((user: User, columnKey: React.Key) => {
        const cellValue = user[columnKey as keyof User];

        console.log(user, columnKey);

        switch (columnKey) {
            case "fileName":
                return (
                    <div className="flex items-center gap-2">
                        <p className="font-semibold">{cellValue}</p>
                    </div>
                );
            case "fileType":
                return (
                    <p className="capitalize">{cellValue}</p>
                );
            case "status":
                return (
                    <Chip
                        className="capitalize"
                        color={statusColorMap[cellValue as keyof typeof statusColorMap]}
                        size="sm"
                        variant="flat"
                    >
                        {cellValue}
                    </Chip>
                );
            case "fileDescription":
                return (
                    <p className="text-sm text-default-500">{cellValue}</p>
                );
            case "lastModifyTime":
                return <p className="text-sm text-default-500">{cellValue}</p>;
            case "tags":
                return (
                    <div className="flex flex-wrap gap-1">
                        {Array.isArray(cellValue) &&
                            cellValue.map((tag: string) => (
                                <Chip key={tag} size="sm">
                                    {tag}
                                </Chip>
                            ))}
                    </div>
                );
            case "fileSize":
                return <p className="text-sm text-default-500">{cellValue}</p>;
            case "actions":
                return (
                    <div className="relative flex justify-end items-center gap-2">
                        <Dropdown>
                            <DropdownTrigger>
                                <Button isIconOnly size="sm" variant="light">
                                    <EllipsisVertical className="text-default-300" />
                                </Button>
                            </DropdownTrigger>
                            <DropdownMenu>
                                <DropdownItem key="view">View</DropdownItem>
                                <DropdownItem key="edit">Edit</DropdownItem>
                                <DropdownItem key="delete">Delete</DropdownItem>
                            </DropdownMenu>
                        </Dropdown>
                    </div>
                );
            default:
                return cellValue;
        }
    }, []);

    const onNextPage = React.useCallback(() => {
        if (page < pages) {
            setPage(page + 1);
        }
    }, [page, pages]);

    const onPreviousPage = React.useCallback(() => {
        if (page > 1) {
            setPage(page - 1);
        }
    }, [page]);

    const onRowsPerPageChange = React.useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
        setRowsPerPage(Number(e.target.value));
        setPage(1);
    }, []);

    const onSearchChange = React.useCallback((value?: string) => {
        if (value) {
            setFilterValue(value);
            setPage(1);
        } else {
            setFilterValue("");
        }
    }, []);

    const onClear = React.useCallback(() => {
        setFilterValue("");
        setPage(1);
    }, []);

    const topContent = React.useMemo(() => {
        return (
            <div className="flex flex-col gap-4">
                <div className="flex justify-between gap-3 items-end">
                    <Input
                        variant="bordered"
                        isClearable
                        className="w-full sm:max-w-[44%]"
                        placeholder="Search by name..."
                        startContent={<SearchIcon />}
                        value={filterValue}
                        onClear={() => onClear()}
                        onValueChange={onSearchChange}
                    />
                    <div className="flex gap-3">
                        <CalendarButton />
                        <Dropdown>
                            <DropdownTrigger className="hidden sm:flex">
                                <Button endContent={<ChevronDownIcon className="text-small" />} variant="flat">
                                    Status
                                </Button>
                            </DropdownTrigger>
                            <DropdownMenu
                                disallowEmptySelection
                                aria-label="Table Columns"
                                closeOnSelect={false}
                                selectedKeys={statusFilter}
                                selectionMode="multiple"
                                onSelectionChange={setStatusFilter}
                            >
                                {statusOptions.map((status) => (
                                    <DropdownItem key={status.uid} className="capitalize">
                                        {capitalize(status.name)}
                                    </DropdownItem>
                                ))}
                            </DropdownMenu>
                        </Dropdown>
                        <Dropdown>
                            <DropdownTrigger className="hidden sm:flex">
                                <Button endContent={<ChevronDownIcon className="text-small" />} variant="flat">
                                    Columns
                                </Button>
                            </DropdownTrigger>
                            <DropdownMenu
                                disallowEmptySelection
                                aria-label="Table Columns"
                                closeOnSelect={false}
                                selectedKeys={visibleColumns}
                                selectionMode="multiple"
                                onSelectionChange={setVisibleColumns}
                            >
                                {columns.map((column) => (
                                    <DropdownItem key={column.uid} className="capitalize">
                                        {capitalize(column.name)}
                                    </DropdownItem>
                                ))}
                            </DropdownMenu>
                        </Dropdown>
                        <AddFileButtonDialog />
                        <Button color="success" endContent={<Download />}>
                            Download
                        </Button>
                    </div>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-default-400 text-small">
                        Total {docs.length} documents
                    </span>
                    <Select
                        variant="bordered"
                        label="Rows per page"
                        size="sm"
                        defaultSelectedKeys={[String(rowsPerPage)]}
                        onChange={(e) => onRowsPerPageChange(e as any)}
                        className="max-w-[220px]"
                    >
                        <SelectItem key={"10"}>
                            10
                        </SelectItem>
                        <SelectItem key={"15"}>
                            15
                        </SelectItem>
                        <SelectItem key={"20"}>
                            20
                        </SelectItem>
                    </Select>
                </div>
            </div>
        );
    }, [
        filterValue,
        statusFilter,
        visibleColumns,
        onSearchChange,
        onRowsPerPageChange,
        docs.length,
        hasSearchFilter,
    ]);

    const bottomContent = React.useMemo(() => {
        return (
            <div className="py-2 px-2 flex justify-between items-center">
                <span className="w-[30%] text-small text-default-400">
                    {selectedKeys === "all"
                        ? "All items selected"
                        : `${selectedKeys.size} of ${filteredItems.length} selected`}
                </span>
                <Pagination
                    variant="bordered"
                    color="primary"
                    page={page}
                    total={pages}
                    onChange={setPage}
                />
                <div className="hidden sm:flex w-[30%] justify-end gap-2">
                    <Button isDisabled={pages === 1} variant="flat" onPress={onPreviousPage}>
                        Previous
                    </Button>
                    <Button isDisabled={pages === 1} variant="flat" onPress={onNextPage}>
                        Next
                    </Button>
                </div>
            </div>
        );
    }, [selectedKeys, items.length, page, pages, hasSearchFilter]);

    return (
        <Table
            shadow="none"
            className="h-full"
            isHeaderSticky
            aria-label="Example table with custom cells, pagination and sorting"
            bottomContent={bottomContent}
            bottomContentPlacement="outside"
            classNames={{
                wrapper: "max-h-[calc(100vh-370px)] h-full",
            }}
            selectedKeys={selectedKeys}
            selectionMode="multiple"
            sortDescriptor={sortDescriptor}
            topContent={topContent}
            topContentPlacement="outside"
            onSelectionChange={setSelectedKeys}
            onSortChange={setSortDescriptor}
        >
            <TableHeader columns={headerColumns}>
                {(column) => (
                    <TableColumn
                        key={column.uid}
                        align={column.uid === "actions" ? "center" : "start"}
                        allowsSorting={column.sortable}
                    >
                        {column.name}
                    </TableColumn>
                )}
            </TableHeader>
            <TableBody emptyContent={"No users found"} items={sortedItems}>
                {(item) => (
                    <TableRow key={item.id}>
                        {(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}
                    </TableRow>
                )}
            </TableBody>
        </Table>
    );
}
