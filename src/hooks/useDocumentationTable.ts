// src/hooks/useDocumentationTable.ts
import { useMemo, useCallback, useState } from "react";
import type { Selection, SortDescriptor } from "@heroui/react";
import { columns as allColumns, docs as defaultDocs, INITIAL_VISIBLE_COLUMNS, statusOptions } from "@/config/documentationTable";

export function useDocumentationTable(docs = defaultDocs) {

    const [filterValue, setFilterValue] = useState("");
    const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set([]));
    const [visibleColumns, setVisibleColumns] = useState<Selection>(
        new Set(INITIAL_VISIBLE_COLUMNS),
    );
    const [statusFilter, setStatusFilter] = useState<Selection>("all");
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({ column: "fileSize", direction: "ascending" });
    const [page, setPage] = useState(1);

    const hasSearchFilter = Boolean(filterValue);
    const headerColumns = useMemo(() => {
        if (visibleColumns === "all") return allColumns;
        return allColumns.filter((column) => Array.from(visibleColumns).includes(column.uid));
    }, [visibleColumns]);

    const filteredItems = useMemo(() => {
        let filteredDocs = [...docs];

        if (hasSearchFilter) {
            filteredDocs = filteredDocs.filter((doc) => doc.fileName.toLowerCase().includes(filterValue.toLowerCase()));
        }
        if (statusFilter !== "all" && Array.from(statusFilter).length !== statusOptions.length) {
            filteredDocs = filteredDocs.filter((doc) => Array.from(statusFilter).includes(doc.status));
        }
        return filteredDocs;
    }, [filterValue, statusFilter, docs]);

    const pages = Math.ceil(filteredItems.length / rowsPerPage) || 1;

    const pagedItems = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        return filteredItems.slice(start, end);
    }, [page, rowsPerPage, filteredItems]);

    const sortedItems = useMemo(() => {
        return [...pagedItems].sort((a, b) => {
            const first = a[sortDescriptor.column as keyof typeof a] as number;
            const second = b[sortDescriptor.column as keyof typeof b] as number;
            const cmp = first < second ? -1 : first > second ? 1 : 0;
            return sortDescriptor.direction === "descending" ? -cmp : cmp;
        });
    }, [sortDescriptor, pagedItems]);


    const onSearchChange = useCallback((value?: string) => {
        setFilterValue(value || "");
        setPage(1);
    }, []);

    const onNextPage = () => page < pages && setPage(page + 1);
    const onPreviousPage = () => page > 1 && setPage(page - 1);

    const onRowsPerPageChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
        setRowsPerPage(Number(e.target.value));
        setPage(1);
    }, []);

    const onClear = useCallback(() => {
        setFilterValue("");
        setPage(1);
    }, []);

    return {
        // state
        filterValue,
        statusFilter,
        visibleColumns,
        sortDescriptor,
        selectedKeys,
        rowsPerPage,
        page,
        pages,
        hasSearchFilter,
        filteredItems,
        pagedItems,

        // derived
        headerColumns,
        sortedItems,

        // setters / actions
        setStatusFilter,
        setVisibleColumns,
        setSortDescriptor,
        setSelectedKeys,
        onSearchChange,
        onNextPage,
        onPreviousPage,
        onRowsPerPageChange,
        onClear,
        setPage
    };
}
