import React, { useState, useEffect } from 'react';
import {
    Menu,
    Home,
    Settings,
    ChevronRight,
    Warehouse,
    Clock,
    Users,
    Cable,
    FileBox,
    MessageCircleMore,
    Notebook, Database, LayoutList, Folder, Trash2
} from 'lucide-react';
import { Button, Card, CardFooter, CardHeader, Divider, Image, Tooltip } from '@heroui/react';
import { useNavigate } from 'react-router-dom';
import { chatHistoryService } from '@/services/chatHistoryService';
import { useChatStore } from '@/store/useChatStore';

// Type definitions
type IconComponent = React.ComponentType<{ size?: number; className?: string }>;

interface SubMenuItem {
    id: string;
    label: string;
    icon: IconComponent;
    href: string;
}

interface MenuItem {
    id: string;
    label: string;
    icon: IconComponent;
    href?: string;
    submenu?: SubMenuItem[];
    isPopover: boolean
}

interface UserProfile {
    name: string;
    email: string;
    initials: string;
}

export default function Sidebar() {
    const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
    const [windowWidth, setWindowWidth] = useState<number>(
        typeof window !== 'undefined' ? window.innerWidth : 1024
    );
    const [openSubmenus, setOpenSubmenus] = useState(new Set());
    const [activeItem, setActiveItem] = useState<string>('home');
    const navigate = useNavigate();
    const { deleteSession, loadSession, clearSession } = useChatStore();
    const [sessions, setSessions] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    // Load sessions function
    const loadSessions = async () => {
        setLoading(true);
        try {
            // First try to get session list from backend
            const backendSessions = await chatHistoryService.getBackendSessions();
            console.log('Backend sessions loaded:', backendSessions);
            
            if (backendSessions.length > 0) {
                // Convert backend session format to frontend format
                const frontendSessions = backendSessions.map(session => 
                    chatHistoryService.convertBackendSessionToFrontend(session)
                );
                setSessions(frontendSessions);
                console.log('Using backend sessions:', frontendSessions);
            } else {
                // If backend has no sessions, clear local storage and set empty list
                console.log('No backend sessions found, clearing local storage');
                chatHistoryService.deleteAllLocalSessions();
                setSessions([]);
            }
        } catch (error) {
            console.error('Error loading sessions from backend:', error);
            // If backend call fails, load from local storage
            const localSessions = chatHistoryService.getAllSessions();
            setSessions(localSessions);
            console.log('Using local sessions as fallback:', localSessions);
        } finally {
            setLoading(false);
        }
    };

    const handleItemClick = (item: MenuItem) => {
        if (item.submenu && item.id !== 'dialogs') {
            // for non-Dialogs menu, expand/collapse submenu
            const newOpenSubmenus = new Set(openSubmenus);
            if (newOpenSubmenus.has(item.id)) {
                newOpenSubmenus.delete(item.id);
            } else {
                newOpenSubmenus.add(item.id);
            }
            setOpenSubmenus(newOpenSubmenus);
        } else if (item.id === 'dialogs') {
            // for Dialogs menu, clear session, navigate to Chat page and expand submenu
            clearSession(); // Clear session state, show CardGrid
            setActiveItem(item.id);
            if (item.href) {
                handleNavigation(item.href);
            }
            // expand submenu
            const newOpenSubmenus = new Set(openSubmenus);
            if (!newOpenSubmenus.has(item.id)) {
                newOpenSubmenus.add(item.id);
            }
            setOpenSubmenus(newOpenSubmenus);
        } else {
            // for other menu, navigate and close all submenus
            setActiveItem(item.id);
            if (item.href) {
                handleNavigation(item.href);
            }
            // close all submenus
            setOpenSubmenus(new Set());
        }
    };


    // generate chat history submenu
    const generateChatHistorySubmenu = (): SubMenuItem[] => {
        if (loading) {
            return [
                { id: 'loading', label: 'Loading...', icon: Clock, href: '#' }
            ];
        }
        
        if (sessions.length === 0) {
            return [
                { id: 'empty', label: 'No chat history', icon: Clock, href: '#' }
            ];
        }
        
        return sessions.map((session) => ({
            id: `history-${session.id}`,
            label: session.title,
            icon: Clock,
            href: `/dialogs?history=${session.id}`
        }));
    };

    // Menu items with nested structure
    const menuItems: MenuItem[] = [
        {
            id: 'home',
            label: 'Home',
            icon: Home,
            href: '/',
            isPopover: false,
        },
        {
            id: 'inventory',
            label: 'Inventory',
            icon: Database,
            href: '/inventory',
            isPopover: true,
            submenu: [
                {
                    id: 'inventory-data',
                    label: 'Inventories Details',
                    icon: LayoutList,
                    href: '/inventory',
                },
                {
                    id: 'warehouse',
                    label: 'Warehouse',
                    icon: Warehouse,
                    href: '/warehouse',
                },
            ]
        },
        {
            id: 'appointments',
            label: 'Appointments',
            icon: Clock,
            href: '/appointments',
            isPopover: false,
        },
        {
            id: 'project',
            label: 'Project',
            icon: Folder,
            href: '/project',
            isPopover: false,
        },
        {
            id: 'clients',
            label: 'Clients',
            icon: Users,
            href: '/clients',
            isPopover: false,
        },
        {
            id: 'suppliers',
            label: 'Suppliers',
            icon: Cable,
            href: '/suppliers',
            isPopover: false,
        },
        {
            id: 'order',
            label: 'Orders',
            icon: FileBox,
            href: '/orders',
            isPopover: false,
        },
        {
            id: 'dialogs',
            label: 'Dialogs',
            icon: MessageCircleMore,
            href: '/dialogs',
            isPopover: true,
            submenu: generateChatHistorySubmenu()
        },
        {
            id: 'settings',
            label: 'Settings',
            icon: Settings,
            isPopover: false
            // isPopover: true,
            // submenu: [
            //     { id: 'notifications', label: 'Notifications', icon: Bell, href: '/settings/notifications' },
            //     { id: 'security', label: 'Security', icon: Lock, href: '/settings/security' },
            //     { id: 'appearance', label: 'Appearance', icon: Palette, href: '/settings/appearance' }
            // ]
        },
        {
            id: 'documentation',
            label: "Documentation",
            href: "/documentation",
            icon: Notebook,
            isPopover: false
        }
    ];

    const userProfile: UserProfile = {
        name: 'John Doe',
        email: 'john@example.com',
        initials: 'JD'
    };

    // Handle window resize
    useEffect(() => {
        const handleResize = (): void => {
            const width = window.innerWidth;
            setWindowWidth(width);

            if (width < 768) {
                setIsCollapsed(true);
            } else if (width >= 768 && windowWidth < 768) {
                setIsCollapsed(false);
            }
        };

        window.addEventListener('resize', handleResize);
        handleResize();

        return () => window.removeEventListener('resize', handleResize);
    }, [windowWidth]);

    // Load sessions on mount and listen for refresh events
    useEffect(() => {
        loadSessions();
        
        // Listen for storage changes (when sessions are updated in other tabs)
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === 'chatSessions') {
                loadSessions();
            }
        };
        
        // Listen for custom refresh event
        const handleRefreshSessions = () => {
            console.log('Sidebar: Received refreshSessions event');
            loadSessions();
        };
        
        window.addEventListener('storage', handleStorageChange);
        window.addEventListener('refreshSessions', handleRefreshSessions);
        
        return () => {
            window.removeEventListener('storage', handleStorageChange);
            window.removeEventListener('refreshSessions', handleRefreshSessions);
        };
    }, []);

    const toggleSidebar = (): void => {
        setIsCollapsed(!isCollapsed);
    };

    const handleNavigation = (href: string) => {
        console.log(`Navigate to ${href}`);
        setActiveItem(href.split('/')[1] || 'home');
        navigate(href);
    };

    const handleSubItemClick = async (subItem: SubMenuItem) => {
        // If empty state or loading state, do not navigate
        if (subItem.id === 'empty' || subItem.id === 'loading' || subItem.href === '#') {
            return;
        }
        
        // If it's a chat history item, load session
        if (subItem.id.startsWith('history-')) {
            const sessionId = subItem.id.replace('history-', '');
            try {
                await loadSession(sessionId);
                handleNavigation('/dialogs');
                setActiveItem(subItem.id);
            } catch (error) {
                console.error('Error loading session:', error);
            }
        } else {
            handleNavigation(subItem.href);
            setActiveItem(subItem.id);
        }
    };

    return (
        <Card radius='none' className={`h-full dark:bg-[##0f0e0f] bg-content1 border-none shadow-none transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-64'} flex flex-col`}>
            <CardHeader className="flex items-center flex-col justify-between">
                <div className='flex items-center justify-between w-full'>
                    {!isCollapsed && (
                        <Image
                            src="src/assets/chatRider.png"
                            width={40}
                        />
                    )}
                    <Button
                        isIconOnly
                        variant='light'
                        color='primary'
                        size='md'
                        onPress={toggleSidebar}
                        aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    >
                        <Menu size={20} />
                    </Button>
                </div>
            </CardHeader>
            <Divider orientation='horizontal' className='bg-default-200' />
            {/* Navigation */}
            <nav className="flex-1 p-3 space-y-2 overflow-y-auto" >
                {menuItems.map((item: MenuItem) => {
                    const Icon = item.icon;
                    const hasSubmenu = item.submenu && item.submenu.length > 0;
                    const isSubmenuOpen = openSubmenus.has(item.id);

                    return (
                        <div
                            key={item.id}
                            className="relative"
                        >
                            <Tooltip
                                isDisabled={!isCollapsed}
                                content={<div className='p-1 flex-col flex gap-2'>
                                    <span className='text-md'>{item.label}</span>
                                    <div className='flex flex-col gap-1'>
                                        {item.submenu && (
                                            item.submenu.map((subItem: SubMenuItem) => {
                                                const SubIcon = subItem.icon;
                                                return (
                                                    <Button
                                                        variant='light'
                                                        color='primary'
                                                        size='sm'
                                                        key={subItem.id}
                                                        onPress={() => handleSubItemClick(subItem)}
                                                        className="text-default-600 justify-start flex"
                                                        aria-label={subItem.label}
                                                    >
                                                        <SubIcon size={16} />
                                                        <span>{subItem.label}</span>
                                                    </Button>
                                                );
                                            })
                                        )}
                                    </div>
                                </div>}
                                placement='right-start'
                            >
                                <Button
                                    variant='light'
                                    color='primary'
                                    isIconOnly={isCollapsed}
                                    onPress={() => handleItemClick(item)}
                                    className={`w-full flex items-center gap-3 px-3 py-2 transition-colors hover:bg-default-100 ${isCollapsed ? 'justify-center' : 'justify-start'
                                        } ${activeItem === item.id ? 'bg-primary-100 font-semibold' : ''}`}
                                    aria-label={item.label}
                                >
                                    <Icon size={20} className="text-default-600 flex-shrink-0" />
                                    {!isCollapsed && (
                                        <>
                                            <span className="text-default-700 flex-1 text-left">{item.label}</span>
                                            {hasSubmenu && item.id === 'dialogs' && (
                                                <ChevronRight
                                                    size={16}
                                                    className={`text-default-400 transition-transform duration-200 ${isSubmenuOpen ? 'rotate-90' : ''
                                                        }`}
                                                />
                                            )}
                                        </>
                                    )}
                                </Button>
                            </Tooltip>

                            {/* Expanded submenu for non-collapsed sidebar */}
                            {!isCollapsed && hasSubmenu && item.submenu && (
                                <div
                                    className={`mt-2 ml-6 flex flex-col gap-1 overflow-hidden transition-all duration-300 ease-in-out ${isSubmenuOpen ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'}`}
                                >
                                    {item.submenu.map((subItem: SubMenuItem) => {
                                        const SubIcon = subItem.icon;
                                        const isChatHistoryItem = item.id === 'dialogs' && !subItem.id.includes('loading') && !subItem.id.includes('empty');
                                        
                                        return (
                                            <div key={subItem.id} className="flex items-center group">
                                                <Button
                                                    color='primary'
                                                    variant='light'
                                                    onPress={() => handleSubItemClick(subItem)}
                                                    aria-label={subItem.label}
                                                    className={`flex-1 justify-start transition-colors duration-150  ${activeItem === subItem.id ? 'bg-primary-100 text-default-600 font-semibold' : 'text-default-600'
                                                        }`}
                                                >
                                                    <SubIcon size={16} />
                                                    <span className="truncate">{subItem.label}</span>
                                                </Button>
                                                {isChatHistoryItem && (
                                                    <Button
                                                        isIconOnly
                                                        size="sm"
                                                        variant="light"
                                                        color="danger"
                                                        onPress={async () => {
                                                            const sessionId = subItem.id.replace('history-', '');
                                                            if (window.confirm(`Are you sure you want to delete "${subItem.label}"?`)) {
                                                                try {
                                                                    await deleteSession(sessionId);
                                                                    // Refresh session list immediately after successful deletion
                                                                    await loadSessions();
                                                                } catch (error) {
                                                                    console.error('Error deleting session:', error);
                                                                }
                                                            }
                                                        }}
                                                        className="opacity-0 group-hover:opacity-100 transition-opacity ml-1"
                                                        aria-label={`Delete ${subItem.label}`}
                                                    >
                                                        <Trash2 size={12} />
                                                    </Button>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}
            </nav>

            {/* Footer */}
            <Divider orientation='horizontal' className='bg-default-200' />
            <CardFooter className="p-4">
                <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : ''}`}>
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                        {userProfile.initials}
                    </div>
                    {!isCollapsed && (
                        <div className="flex-1">
                            <p className="text-sm font-medium text-default-700">{userProfile.name}</p>
                            <p className="text-xs text-default-500">{userProfile.email}</p>
                        </div>
                    )}
                </div>
            </CardFooter>
        </Card>
    );
};
