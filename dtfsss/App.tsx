import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar.tsx';
import Header from './components/Header.tsx';
import Dashboard from './components/Dashboard.tsx';
import Chat from './components/Chat.tsx';
import DocumentWizard from './components/DocumentWizard.tsx';
import TradeFinance from './components/TradeFinance.tsx';
import Marketplace from './components/Marketplace.tsx';
import Training from './components/Training.tsx';
import Wallet from './components/Wallet.tsx';
import ProductManagement from './components/ProductManagement.tsx';
import OrderManagement from './components/OrderManagement.tsx';
import AIAssistant from './components/AIAssistant.tsx';
import LoginScreen from './components/LoginScreen.tsx';
import { Page, Product, Order, Supplier, Contract, Shipment, Vehicle, Driver, LogisticsDocument, Quote, InsuranceClaim, CustomsFiling, CommunicationMessage, Client, Commission, User, Dispute, ContentItem, SystemSettings, SupportTicket, UserRole, EscrowAgreement, EscrowStatus, Notification } from './types.ts';
import { AuthProvider } from './contexts/AuthContext.tsx';
import { useAuth } from './hooks/useAuth.ts';
import AIProductRecommendation from './components/ProductDiscovery.tsx';
import SupplierManagement from './components/SupplierManagement.tsx';
import OrderPlacement from './components/OrderPlacement.tsx';
import QualityControl from './components/QualityControl.tsx';
import RequestInspection from './components/RequestInspection.tsx';
import ContractManagement from './components/ContractManagement.tsx';
import ShipmentManagement from './components/ShipmentManagement.tsx';
import RoutePlanning from './components/RoutePlanning.tsx';
import FleetManagement from './components/FleetManagement.tsx';
import LogisticsDocumentation from './components/LogisticsDocumentation.tsx';
import Communication from './components/Communication.tsx';
import PricingAndQuotes from './components/PricingAndQuotes.tsx';
import InsuranceManagement from './components/InsuranceManagement.tsx';
import CustomsClearance from './components/CustomsClearance.tsx';
import ClientManagement from './components/ClientManagement.tsx';
import CommissionTracking from './components/CommissionTracking.tsx';
import LocalSupport from './components/LocalSupport.tsx';
import MarketDevelopment from './components/MarketDevelopment.tsx';
import BasicAnalytics from './components/BasicAnalytics.tsx';
import UserOnboarding from './components/UserOnboarding.tsx';
import UserManagement from './components/UserManagement.tsx';
import RoleManagement from './components/RoleManagement.tsx';
import SystemConfiguration from './components/SystemConfiguration.tsx';
import ContentModeration from './components/ContentModeration.tsx';
import DisputeResolution from './components/DisputeResolution.tsx';
import FinancialOversight from './components/FinancialOversight.tsx';
import AnalyticsAccess from './components/AnalyticsAccess.tsx';
import SecurityManagement from './components/SecurityManagement.tsx';
import ComplianceMonitoring from './components/ComplianceMonitoring.tsx';
import SystemMaintenance from './components/SystemMaintenance.tsx';
import Profile from './components/Profile.tsx';
import { 
    PRODUCTS, ORDERS, SUPPLIERS, CONTRACTS, 
    SHIPMENTS, VEHICLES, DRIVERS, LOGISTICS_DOCUMENTS, 
    QUOTES, INSURANCE_CLAIMS, CUSTOMS_FILINGS, COMMUNICATIONS,
    CLIENTS, COMMISSIONS, USERS, DISPUTES, CONTENT_QUEUE, IconSystemMaintenance,
    ESCROW_AGREEMENTS, NOTIFICATIONS, DYNAMIC_NOTIFICATIONS
} from './constants.tsx';
import { useTranslation } from 'react-i18next';
import BottomNav from './components/BottomNav.tsx';
import ToastContainer from './components/ToastContainer.tsx';


const initialSystemSettings: SystemSettings = {
    registrationsEnabled: true,
    emailVerificationRequired: true,
    strongPasswordsEnforced: false,
    papssEnabled: true,
    maintenanceMode: false,
    maintenanceMessage: 'The platform is currently undergoing scheduled maintenance. We apologize for any inconvenience and will be back online shortly.',
};

const AppContent: React.FC = () => {
    const { isAuthenticated, user, hasPermission } = useAuth();
    const { t, i18n } = useTranslation();
    const [activePage, setActivePage] = useState<Page>('Dashboard');

    useEffect(() => {
        document.documentElement.lang = i18n.language;
        document.documentElement.dir = i18n.dir(i18n.language);
    }, [i18n, i18n.language]);

    // Main Data
    const [products, setProducts] = useState<Product[]>(PRODUCTS);
    const [orders, setOrders] = useState<Order[]>(ORDERS);
    const [suppliers, setSuppliers] = useState<Supplier[]>(SUPPLIERS);
    const [contracts, setContracts] = useState<Contract[]>(CONTRACTS);
    const [escrowAgreements, setEscrowAgreements] = useState<EscrowAgreement[]>(ESCROW_AGREEMENTS);
    const [notifications, setNotifications] = useState<Notification[]>(NOTIFICATIONS);
    const [toasts, setToasts] = useState<Notification[]>([]);


    // Logistics Data
    const [shipments, setShipments] = useState<Shipment[]>(SHIPMENTS);
    const [vehicles, setVehicles] = useState<Vehicle[]>(VEHICLES);
    const [drivers, setDrivers] = useState<Driver[]>(DRIVERS);
    const [logisticsDocs, setLogisticsDocs] = useState<LogisticsDocument[]>(LOGISTICS_DOCUMENTS);
    const [quotes, setQuotes] = useState<Quote[]>(QUOTES);
    const [claims, setClaims] = useState<InsuranceClaim[]>(INSURANCE_CLAIMS);
    const [filings, setFilings] = useState<CustomsFiling[]>(CUSTOMS_FILINGS);
    const [communications, setCommunications] = useState<CommunicationMessage[]>(COMMUNICATIONS);

    // Agent Data
    const [clients, setClients] = useState<Client[]>(CLIENTS);
    const [commissions, setCommissions] = useState<Commission[]>(COMMISSIONS);
    const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);

    // Admin Data
    const [allUsers, setAllUsers] = useState<any[]>(Object.values(USERS));
    const [disputes, setDisputes] = useState<Dispute[]>(DISPUTES);
    const [contentQueue, setContentQueue] = useState<ContentItem[]>(CONTENT_QUEUE);
    const [systemSettings, setSystemSettings] = useState<SystemSettings>(initialSystemSettings);
    
    // Toast and Notification Handlers
    const removeToast = (id: string) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    };

    const markNotificationAsRead = (id: string) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    };


    // Dynamic notification simulation
    useEffect(() => {
        if (!user) return;
    
        const interval = setInterval(() => {
            const newNotificationTemplate = DYNAMIC_NOTIFICATIONS[Math.floor(Math.random() * DYNAMIC_NOTIFICATIONS.length)];
            
            const newNotification: Notification = {
                id: `notif-${Date.now()}`,
                type: newNotificationTemplate.type,
                title: t(newNotificationTemplate.title),
                description: t(newNotificationTemplate.description),
                timestamp: t('common.justNow'),
                isRead: false,
                linkTo: newNotificationTemplate.linkTo,
            };
            
            setNotifications(prev => [newNotification, ...prev]);
            setToasts(prev => [...prev, newNotification]);
            
        }, 20000); // Add a new notification every 20 seconds

        return () => clearInterval(interval);
    }, [t, user]);


    if (!isAuthenticated || !user) {
        return <LoginScreen />;
    }

    // Check for maintenance mode
    if (systemSettings.maintenanceMode && user.role !== 'Admin') {
        return (
            <div className="flex items-center justify-center h-screen bg-gray-100">
                <div className="text-center p-8">
                    <IconSystemMaintenance className="w-24 h-24 mx-auto text-gray-400" />
                    <h1 className="text-3xl font-bold mt-4 text-gray-800">{t('maintenance.title')}</h1>
                    <p className="text-gray-500 mt-2 max-w-md">{t('maintenance.description')}</p>
                </div>
            </div>
        );
    }

    // HANDLERS
    const handleUpdateSupplierStatus = (supplierId: string, status: Supplier['status']) => {
        setSuppliers(prev => prev.map(s => s.id === supplierId ? { ...s, status } : s));
    };

    const handleSaveVehicle = (vehicle: Vehicle) => {
        setVehicles(prev => {
            const index = prev.findIndex(v => v.id === vehicle.id);
            if (index > -1) {
                const newVehicles = [...prev];
                newVehicles[index] = vehicle;
                return newVehicles;
            }
            return [...prev, vehicle];
        });
    };
    
    const handleDeleteVehicle = (vehicleId: string) => {
        setVehicles(prev => prev.filter(v => v.id !== vehicleId));
    };
    
    const handleSaveDriver = (driver: Driver) => {
        setDrivers(prev => {
            const index = prev.findIndex(d => d.id === driver.id);
            if (index > -1) {
                const newDrivers = [...prev];
                newDrivers[index] = driver;
                return newDrivers;
            }
            return [...prev, driver];
        });
    };
    
    const handleDeleteDriver = (driverId: string) => {
        setDrivers(prev => prev.filter(d => d.id !== driverId));
    };

    const handleSaveClient = (client: Client) => {
        setClients(prev => {
            const index = prev.findIndex(c => c.id === client.id);
            if (index > -1) {
                const newClients = [...prev];
                newClients[index] = client;
                return newClients;
            }
            return [...prev, client];
        })
    }

    const handleCreateTicket = (ticketData: Omit<SupportTicket, 'id' | 'dateCreated' | 'conversation'>) => {
        const newTicket: SupportTicket = {
            ...ticketData,
            id: `TKT-${Date.now().toString().slice(-5)}`,
            dateCreated: new Date().toISOString().split('T')[0],
            conversation: [],
        };
        setSupportTickets(prev => [...prev, newTicket]);
    };

    const handleUpdateUser = (userId: string, newRole: UserRole) => {
        setAllUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
    };

    const handleDeleteUser = (userId: string) => {
        if (window.confirm(t('common.deleteConfirm'))) {
            setAllUsers(prev => prev.filter(u => u.id !== userId));
        }
    };

    const handleUpdateSystemSettings = (key: keyof SystemSettings, value: boolean) => {
        setSystemSettings(prev => ({ ...prev, [key]: value }));
    };

    const handleUpdateDisputeStatus = (disputeId: string, status: Dispute['status']) => {
        setDisputes(prev => prev.map(d => d.id === disputeId ? { ...d, status } : d));
    };

    const handleModerateContent = (itemId: string) => {
        setContentQueue(prev => prev.filter(item => item.id !== itemId));
    };

    const handleCreateEscrow = (order: Order) => {
        const newEscrow: EscrowAgreement = {
            id: `ESC-${Date.now().toString().slice(-4)}`,
            orderId: order.id,
            buyerId: order.buyerId,
            exporterId: order.exporterId,
            amount: order.amount,
            status: 'Awaiting Funds',
            dateCreated: new Date().toISOString().split('T')[0],
        };
        setEscrowAgreements(prev => [...prev, newEscrow]);
        // Also update order status or similar logic if needed
    };

    const handleUpdateEscrowStatus = (escrowId: string, status: EscrowStatus) => {
        setEscrowAgreements(prev => prev.map(e => e.id === escrowId ? { ...e, status } : e));
    };

    const pagesWithStaticLayout: Page[] = ['Chat', 'Communication'];
    const mainContentClass = pagesWithStaticLayout.includes(activePage)
        ? "flex-1 overflow-hidden"
        : "flex-1 overflow-y-auto";

    const renderPage = () => {
        switch (activePage) {
            case 'Dashboard':
                return <Dashboard setActivePage={setActivePage} products={products} setProducts={setProducts} />;
            case 'Chat':
                return <Chat />;
            case 'Document Wizard':
                return <DocumentWizard />;
            case 'Request Finance':
                return <TradeFinance />;
            case 'Marketplace':
                return <Marketplace products={products} />;
            case 'Training':
            case 'Training Access':
                return <Training />;
            case 'Wallet':
                return <Wallet 
                           escrowAgreements={escrowAgreements}
                           orders={orders}
                           onCreateEscrow={handleCreateEscrow}
                           onUpdateEscrowStatus={handleUpdateEscrowStatus}
                           setToasts={setToasts}
                       />;
            case 'Product Management':
                return <ProductManagement products={products} setProducts={setProducts} setToasts={setToasts} />;
            case 'Order Management':
                return <OrderManagement orders={orders} setOrders={setOrders} setToasts={setToasts} />;
            // Buyer pages
            case 'AI Product Recommendation':
                return <AIProductRecommendation products={products} setActivePage={setActivePage} />;
            case 'Supplier Management':
                return <SupplierManagement suppliers={suppliers} onUpdateStatus={handleUpdateSupplierStatus} setActivePage={setActivePage} />;
            case 'Order Placement':
                return <OrderPlacement products={products} orders={orders} setOrders={setOrders} />;
            case 'Quality Control':
                return <QualityControl orders={orders} setActivePage={setActivePage} />;
            case 'Request Inspection':
                return <RequestInspection orders={orders} setOrders={setOrders} />;
            case 'Contract Management':
                return <ContractManagement contracts={contracts} />;
            // Logistics pages
            case 'Shipment Management':
                return <ShipmentManagement shipments={shipments} setShipments={setShipments} orders={orders} />;
            case 'Route Planning':
                return <RoutePlanning shipments={shipments} setShipments={setShipments} vehicles={vehicles} drivers={drivers} />;
            case 'Fleet Management':
                return <FleetManagement vehicles={vehicles} onSaveVehicle={handleSaveVehicle} onDeleteVehicle={handleDeleteVehicle} drivers={drivers} onSaveDriver={handleSaveDriver} onDeleteDriver={handleDeleteDriver} />;
            case 'Logistics Documentation':
                return <LogisticsDocumentation documents={logisticsDocs} setDocuments={setLogisticsDocs} shipments={shipments} />;
            case 'Communication':
                return <Communication shipments={shipments} messages={communications} setMessages={setCommunications} />;
            case 'Pricing & Quotes':
                return <PricingAndQuotes quotes={quotes} setQuotes={setQuotes} />;
            case 'Insurance Management':
                return <InsuranceManagement claims={claims} setClaims={setClaims} shipments={shipments} />;
            case 'Customs Clearance':
                return <CustomsClearance filings={filings} setFilings={setFilings} shipments={shipments} />;
            // Agent pages
            case 'Client Management':
                return <ClientManagement clients={clients.filter(c => c.agentId === user.id)} onSaveClient={handleSaveClient} agentId={user.id} />;
            case 'Commission Tracking':
                return <CommissionTracking commissions={commissions.filter(c => c.agentId === user.id)} />;
            case 'User Onboarding':
                return <UserOnboarding />;
            case 'Local Support':
                return <LocalSupport agentId={user.id} tickets={supportTickets.filter(t => t.agentId === user.id)} onCreateTicket={handleCreateTicket} clients={clients.filter(c => c.agentId === user.id)} />;
            case 'Market Development':
                return <MarketDevelopment />;
            case 'Basic Analytics':
                return <BasicAnalytics />;
            // Admin Pages
            case 'User Management':
                return <UserManagement users={allUsers} onUpdateUser={handleUpdateUser} onDeleteUser={handleDeleteUser} />;
            case 'Role Management':
                return <RoleManagement />;
            case 'System Configuration':
                return <SystemConfiguration settings={systemSettings} onUpdateSettings={handleUpdateSystemSettings} />;
            case 'Content Moderation':
                return <ContentModeration queue={contentQueue} onAction={handleModerateContent} />;
            case 'Dispute Resolution':
                return <DisputeResolution disputes={disputes} onUpdateStatus={handleUpdateDisputeStatus} orders={orders} />;
            case 'Financial Oversight':
                return <FinancialOversight />;
            case 'Analytics Access':
                return <AnalyticsAccess />;
            case 'Security Management':
                return <SecurityManagement />;
            case 'Compliance Monitoring':
                return <ComplianceMonitoring />;
            case 'System Maintenance':
                return <SystemMaintenance settings={systemSettings} onUpdateSettings={handleUpdateSystemSettings} />;
            case 'Profile':
                return <Profile orders={orders} products={products} />;
            default:
                return <Dashboard setActivePage={setActivePage} products={products} setProducts={setProducts} />;
        }
    };

    return (
        <div className="flex h-screen bg-gray-50 font-sans text-gray-800">
            <Sidebar activePage={activePage} setActivePage={setActivePage} />
            <div className="flex-1 flex flex-col overflow-hidden">
                <Header 
                    notifications={notifications} 
                    setNotifications={setNotifications} 
                    setActivePage={setActivePage}
                    products={products}
                    orders={orders}
                    shipments={shipments}
                    users={allUsers}
                />
                <main className={`${mainContentClass} pb-20 md:pb-0`} key={`${user.role}-${activePage}`}>
                    {renderPage()}
                </main>
            </div>
            <BottomNav activePage={activePage} setActivePage={setActivePage} />
            <AIAssistant />
            <ToastContainer 
              toasts={toasts}
              removeToast={removeToast}
              setActivePage={setActivePage}
              markNotificationAsRead={markNotificationAsRead}
            />
        </div>
    );
}

const App: React.FC = () => {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
};

export default App;
