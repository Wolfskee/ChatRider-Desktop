import { Button } from "@heroui/react";
import { Download } from "lucide-react";

export default function DownloadAllButton() {

    return (
        <Button
            variant="bordered"
        >
            <Download />
            Download All
        </Button>
    )
}