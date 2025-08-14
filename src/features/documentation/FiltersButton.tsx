import { Button } from "@heroui/react";
import { Filter } from "lucide-react";

export default function FiltersButton() {

    return (
        <Button
            variant="bordered"
        >
            <Filter/>
            Filters
        </Button>
    )
}