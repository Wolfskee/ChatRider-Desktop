import { Badge, Button, Popover, PopoverContent, PopoverTrigger } from "@heroui/react";
import { Bell } from "lucide-react";

export default function NotificationButton() {


    return (
        <Popover placement="bottom">
            <Badge color="danger" content={5} shape="circle">
                <PopoverTrigger>
                    <Button
                        radius="full"
                        variant='bordered'
                        className='text-default-500 border-default-500'
                        isIconOnly
                    >
                        <Bell />
                    </Button>
                </PopoverTrigger>
            </Badge>
            <PopoverContent>
                <div className="px-1 py-2">
                    <div className="text-small font-bold">Notification Content</div>
                    <div className="text-tiny">This is the Notification content</div>
                </div>
            </PopoverContent>
        </Popover >
    )
}