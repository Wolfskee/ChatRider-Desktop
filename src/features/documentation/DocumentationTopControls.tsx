import {
    Input,
    Button,
    Dropdown,
    DropdownMenu,
    DropdownItem,
    DropdownTrigger,
    Select,
    SelectItem
} from "@heroui/react";
import { ChevronDownIcon, Download, SearchIcon } from "lucide-react";
import { capitalize, columns, statusOptions } from "@/config/documentationTable";
import AddFileButtonDialog from "./AddFileButtonDialog";
import CalendarButton from "./CalendarButton";

interface Props {
    filterValue: string;
    onSearchChange: (value?: string) => void;
    onClear: () => void;
    statusFilter: any;
    setStatusFilter: any;
    visibleColumns: any;
    setVisibleColumns: any;
    rowsPerPage: number;
    onRowsPerPageChange: (e: any) => void;
    docsLength: number;
}

export default function DocumentationTableTopControls({
    filterValue,
    onSearchChange,
    onClear,
    statusFilter,
    setStatusFilter,
    visibleColumns,
    setVisibleColumns,
    rowsPerPage,
    onRowsPerPageChange,
    docsLength,
}: Props) {
    const rowsPerPageOptions = [10, 15, 20];
    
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
                    onClear={onClear}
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
                    Total {docsLength} documents
                </span>
                <Select
                    variant="bordered"
                    label="Rows per page"
                    size="sm"
                    defaultSelectedKeys={[String(rowsPerPage)]}
                    onChange={(e) => onRowsPerPageChange(e as any)}
                    className="max-w-[220px]"
                >
                    {rowsPerPageOptions.map((option) => (
                        <SelectItem key={option} textValue={String(option)}>{option}</SelectItem>
                    ))}
                </Select>
            </div>
        </div>
    );
}
