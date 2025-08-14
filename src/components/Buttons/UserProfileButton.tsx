import { Avatar, Button, Popover, PopoverContent, PopoverTrigger } from "@heroui/react";

export default function UserProfileButton() {


    return (
        <Popover placement="bottom">
            <PopoverTrigger>
                <Button
                    radius="full"    
                    isIconOnly
                    variant="bordered"
                    className="border-default-500"
                >
                    <Avatar
                        size="sm"
                        src="https://i.pravatar.cc/150?u=a042581f4e29026024d"
                    />
                </Button>

            </PopoverTrigger>
            <PopoverContent>
                <div className="px-1 py-2">
                    <div className="text-small font-bold">Notification Content</div>
                    <div className="text-tiny">This is the Notification content</div>
                </div>
            </PopoverContent>
        </Popover >
    )
}