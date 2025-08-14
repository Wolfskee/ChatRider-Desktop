import MainContent from "@/components/mainLayout/MainContent";
import Sidebar from "@/components/mainLayout/Sidebar";
import TitleBar from "@/components/mainLayout/TitleBar";
import { Outlet } from "react-router-dom";

export default function MainLayout() {


    return (
        <div className="flex h-screen bg-content1 flex-col">
            <TitleBar />
            <div className="flex w-full h-[calc(100vh-40px)]">
                <div className="flex flex-col h-full">
                    <Sidebar />
                </div>
                <div className="flex-1">
                    <MainContent>
                        <Outlet />
                    </MainContent>
                </div>
            </div>
        </div>
    )
}