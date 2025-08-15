import ShowUp from "@/components/animation/ShowUp";
import DocumentationTable from "@/features/documentation/DocumentationTable";

export default function DocumentationPage() {

    return (
        <div className="w-full h-full items-center flex">
            <ShowUp>
                <DocumentationTable />
            </ShowUp>
        </div>
    )
}