import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { IconSearch, IconChevronDown, IconBell, IconUser } from '../constants.tsx';
import { useAuth } from '../hooks/useAuth.ts';
import { Notification, Page, Product, Order, Shipment, User } from '../types.ts';
import NotificationDropdown from './NotificationDropdown.tsx';
import useDebounce from '../hooks/useDebounce.ts';
import GlobalSearch from './GlobalSearch.tsx';
import { performGlobalSearch } from '../services/geminiService.ts';

interface HeaderProps {
    notifications: Notification[];
    setNotifications: React.Dispatch<React.SetStateAction<Notification[]>>;
    setActivePage: (page: Page) => void;
    products: Product[];
    orders: Order[];
    shipments: Shipment[];
    users: Omit<User, 'permissions'>[];
}


const Header: React.FC<HeaderProps> = ({ notifications, setNotifications, setActivePage, products, orders, shipments, users }) => {
    const { user } = useAuth();
    const { t, i18n } = useTranslation();
    const [isLangOpen, setIsLangOpen] = useState(false);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const langDropdownRef = useRef<HTMLDivElement>(null);
    const notificationsRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLDivElement>(null);

    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<any>({ products: [], orders: [], shipments: [], users: [] });
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isSearchLoading, setIsSearchLoading] = useState(false);
    const debouncedSearchQuery = useDebounce(searchQuery, 500);

    // Use a ref to hold the latest data without causing re-renders of the search effect
    const searchDataRef = useRef({ products, orders, shipments, users });
    useEffect(() => {
        searchDataRef.current = { products, orders, shipments, users };
    });

    const languages: Record<string, {name: string, flag: string}> = {
        en: { name: t('header.languages.en'), flag: '🇬🇧' },
        fr: { name: t('header.languages.fr'), flag: '🇫🇷' },
        sw: { name: t('header.languages.sw'), flag: '🇰🇪' },
        ar: { name: t('header.languages.ar'), flag: '🇸🇦' },
        pt: { name: t('header.languages.pt'), flag: '🇵🇹' },
        ha: { name: t('header.languages.ha'), flag: '🇳🇬' },
        yo: { name: t('header.languages.yo'), flag: '🇳🇬' },
        ig: { name: t('header.languages.ig'), flag: '🇳🇬' },
    };
    
    const unreadCount = notifications.filter(n => !n.isRead).length;

    const changeLanguage = (lng: string) => {
        i18n.changeLanguage(lng);
        setIsLangOpen(false);
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (langDropdownRef.current && !langDropdownRef.current.contains(event.target as Node)) {
                setIsLangOpen(false);
            }
            if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
                setIsNotificationsOpen(false);
            }
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setIsSearchOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [langDropdownRef, notificationsRef, searchRef]);

    useEffect(() => {
        if (debouncedSearchQuery) {
            const runSearch = async () => {
                setIsSearchLoading(true);
                setIsSearchOpen(true);
                setSearchResults({ products: [], orders: [], shipments: [], users: [] });

                try {
                    const currentData = searchDataRef.current;
                    const resultIds = await performGlobalSearch(debouncedSearchQuery, currentData);
                    
                    const newResults = {
                        products: currentData.products.filter(p => resultIds.products.includes(p.id.toString())),
                        orders: currentData.orders.filter(o => resultIds.orders.includes(o.id)),
                        shipments: currentData.shipments.filter(s => resultIds.shipments.includes(s.id)),
                        users: currentData.users.filter(u => resultIds.users.includes(u.id)),
                    };
                    setSearchResults(newResults);
                } catch (error) {
                    console.error("Global AI search failed:", error);
                } finally {
                    setIsSearchLoading(false);
                }
            };
            runSearch();
        } else {
            setIsSearchOpen(false);
            setSearchResults({ products: [], orders: [], shipments: [], users: [] });
        }
    }, [debouncedSearchQuery]);
    
    const handleMarkAsRead = (id: string) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    };

    const handleMarkAllRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    };

    return (
        <header className="bg-white h-20 flex items-center justify-between px-4 sm:px-8 border-b border-gray-200 shrink-0">
            <div ref={searchRef} className="relative w-full max-w-sm">
                <IconSearch className="absolute ltr:left-3 rtl:right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                <input 
                    type="text" 
                    placeholder={t('header.searchPlaceholder')} 
                    className="w-full bg-gray-100 border-transparent rounded-lg ltr:pl-10 rtl:pr-10 ltr:pr-4 rtl:pl-4 py-2 focus:ring-2 focus:ring-primary-500 focus:bg-white"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => { if(searchQuery) setIsSearchOpen(true) }}
                />
                {isSearchOpen && (
                    <GlobalSearch 
                        query={debouncedSearchQuery}
                        results={searchResults}
                        isLoading={isSearchLoading}
                        onClose={() => setIsSearchOpen(false)}
                        setActivePage={setActivePage}
                    />
                )}
            </div>
            <div className="ltr:ml-auto rtl:mr-auto flex items-center space-x-6 rtl:space-x-reverse">
                <div className="hidden md:flex items-center space-x-2 rtl:space-x-reverse">
                    <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                    </span>
                    <span className="text-gray-600 font-medium">{t(`nav.${user?.role}` as any) || user?.role}</span>
                </div>
                 <div className="relative" ref={langDropdownRef}>
                    <button onClick={() => setIsLangOpen(!isLangOpen)} className="flex items-center space-x-2 rtl:space-x-reverse cursor-pointer hover:bg-gray-100 p-2 rounded-md">
                        <span className="text-lg">{languages[i18n.language]?.flag || '🇬🇧'}</span>
                        <span className="font-semibold text-gray-700">{i18n.language.toUpperCase()}</span>
                        <IconChevronDown className="w-5 h-5 text-gray-500" />
                    </button>
                    {isLangOpen && (
                        <div className="absolute ltr:right-0 rtl:left-0 mt-2 w-48 bg-white rounded-md shadow-lg z-20 animate-fade-in border border-gray-100">
                             {Object.keys(languages).map((lng) => (
                                <a key={lng} onClick={() => changeLanguage(lng)} className={`flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer ${i18n.language === lng ? 'bg-gray-100' : ''}`}>
                                    <span className="text-lg">{languages[lng].flag}</span>
                                    <span>{languages[lng].name}</span>
                                </a>
                            ))}
                        </div>
                    )}
                </div>
                 <div className="relative" ref={notificationsRef}>
                    <button onClick={() => setIsNotificationsOpen(o => !o)} className="relative cursor-pointer text-gray-500 hover:text-gray-800 p-2 hover:bg-gray-100 rounded-full">
                        <IconBell className="w-7 h-7"/>
                         {unreadCount > 0 && (
                            <span className="absolute top-1 right-1 flex items-center justify-center h-5 w-5 bg-red-500 text-white text-xs font-bold rounded-full border-2 border-white">
                                {unreadCount}
                            </span>
                        )}
                    </button>
                    {isNotificationsOpen && (
                        <NotificationDropdown 
                            notifications={notifications}
                            onClose={() => setIsNotificationsOpen(false)}
                            onMarkAllRead={handleMarkAllRead}
                            onMarkAsRead={handleMarkAsRead}
                            setActivePage={setActivePage}
                        />
                    )}
                </div>
                {user && (
                    <div onClick={() => setActivePage('Profile')} className="flex items-center space-x-3 rtl:space-x-reverse cursor-pointer p-1 rounded-lg hover:bg-gray-100">
                        <img className="w-10 h-10 rounded-full" src={user.avatar} alt={user.name} />
                        <div className="hidden lg:block">
                            <p className="font-semibold text-sm text-gray-800">{user.name}</p>
                            <p className="text-xs text-gray-500">{user.email}</p>
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
};

export default Header;