
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Page, NavItemType } from '../types.ts';
import { getNavItemsForRole, IconChevronLeft, IconLogo, IconLogout } from '../constants.tsx';
import { useAuth } from '../hooks/useAuth.ts';

interface SidebarProps {
    activePage: Page;
    setActivePage: (page: Page) => void;
}

const NavItem: React.FC<{ item: NavItemType, isActive: boolean, isCollapsed: boolean, onClick: () => void }> = ({ item, isActive, isCollapsed, onClick }) => {
    const { t } = useTranslation();
    return (
        <li
            onClick={onClick}
            data-page-name={item.name}
            className={`relative flex items-center justify-between py-3 px-4 rounded-lg cursor-pointer transition-colors duration-200 group z-10
                ${isActive
                    ? 'text-white'
                    : 'text-gray-500 hover:bg-primary-50 hover:text-primary-600'
                }`}
        >
            <div className="flex items-center">
                <item.icon className={`w-6 h-6 transition-colors`} />
                {!isCollapsed && <span className="ml-4 font-semibold">{t(`nav.${item.name}`)}</span>}
            </div>
            {!isCollapsed && (
                <>
                    {item.count && (
                         <span className={`text-xs font-bold rounded-full px-2 py-0.5 transition-colors ${
                            isActive ? 'bg-white text-primary-600' : 'bg-gray-200 text-gray-600 group-hover:bg-primary-200 group-hover:text-primary-700'
                         }`}>
                            {item.count}
                        </span>
                    )}
                    {item.isNew && <span className="text-xs font-bold bg-white text-primary-600 rounded-full px-2.5 py-0.5">NEW</span>}
                </>
            )}
        </li>
    );
};

const Sidebar: React.FC<SidebarProps> = ({ activePage, setActivePage }) => {
    const { t } = useTranslation();
    const [isCollapsed, setCollapsed] = useState(false);
    const { user, logout, hasPermission } = useAuth();
    const navRef = useRef<HTMLUListElement>(null);
    const [selectorStyle, setSelectorStyle] = useState({});
    
    const navItems = useMemo(() => {
        if (!user || !user.permissions) return [];
        return getNavItemsForRole(user.permissions).filter(item => item.name !== 'Dashboard');
    }, [user]);

    useEffect(() => {
        const activeItem = navRef.current?.querySelector(`[data-page-name="${activePage}"]`) as HTMLLIElement;
        if (activeItem) {
            setSelectorStyle({
                height: `${activeItem.offsetHeight}px`,
                transform: `translateY(${activeItem.offsetTop}px)`
            });
        }
    }, [activePage, isCollapsed, navItems]);


    if (!user) return null;

    return (
        <div className={`relative hidden md:flex bg-white h-screen flex-col border-r border-gray-200 transition-all duration-300 shrink-0 ${isCollapsed ? 'w-24' : 'w-80'}`}>
            <div className={`flex items-center h-20 px-6 border-b border-gray-200 transition-all ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
                <button
                    onClick={() => hasPermission('dashboard:view') && setActivePage('Dashboard')}
                    className="flex items-center text-left group overflow-hidden"
                    aria-label={t('nav.Dashboard')}
                >
                    <IconLogo className="shrink-0" />
                    {!isCollapsed && (
                        <div className="ml-3">
                             <h1 className="text-lg font-bold text-gray-800 group-hover:text-primary-600 transition-colors">DTFS Platform</h1>
                        </div>
                    )}
                </button>
                 {!isCollapsed && (
                     <button 
                        onClick={() => setCollapsed(!isCollapsed)} 
                        className={`p-1.5 rounded-full hover:bg-gray-100 transition-all text-gray-500 hover:text-gray-800`}
                        aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                     >
                        <IconChevronLeft className={`w-5 h-5 transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`} />
                    </button>
                )}
            </div>
            {isCollapsed && (
                <button 
                    onClick={() => setCollapsed(!isCollapsed)} 
                    className={`absolute top-6 -right-4 bg-white p-1.5 rounded-full border shadow-sm hover:bg-gray-100 transition-all text-gray-500 hover:text-gray-800 z-10`}
                    aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                >
                    <IconChevronLeft className={`w-5 h-5 transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`} />
                </button>
            )}

            <nav className="flex-1 p-4 overflow-y-auto overflow-x-hidden">
                <p className={`text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 transition-opacity ${isCollapsed ? 'text-center opacity-0 h-0' : 'px-4 opacity-100'}`}>{t('nav.mainMenu')}</p>
                <ul ref={navRef} className="relative space-y-2">
                    <div
                        className="absolute left-0 w-full bg-gradient-to-tr from-primary-600 to-secondary-500 rounded-lg shadow-lg shadow-primary-500/40 transition-all duration-300 ease-in-out"
                        style={selectorStyle}
                    />
                    {navItems.map(item => (
                        <NavItem
                            key={item.name}
                            item={item}
                            isActive={activePage === item.name}
                            isCollapsed={isCollapsed}
                            onClick={() => setActivePage(item.name)}
                        />
                    ))}
                </ul>
            </nav>

            <div className="p-4 border-t border-gray-200">
                <div 
                    className={`flex items-center p-2 rounded-lg ${isCollapsed ? 'justify-center' : ''}`}
                >
                    <div className="flex items-center">
                        <img className="w-10 h-10 rounded-full" src={user.avatar} alt={user.name} />
                        {!isCollapsed && (
                            <div className="ml-3 transition-opacity">
                                <p className="font-semibold text-gray-800 text-sm">{user.name}</p>
                                <p className="text-xs text-gray-500">{t(`nav.${user.role}` as any) || user.role}</p>
                            </div>
                        )}
                    </div>
                </div>
                 <button onClick={logout} className={`mt-2 w-full flex items-center p-3 rounded-lg cursor-pointer text-gray-500 hover:bg-red-500/10 hover:text-red-600 transition-colors ${isCollapsed ? 'justify-center' : ''}`}>
                    <IconLogout className="w-6 h-6"/>
                    {!isCollapsed && <span className="ml-4 font-semibold text-sm">{t('header.logout')}</span>}
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
