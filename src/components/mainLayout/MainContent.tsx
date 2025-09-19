import { useRef } from 'react';
import type { ReactNode } from 'react';
import NavigationBar from './NavigationBar';

interface MainContentProps {
    children: ReactNode;
}

export default function MainContent({ children }: MainContentProps) {
    
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    return (
        <div
            ref={scrollContainerRef}
            className="flex flex-col h-full overflow-y-auto dark:bg-[#141314] bg-default-100 rounded-tl-[15px]"
        >
            <NavigationBar scrollContainerRef={scrollContainerRef}/>
            <div className='flex-1 px-[5%] py-[2%]'>
                {children}
            </div>
        </div>
    );
}
