import type { ReactNode } from 'react';

interface MainContentProps {
    children: ReactNode;
}

export default function MainContent({ children }: MainContentProps) {
    return (
        <div className="flex-1 w-full overflow-y-auto bg-default-100 rounded-tl-[15px] p-[5%]">
            {children}
        </div>
    );
}
