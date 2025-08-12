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
}

interface TooltipProps {
  children: React.ReactNode;
  content: string;
  show: boolean;
}

interface PopoverProps {
  item: MenuItem;
  show: boolean;
  onClose: () => void;
}

interface UserProfile {
  name: string;
  email: string;
  initials: string;
}

const Sidebar: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [windowWidth, setWindowWidth] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [activePopover, setActivePopover] = useState<string | null>(null);

  // Menu items with nested structure
  const menuItems: MenuItem[] = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      href: '/home'
    },
    {
      id: 'users',
      label: 'Users',
      icon: Users,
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
      href: '/reports'
    },
    {
      id: 'documents',
      label: 'Documents',
      icon: FileText,
      href: '/documents'
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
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

  const handleItemClick = (item: MenuItem): void => {
    if (item.submenu && isCollapsed) {
      setActivePopover(activePopover === item.id ? null : item.id);
    }
  };

  const handleMouseEnter = (itemId: string): void => {
    if (isCollapsed) {
      setHoveredItem(itemId);
    }
  };

  const handleMouseLeave = (): void => {
    setHoveredItem(null);
  };

  const handleNavigation = (href: string): void => {
    console.log(`Navigate to ${href}`);
    // Add your navigation logic here
  };

  const Tooltip: React.FC<TooltipProps> = ({ children, content, show }) => (
    <div className="relative">
      {children}
      {show && (
        <div className="absolute left-full ml-2 top-1/2 transform -translate-y-1/2 bg-gray-800 text-white px-2 py-1 rounded text-sm whitespace-nowrap z-50">
          {content}
          <div className="absolute right-full top-1/2 transform -translate-y-1/2 border-4 border-transparent border-r-gray-800"></div>
        </div>
      )}
    </div>
  );

  const Popover: React.FC<PopoverProps> = ({ item, show, onClose }) => {
    if (!show || !item.submenu) return null;

    return (
      <div className="absolute left-full ml-1 top-0 bg-white border border-gray-200 rounded-lg shadow-lg py-2 z-50 min-w-48">
        <div className="px-3 py-2 text-sm font-medium text-gray-900 border-b border-gray-100">
          {item.label}
        </div>
        {item.submenu.map((subItem: SubMenuItem) => {
          const SubIcon = subItem.icon;
          return (
            <button
              key={subItem.id}
              className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center gap-3 text-sm text-gray-700"
              onClick={() => {
                handleNavigation(subItem.href);
                onClose();
              }}
            >
              <SubIcon size={16} />
              {subItem.label}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className={`bg-white border-r border-gray-200 transition-all duration-300 ${
        isCollapsed ? 'w-16' : 'w-64'
      } flex flex-col`}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          {!isCollapsed && (
            <h2 className="text-lg font-semibold text-gray-800">Dashboard</h2>
          )}
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-md hover:bg-gray-100 transition-colors"
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <Menu size={20} /> : <X size={20} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item: MenuItem) => {
            const Icon = item.icon;
            const hasSubmenu = item.submenu && item.submenu.length > 0;
            
            return (
              <div
                key={item.id}
                className="relative"
                onMouseEnter={() => handleMouseEnter(item.id)}
                onMouseLeave={handleMouseLeave}
              >
                <Tooltip 
                  content={item.label} 
                  show={isCollapsed && hoveredItem === item.id && !hasSubmenu}
                >
                  <button
                    onClick={() => {
                      if (hasSubmenu) {
                        handleItemClick(item);
                      } else if (item.href) {
                        handleNavigation(item.href);
                      }
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-md transition-colors hover:bg-gray-100 ${
                      isCollapsed ? 'justify-center' : 'justify-start'
                    }`}
                    aria-label={item.label}
                  >
                    <Icon size={20} className="text-gray-600 flex-shrink-0" />
                    {!isCollapsed && (
                      <>
                        <span className="text-gray-700 flex-1 text-left">{item.label}</span>
                        {hasSubmenu && <ChevronRight size={16} className="text-gray-400" />}
                      </>
                    )}
                  </button>
                </Tooltip>

                {/* Popover for collapsed sidebar with submenu */}
                <Popover
                  item={item}
                  show={isCollapsed && activePopover === item.id}
                  onClose={() => setActivePopover(null)}
                />

                {/* Expanded submenu for non-collapsed sidebar */}
                {!isCollapsed && hasSubmenu && item.submenu && (
                  <div className="mt-1 ml-6 space-y-1">
                    {item.submenu.map((subItem: SubMenuItem) => {
                      const SubIcon = subItem.icon;
                      return (
                        <button
                          key={subItem.id}
                          onClick={() => handleNavigation(subItem.href)}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm text-gray-600 hover:bg-gray-50 transition-colors"
                          aria-label={subItem.label}
                        >
                          <SubIcon size={16} />
                          <span>{subItem.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200">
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
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 p-8">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Main Content</h1>
          <p className="text-gray-600 mb-4">
            This is the main content area. The sidebar will automatically collapse when the window width is less than 768px.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i: number) => (
              <div key={i} className="bg-gray-50 p-4 rounded-md">
                <h3 className="font-semibold mb-2">Card {i}</h3>
                <p className="text-gray-600 text-sm">Sample content for card {i}</p>
              </div>
            ))}
          </div>
          
          <div className="mt-8 p-4 bg-blue-50 rounded-md">
            <h3 className="font-semibold text-blue-900 mb-2">TypeScript Sidebar Features:</h3>
            <ul className="text-blue-800 text-sm space-y-1">
              <li>• Fully typed with TypeScript interfaces</li>
              <li>• Type-safe props and state management</li>
              <li>• Auto-collapses on screens smaller than 768px</li>
              <li>• Manual toggle button to control collapse</li>
              <li>• Hover tooltips show button content when collapsed</li>
              <li>• Submenus appear as popovers when collapsed</li>
              <li>• Accessibility attributes included</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;