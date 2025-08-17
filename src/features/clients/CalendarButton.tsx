import { Button, Calendar, Popover, PopoverContent, PopoverTrigger } from "@heroui/react";
import { today } from "@internationalized/date";
import { Calendar1 } from "lucide-react";

export default function CalendarButton() {
    return (
        <Popover placement="bottom" showArrow={true}>
            <PopoverTrigger>
                <Button
                    isIconOnly
                    color="default"
                    variant="flat"
                    
                >
                    <Calendar1 />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="m-0 p-0">
                <Calendar aria-label="Date (Uncontrolled)" defaultValue={today("America/Winnipeg")} />
            </PopoverContent>
        </Popover>
    );
}