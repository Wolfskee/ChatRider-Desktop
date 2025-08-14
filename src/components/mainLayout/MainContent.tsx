import type { ReactNode } from 'react';
import NavigationBar from './NavigationBar';

interface MainContentProps {
    children: ReactNode;
}

export default function MainContent({ children }: MainContentProps) {
    return (
        <div className="flex-1 w-full overflow-y-auto bg-default-100 dark:bg-[#141314] rounded-tl-[15px]">
            <NavigationBar />
            <div className='px-[5%] py-[2%]'>
                {children}
            </div>
        </div>
    );
}
