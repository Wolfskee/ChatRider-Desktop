import React from "react";
import { Chip, Button, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@heroui/react";
import { EllipsisVertical } from "lucide-react";
import { statusColorMap, type Doc } from "@/config/documentationTable";

interface Props {
  columnKey: string;
  doc: Doc;
}

function DocumentationTableCellComponent({ columnKey, doc }: Props) {
  const cellValue = doc[columnKey as keyof Doc];

  switch (columnKey) {
    case "fileName":
      return <div className="flex items-center gap-2"><p className="font-semibold">{cellValue}</p></div>;

    case "fileType":
      return <p className="capitalize">{cellValue}</p>;

    case "status":
      return (
        <Chip className="capitalize" color={statusColorMap[cellValue as keyof typeof statusColorMap]} size="sm" variant="flat">
          {cellValue}
        </Chip>
      );

    case "fileDescription":
    case "lastModifyTime":
    case "fileSize":
      return <p className="text-sm text-default-500">{cellValue}</p>;

    case "tags":
      return (
        <div className="flex flex-wrap gap-1">
          {Array.isArray(cellValue) && cellValue.map((tag: string) => <Chip key={tag} size="sm">{tag}</Chip>)}
        </div>
      );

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
      return <>{cellValue}</>;
  }
}

export default React.memo(DocumentationTableCellComponent, (prev, next) => {
  // only re-render if the doc object or columnKey changed
  return prev.doc === next.doc && prev.columnKey === next.columnKey;
});
