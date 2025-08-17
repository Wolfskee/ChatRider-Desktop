import { Button, Popover, PopoverContent, PopoverTrigger, RangeCalendar } from "@heroui/react";
import { today } from "@internationalized/date";
import { Calendar1, X } from "lucide-react";
import React from "react";

interface CalendarButtonProps {
  value?: any;
  onChange?: (date: any) => void;
  onClear?: () => void;
}

export default function CalendarButton({ value, onChange, onClear }: CalendarButtonProps) {
  return (
    <Popover placement="bottom" showArrow={true}>
      <PopoverTrigger>
        <Button
          isIconOnly
          color="default"
          variant="flat"
          className="h-12 w-12"
        >
          <Calendar1 />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="m-0 p-0">
        <div className="flex flex-col items-end gap-2 p-2">
          <RangeCalendar
            aria-label="Date Range"
            value={value}
            onChange={onChange}
            defaultValue={undefined}
          />
          <Button size="sm" variant="light" color="danger" onClick={onClear} aria-label="Clear date range">
            Clear
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}