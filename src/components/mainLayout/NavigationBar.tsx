import { useEffect, useState } from "react";
import usePathname from "@/lib/usePathname";
import { BreadcrumbItem, Breadcrumbs } from "@heroui/react";
import { Home } from "lucide-react";
import { ThemeToggleButton } from "../Buttons/ThemeToggleButton";
import NotificationButton from "../Buttons/NotificationButton";
import UserProfileButton from "../Buttons/UserProfileButton";

interface NavigationBarProps {
    scrollContainerRef: React.RefObject<HTMLDivElement | null>;
}

export default function NavigationBar({ scrollContainerRef }: NavigationBarProps) {
    const pathname = usePathname();
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const container = scrollContainerRef.current;
        if (!container) return;

        const handleScroll = () => {
            setScrolled(container.scrollTop > 20);
        };

        container.addEventListener("scroll", handleScroll, { passive: true });
        return () => container.removeEventListener("scroll", handleScroll);
    }, [scrollContainerRef]);

    return (
        <div
            className={`
                w-full flex items-center justify-between pl-[5%] pr-[5%] py-5
                sticky top-0 z-50
                transition-all duration-300
                ${scrolled
                && "backdrop-blur-md bg-white/70 dark:bg-zinc-900/70"
                }
            `}
        >
            <div className="flex items-center justify-center gap-4">
                <Breadcrumbs
                    classNames={{
                        list: "bg-linear-to-br from-violet-500 to-fuchsia-500 shadow-small",
                    }}
                    itemClasses={{
                        item: "text-white/60 data-[current=true]:text-white",
                        separator: "text-white/40",
                    }}
                    underline="hover"
                    variant="solid"
                >
                    <BreadcrumbItem href="#shopping-cart">
                        <Home size={16} />
                    </BreadcrumbItem>
                    <BreadcrumbItem>{pathname}</BreadcrumbItem>
                </Breadcrumbs>
            </div>
            <div className="flex items-center gap-3">
                <ThemeToggleButton />
                <NotificationButton />
                <UserProfileButton />
            </div>
        </div>
    );
}
