import React, { useState, useEffect } from 'react';
import {
    Menu,
    X,
    Home,
    Users,
    Settings,
    FileText,
    BarChart3,
    ChevronRight,
    User,
    UserPlus,
    Shield,
    Bell,
    Lock,
    Palette
} from 'lucide-react';
import { Button, Card, CardHeader, Divider, Tooltip } from '@heroui/react';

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

    const handleItemClick = (item: MenuItem) => {
        if (item.submenu) {
            // Toggle submenu visibility - allow multiple submenus to be open
            const newOpenSubmenus = new Set(openSubmenus);
            if (newOpenSubmenus.has(item.id)) {
                newOpenSubmenus.delete(item.id);
            } else {
                newOpenSubmenus.add(item.id);
            }
            setOpenSubmenus(newOpenSubmenus);
        } else {
            // Set as active item for navigation
            setActiveItem(item.id);
            if (item.href) {
                handleNavigation(item.href);
            }
        }
    };


    // Menu items with nested structure
    const menuItems: MenuItem[] = [
        {
            id: 'home',
            label: 'Home',
            icon: Home,
            href: '/home',
            isPopover: false,
        },
        {
            id: 'users',
            label: 'Users',
            icon: Users,
            isPopover: true,
            submenu: [
                { id: 'all-users', label: 'All Users', icon: User, href: '/users' },
                { id: 'add-user', label: 'Add User', icon: UserPlus, href: '/users/add' },
                { id: 'permissions', label: 'Permissions', icon: Shield, href: '/users/permissions' }
            ]
        },
        {
            id: 'reports',
            label: 'Reports',
            icon: BarChart3,
            href: '/reports',
            isPopover: false,
        },
        {
            id: 'documents',
            label: 'Documents',
            icon: FileText,
            href: '/documents',
            isPopover: false,
        },
        {
            id: 'settings',
            label: 'Settings',
            icon: Settings,
            isPopover: true,
            submenu: [
                { id: 'notifications', label: 'Notifications', icon: Bell, href: '/settings/notifications' },
                { id: 'security', label: 'Security', icon: Lock, href: '/settings/security' },
                { id: 'appearance', label: 'Appearance', icon: Palette, href: '/settings/appearance' }
            ]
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

            // Auto-collapse on small screens
            if (width < 768) {
                setIsCollapsed(true);
            } else if (width >= 768 && windowWidth < 768) {
                // Auto-expand when going from small to large screen
                setIsCollapsed(false);
            }
        };

        window.addEventListener('resize', handleResize);
        handleResize(); // Call once on mount

        return () => window.removeEventListener('resize', handleResize);
    }, [windowWidth]);

    const toggleSidebar = (): void => {
        setIsCollapsed(!isCollapsed);
    };

    const handleNavigation = (href: string) => {
        console.log(`Navigate to ${href}`);
        setActiveItem(href.split('/')[1] || 'home'); // Simple active state management
    };

    const handleSubItemClick = (subItem: SubMenuItem) => {
        handleNavigation(subItem.href);
        setActiveItem(subItem.id);
    };

    // const handleItemClick = (item: MenuItem): void => {
    //     if (item.submenu && isCollapsed) {
    //         setActivePopover(activePopover === item.id ? null : item.id);
    //     }
    // };

    // const handleMouseEnter = (itemId: string): void => {
    //     if (isCollapsed) {
    //         setHoveredItem(itemId);
    //     }
    // };

    // const handleMouseLeave = (): void => {
    //     setHoveredItem(null);
    // };

    // const handleNavigation = (href: string): void => {
    //     console.log(`Navigate to ${href}`);
    // };


    return (
        <Card radius='none' className={`bg-content1 border-none shadow-none transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-64'} flex flex-col`}>
            <CardHeader className="flex items-center flex-col justify-between">
                <div className='flex items-center justify-between w-full'>
                    {!isCollapsed && (
                        <h2 className="text-lg font-semibold text-gray-800">Dashboard</h2>
                    )}
                    <Button
                        isIconOnly
                        variant='light'
                        size='md'
                        onPress={toggleSidebar}
                        aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    >
                        {isCollapsed ? <Menu size={20} /> : <X size={20} />}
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
                        // onMouseEnter={() => handleMouseEnter(item.id)}
                        // onMouseLeave={handleMouseLeave}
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
                                    isIconOnly={isCollapsed}
                                    onPress={() => handleItemClick(item)}
                                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-md transition-colors hover:bg-gray-100 ${isCollapsed ? 'justify-center' : 'justify-start'
                                        } ${activeItem === item.id ? 'bg-default-100' : ''}`}
                                    aria-label={item.label}
                                >
                                    <Icon size={20} className="text-gray-600 flex-shrink-0" />
                                    {!isCollapsed && (
                                        <>
                                            <span className="text-gray-700 flex-1 text-left">{item.label}</span>
                                            {hasSubmenu && (
                                                <ChevronRight
                                                    size={16}
                                                    className={`text-gray-400 transition-transform duration-200 ${isSubmenuOpen ? 'rotate-90' : ''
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
                                    className={`ml-6 flex flex-col gap-1 overflow-hidden transition-all duration-300 ease-in-out ${isSubmenuOpen ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'}`}
                                >
                                    {item.submenu.map((subItem: SubMenuItem) => {
                                        const SubIcon = subItem.icon;
                                        return (
                                            <Button
                                                variant='light'
                                                key={subItem.id}
                                                onPress={() => handleSubItemClick(subItem)}
                                                aria-label={subItem.label}
                                                className={`w-full justify-start transition-colors duration-150  ${activeItem === subItem.id ? 'bg-default-100 text-default-600' : 'text-default-600'
                                                    }`}
                                            >
                                                <SubIcon size={16} />
                                                <span>{subItem.label}</span>
                                            </Button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}
            </nav>

            {/* Footer */}
            {/* <div className="p-4 border-t border-gray-200">
                    <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : ''}`}>
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                            {userProfile.initials}
                        </div>
                        {!isCollapsed && (
                            <div className="flex-1">
                                <p className="text-sm font-medium text-gray-700">{userProfile.name}</p>
                                <p className="text-xs text-gray-500">{userProfile.email}</p>
                            </div>
                        )}
                    </div>
                </div> */}
        </Card>
    );
};
