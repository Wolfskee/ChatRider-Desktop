import ShowUp from "@/components/animation/ShowUp";
import { docs } from "@/config/documentationTable";
import DocumentationTableBottomControls from "@/features/documentation/DocumentationBottomControls";
import DocumentationTableCell from "@/features/documentation/DocumentationTableCell";
import DocumentationTableTopControls from "@/features/documentation/DocumentationTopControls";
import { useDocumentationTable } from "@/hooks/useDocumentationTable";
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@heroui/react";

export default function DocumentationPage() {
    const {
        filterValue,
        statusFilter,
        visibleColumns,
        sortDescriptor,
        selectedKeys,
        rowsPerPage,
        page,
        pages,
        filteredItems,

        headerColumns,
        sortedItems,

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
    } = useDocumentationTable();

    return (
        <div className="w-full h-full items-center flex">
            <ShowUp>
                <Table
                    shadow="none"
                    className="h-full"
                    isHeaderSticky
                    aria-label="Example table with custom cells, pagination and sorting"
                    bottomContent={
                        <DocumentationTableBottomControls
                            selectedKeys={selectedKeys}
                            filteredItemsLength={filteredItems.length}
                            page={page}
                            pages={pages}
                            onPreviousPage={onPreviousPage}
                            onNextPage={onNextPage}
                            setPage={setPage}
                        />
                    }
                    bottomContentPlacement="outside"
                    classNames={{
                        wrapper: "max-h-[calc(100vh-370px)] h-full",
                    }}
                    selectedKeys={selectedKeys}
                    selectionMode="multiple"
                    sortDescriptor={sortDescriptor}
                    topContent={
                        <DocumentationTableTopControls
                            filterValue={filterValue}
                            onSearchChange={onSearchChange}
                            onClear={onClear}
                            statusFilter={statusFilter}
                            setStatusFilter={setStatusFilter}
                            visibleColumns={visibleColumns}
                            setVisibleColumns={setVisibleColumns}
                            rowsPerPage={rowsPerPage}
                            onRowsPerPageChange={onRowsPerPageChange}
                            docsLength={docs.length}
                        />
                    }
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
                                {(columnKey) => <TableCell>
                                    <DocumentationTableCell columnKey={columnKey as string} doc={item} />
                                </TableCell>}
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </ShowUp>
        </div>
    )
}


