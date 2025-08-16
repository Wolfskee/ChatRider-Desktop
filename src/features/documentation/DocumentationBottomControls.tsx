import { Button, Pagination } from "@heroui/react";

interface Props {
    selectedKeys: any;
    filteredItemsLength: number;
    page: number;
    pages: number;
    onPreviousPage: () => void;
    onNextPage: () => void;
    setPage: (page: number) => void;
}

export default function DocumentationTableBottomControls({
    selectedKeys,
    filteredItemsLength,
    page,
    pages,
    onPreviousPage,
    onNextPage,
    setPage,
}: Props) {
    return (
        <div className="py-2 px-2 flex justify-between items-center">
            <span className="w-[30%] text-small text-default-400">
                {selectedKeys === "all"
                    ? "All items selected"
                    : `${selectedKeys.size} of ${filteredItemsLength} selected`}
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
}
