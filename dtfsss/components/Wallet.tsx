
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IconChevronDown, IconX, IconTrendingUp, IconShieldCheck, IconAlertTriangle, IconBuildingBank, IconCheckCircle } from '../constants.tsx';
import { WalletTab, EscrowAgreement, Order, EscrowStatus, Notification } from '../types.ts';
import { useAuth } from '../hooks/useAuth.ts';
import { USERS } from '../constants.tsx';

interface WalletProps {
    escrowAgreements: EscrowAgreement[];
    orders: Order[];
    onCreateEscrow: (order: Order) => void;
    onUpdateEscrowStatus: (escrowId: string, status: EscrowStatus) => void;
    setToasts: React.Dispatch<React.SetStateAction<Notification[]>>;
}

const initialWallets = [
    { name: 'wallet.wallets.metamask', img: 'https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Fox.svg', connected: false, address: '' },
    { name: 'wallet.wallets.coinbase', img: 'https://avatars.githubusercontent.com/u/18060234?s=280&v=4', connected: false, address: '' },
    { name: 'wallet.wallets.walletconnect', img: 'https://walletconnect.com/meta/walletconnect-logo.png', connected: false, address: '' },
];

const ConnectWalletModal: React.FC<{
    onClose: () => void;
    onConnect: (walletName: string) => void;
}> = ({ onClose, onConnect }) => {
    const { t } = useTranslation();
    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in p-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-sm animate-fade-in-up">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">{t('wallet.connectWallet')}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800"><IconX className="w-6 h-6" /></button>
                </div>
                <div className="space-y-3">
                    {initialWallets.map(wallet => (
                        <button key={wallet.name} onClick={() => onConnect(wallet.name)} className="w-full flex items-center p-3 text-left rounded-lg hover:bg-gray-100 border">
                            <img src={wallet.img} alt={t(wallet.name)} className="w-8 h-8 mr-3"/>
                            <span className="font-semibold">{t(wallet.name)}</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

const DepositFundsModal: React.FC<{
    onClose: () => void;
}> = ({ onClose }) => {
    const { t } = useTranslation();
    return (
         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in p-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-lg animate-fade-in-up">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">{t('wallet.depositFunds')}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800"><IconX className="w-6 h-6" /></button>
                </div>
                <p>{t('wallet.depositDescription')}</p>
                 <div className="flex justify-end gap-4 pt-4">
                    <button type="button" onClick={onClose} className="px-6 py-2 rounded-lg border hover:bg-gray-50">{t('common.close')}</button>
                </div>
            </div>
        </div>
    );
};

const SendPaymentModal: React.FC<{
    onClose: () => void;
}> = ({ onClose }) => {
    const { t } = useTranslation();
     return (
         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in p-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-lg animate-fade-in-up">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">{t('wallet.sendPayment')}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800"><IconX className="w-6 h-6" /></button>
                </div>
                <form className="space-y-4">
                    <div>
                        <label className="font-medium text-gray-700">{t('wallet.recipientAddress')}</label>
                        <input type="text" className="w-full mt-1 p-2 border rounded-lg" required />
                    </div>
                     <div>
                        <label className="font-medium text-gray-700">{t('wallet.amount')}</label>
                        <input type="number" className="w-full mt-1 p-2 border rounded-lg" required />
                    </div>
                     <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="px-6 py-2 rounded-lg border hover:bg-gray-50">{t('common.cancel')}</button>
                        <button type="submit" className="px-6 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700">{t('wallet.send')}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const StatCard: React.FC<{ title: string; value: string; subtext: React.ReactNode; color: string }> = ({ title, value, subtext, color }) => (
    <div className={`p-6 rounded-2xl shadow-sm bg-gradient-to-br ${color}`}>
        <h3 className="text-gray-700 font-medium">{title}</h3>
        <p className="text-4xl font-bold text-gray-800 mt-2">{value}</p>
        <p className="text-gray-600 mt-1">{subtext}</p>
    </div>
);

const WalletButton: React.FC<{ children: React.ReactNode; className: string, onClick?: () => void }> = ({ children, className, onClick }) => (
    <button onClick={onClick} className={`flex-1 flex items-center justify-center gap-2 font-semibold px-4 py-3 rounded-xl shadow-sm transition ${className}`}>
        {children}
    </button>
);

const TabButton: React.FC<{ label: string; active: boolean; onClick: () => void, icon?: React.ReactNode }> = ({ label, active, onClick, icon }) => (
    <button onClick={onClick} className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors shrink-0 ${active ? 'bg-primary-100 text-primary-700' : 'text-gray-500 hover:bg-gray-100'}`}>
        {icon}
        {label}
    </button>
);

const CreateEscrowModal: React.FC<{
    orders: Order[];
    onClose: () => void;
    onSubmit: (order: Order) => void;
}> = ({ orders, onClose, onSubmit }) => {
    const { t } = useTranslation();
    const [selectedOrderId, setSelectedOrderId] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const selectedOrder = orders.find(o => o.id === selectedOrderId);
        if (selectedOrder) {
            onSubmit(selectedOrder);
        }
    };
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in p-4">
        <div className="bg-white rounded-2xl p-6 w-full max-w-lg animate-fade-in-up">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">{t('wallet.escrow.createModalTitle')}</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-800"><IconX className="w-6 h-6" /></button>
          </div>
          <p className="text-gray-500 mb-6">{t('wallet.escrow.createModalDescription')}</p>
          <form onSubmit={handleSubmit} className="space-y-4">
             <div>
                <label className="font-medium text-gray-700">{t('wallet.escrow.selectOrder')}</label>
                <select value={selectedOrderId} onChange={e => setSelectedOrderId(e.target.value)} className="w-full mt-1 p-2 border border-gray-300 rounded-lg bg-white" required>
                    <option value="" disabled>{t('common.selectOption')}</option>
                    {orders.filter(o => o.status === 'Pending').map(order => (
                        <option key={order.id} value={order.id}>{order.id} - ${order.amount.toLocaleString()}</option>
                    ))}
                </select>
             </div>
             <div className="flex justify-end gap-4 pt-4">
                <button type="button" onClick={onClose} className="px-6 py-2 rounded-lg border hover:bg-gray-50">{t('common.cancel')}</button>
                <button type="submit" className="px-6 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700">{t('wallet.escrow.createButton')}</button>
             </div>
          </form>
        </div>
      </div>
    )
}

const ReleaseFundsModal: React.FC<{
    escrow: EscrowAgreement;
    onClose: () => void;
    onConfirm: () => void;
}> = ({ escrow, onClose, onConfirm }) => {
    const { t } = useTranslation();
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in p-4">
        <div className="bg-white rounded-2xl p-6 w-full max-w-lg animate-fade-in-up">
            <h2 className="text-2xl font-bold text-gray-800">{t('wallet.escrow.releaseModalTitle')}</h2>
            <p className="text-gray-500 my-4">{t('wallet.escrow.releaseModalConfirmation', { amount: escrow.amount.toLocaleString(), exporter: USERS[escrow.exporterId]?.name })}</p>
             <div className="flex justify-end gap-4 pt-4">
                <button type="button" onClick={onClose} className="px-6 py-2 rounded-lg border hover:bg-gray-50">{t('common.cancel')}</button>
                <button type="button" onClick={onConfirm} className="px-6 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700">{t('wallet.escrow.releaseButton')}</button>
             </div>
        </div>
      </div>
    )
}

const RaiseDisputeModal: React.FC<{
    escrow: EscrowAgreement;
    onClose: () => void;
    onConfirm: () => void;
}> = ({ escrow, onClose, onConfirm }) => {
    const { t } = useTranslation();
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in p-4">
        <div className="bg-white rounded-2xl p-6 w-full max-w-lg animate-fade-in-up">
            <h2 className="text-2xl font-bold text-gray-800">{t('wallet.escrow.disputeModalTitle')}</h2>
            <p className="text-gray-500 my-2">{t('wallet.escrow.disputeModalDescription', { orderId: escrow.orderId })}</p>
            <textarea className="w-full p-2 border rounded-lg" rows={4} placeholder={t('wallet.escrow.disputeReasonPlaceholder')}></textarea>
             <div className="flex justify-end gap-4 pt-4">
                <button type="button" onClick={onClose} className="px-6 py-2 rounded-lg border hover:bg-gray-50">{t('common.cancel')}</button>
                <button type="button" onClick={onConfirm} className="px-6 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700">{t('wallet.escrow.disputeButton')}</button>
             </div>
        </div>
      </div>
    )
}

const EscrowView: React.FC<Pick<WalletProps, 'escrowAgreements' | 'orders' | 'onCreateEscrow' | 'onUpdateEscrowStatus'>> = ({ escrowAgreements, orders, onCreateEscrow, onUpdateEscrowStatus }) => {
    const { t } = useTranslation();
    const { user } = useAuth();
    const [isCreateModalOpen, setCreateModalOpen] = useState(false);
    const [releasingEscrow, setReleasingEscrow] = useState<EscrowAgreement|null>(null);
    const [disputingEscrow, setDisputingEscrow] = useState<EscrowAgreement|null>(null);

    if (!user) return null;

    const userEscrows = escrowAgreements.filter(e => e.buyerId === user.id || e.exporterId === user.id);
    const userOrders = orders.filter(o => o.buyerId === user.id);
    
    const getStatusColor = (status: EscrowStatus) => {
        switch(status) {
            case 'Awaiting Funds': return 'bg-yellow-100 text-yellow-700';
            case 'Funded': return 'bg-blue-100 text-blue-700';
            case 'Released': return 'bg-green-100 text-green-700';
            case 'Disputed': return 'bg-red-100 text-red-700';
            case 'Cancelled': return 'bg-gray-100 text-gray-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    }

    return (
        <div className="p-4 sm:p-6 bg-white rounded-lg shadow-sm">
             {isCreateModalOpen && <CreateEscrowModal orders={userOrders} onClose={() => setCreateModalOpen(false)} onSubmit={onCreateEscrow} />}
             {releasingEscrow && <ReleaseFundsModal escrow={releasingEscrow} onClose={() => setReleasingEscrow(null)} onConfirm={() => { onUpdateEscrowStatus(releasingEscrow.id, 'Released'); setReleasingEscrow(null); }}/>}
             {disputingEscrow && <RaiseDisputeModal escrow={disputingEscrow} onClose={() => setDisputingEscrow(null)} onConfirm={() => { onUpdateEscrowStatus(disputingEscrow.id, 'Disputed'); setDisputingEscrow(null); }}/>}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
                 <h3 className="text-lg font-bold text-gray-800">{t('wallet.escrow.title')}</h3>
                 {user.role === 'Buyer' && <button onClick={() => setCreateModalOpen(true)} className="px-4 py-2 text-sm font-semibold rounded-lg bg-primary-600 text-white hover:bg-primary-700">{t('wallet.escrow.createButton')}</button>}
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[700px]">
                    <thead className="text-xs text-gray-500 uppercase bg-gray-50">
                        <tr>
                            <th className="p-3">{t('wallet.escrow.orderId')}</th>
                            <th className="p-3">{t('wallet.escrow.parties')}</th>
                            <th className="p-3">{t('common.amount')}</th>
                            <th className="p-3">{t('common.date')}</th>
                            <th className="p-3">{t('common.status')}</th>
                            <th className="p-3 text-right">{t('common.actions')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {userEscrows.map(escrow => (
                            <tr key={escrow.id} className="border-b">
                                <td className="p-3 font-medium text-gray-800">{escrow.orderId}</td>
                                <td className="p-3 text-sm">{`${USERS[escrow.buyerId]?.name || 'Buyer'} / ${USERS[escrow.exporterId]?.name || 'Exporter'}`}</td>
                                <td className="p-3 font-medium text-gray-800">${escrow.amount.toLocaleString()}</td>
                                <td className="p-3 text-sm text-gray-600">{escrow.dateCreated}</td>
                                <td className="p-3">
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(escrow.status)}`}>
                                        {t(`wallet.escrow.statuses.${escrow.status.replace(/\s/g, '')}` as any)}
                                    </span>
                                </td>
                                <td className="p-3 text-right">
                                    <div className="flex justify-end gap-2">
                                        {user.id === escrow.buyerId && escrow.status === 'Funded' && (
                                            <button onClick={() => setReleasingEscrow(escrow)} className="text-xs font-semibold bg-green-100 text-green-700 px-3 py-1.5 rounded-md hover:bg-green-200">{t('wallet.escrow.releaseButton')}</button>
                                        )}
                                        {escrow.status === 'Funded' && (
                                            <button onClick={() => setDisputingEscrow(escrow)} className="text-xs font-semibold bg-red-100 text-red-700 px-3 py-1.5 rounded-md hover:bg-red-200">{t('wallet.escrow.disputeButton')}</button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 {userEscrows.length === 0 && (
                    <div className="text-center py-10 text-gray-500">
                        <p>{t('wallet.escrow.noAgreements')}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const PAPSSView: React.FC<{
    account: { id: string; accountNumber: string } | null;
    onLink: (id: string, accountNumber: string) => void;
    onUnlink: () => void;
    onSendPayment: (recipientId: string, amount: number) => void;
}> = ({ account, onLink, onUnlink, onSendPayment }) => {
    const { t } = useTranslation();
    const [id, setId] = useState('');
    const [accountNumber, setAccountNumber] = useState('');

    const [recipient, setRecipient] = useState('');
    const [amount, setAmount] = useState<number|string>('');

    const handleLinkSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onLink(id, accountNumber);
    };

    const handlePaymentSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSendPayment(recipient, Number(amount));
        setRecipient('');
        setAmount('');
    };

    if (account) {
        return (
            <div className="p-4 sm:p-6 bg-white rounded-lg shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                    <h3 className="text-lg font-bold text-gray-800">{t('wallet.papss.linkedAccount')}</h3>
                    <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg space-y-2">
                        <p className="text-sm text-green-700">{t('wallet.papss.participantId')}: <span className="font-semibold text-green-800">{account.id}</span></p>
                        <p className="text-sm text-green-700">{t('wallet.papss.accountNumber')}: <span className="font-semibold text-green-800">{account.accountNumber}</span></p>
                        <div className="flex items-center gap-2">
                             <IconCheckCircle className="w-5 h-5 text-green-600"/>
                             <span className="font-semibold text-green-600">{t('wallet.papss.linked')}</span>
                        </div>
                    </div>
                    <button onClick={onUnlink} className="mt-4 text-sm text-red-600 font-semibold hover:underline">{t('wallet.papss.unlinkButton')}</button>
                </div>
                <div>
                    <h3 className="text-lg font-bold text-gray-800">{t('wallet.papss.makePayment')}</h3>
                     <form onSubmit={handlePaymentSubmit} className="space-y-4 mt-4">
                        <div>
                            <label className="font-medium text-gray-700 text-sm">{t('wallet.papss.recipientId')}</label>
                            <input type="text" value={recipient} onChange={e => setRecipient(e.target.value)} className="w-full mt-1 p-2 border border-gray-300 rounded-lg" required />
                        </div>
                         <div>
                            <label className="font-medium text-gray-700 text-sm">{t('wallet.amount')}</label>
                            <input type="number" value={amount} onChange={e => setAmount(Number(e.target.value))} className="w-full mt-1 p-2 border border-gray-300 rounded-lg" required />
                        </div>
                        <button type="submit" className="w-full px-6 py-2.5 rounded-lg bg-primary-600 text-white hover:bg-primary-700">{t('wallet.papss.sendButton')}</button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 sm:p-6 bg-white rounded-lg shadow-sm items-center">
            <div className="flex items-center gap-4">
                <IconBuildingBank className="w-12 h-12 text-primary-500" />
                <div>
                    <h3 className="text-lg font-bold text-gray-800">{t('wallet.papss.linkAccount')}</h3>
                    <p className="text-gray-500 text-sm">{t('wallet.papss.papssDescription')}</p>
                </div>
            </div>
            <form onSubmit={handleLinkSubmit} className="space-y-4 mt-6">
                 <div>
                    <label className="font-medium text-gray-700 text-sm">{t('wallet.papss.participantId')}</label>
                    <input type="text" value={id} onChange={e => setId(e.target.value)} className="w-full mt-1 p-2 border border-gray-300 rounded-lg" required />
                </div>
                 <div>
                    <label className="font-medium text-gray-700 text-sm">{t('wallet.papss.accountNumber')}</label>
                    <input type="text" value={accountNumber} onChange={e => setAccountNumber(e.target.value)} className="w-full mt-1 p-2 border border-gray-300 rounded-lg" required />
                </div>
                 <div className="text-right">
                    <button type="submit" className="px-6 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700">{t('wallet.papss.linkButton')}</button>
                </div>
            </form>
        </div>
    );
};


// Main Wallet Component
const Wallet: React.FC<WalletProps> = (props) => {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState<WalletTab>('Overview');
    const [isConnectModalOpen, setConnectModalOpen] = useState(false);
    const [isDepositModalOpen, setDepositModalOpen] = useState(false);
    const [isSendModalOpen, setSendModalOpen] = useState(false);
    const [connectedWallets, setConnectedWallets] = useState(initialWallets);
    const [papssAccount, setPapssAccount] = useState<{ id: string; accountNumber: string; } | null>(null);


    const handleLinkPapss = (id: string, accountNumber: string) => {
        setPapssAccount({ id, accountNumber });
        props.setToasts(prev => [...prev, {
            id: `toast-${Date.now()}`,
            type: 'system',
            title: t('wallet.papss.linkSuccessTitle'),
            description: t('wallet.papss.linkSuccessDescription', { id }),
            isRead: false,
            timestamp: t('common.justNow'),
        }]);
    };

    const handleUnlinkPapss = () => {
        setPapssAccount(null);
    };

    const handleSendPapssPayment = (recipientId: string, amount: number) => {
         props.setToasts(prev => [...prev, {
            id: `toast-${Date.now()}`,
            type: 'payment',
            title: t('wallet.papss.paymentSuccessTitle'),
            description: t('wallet.papss.paymentSuccessDescription', { amount: amount.toLocaleString(), recipientId }),
            isRead: false,
            timestamp: t('common.justNow'),
        }]);
    };

    const handleConnectWallet = (walletName: string) => {
        setConnectedWallets(wallets => wallets.map(w => 
            w.name === walletName 
            ? { ...w, connected: true, address: '0x' + [...Array(10)].map(() => Math.floor(Math.random() * 16).toString(16)).join('') + '...' + [...Array(4)].map(() => Math.floor(Math.random() * 16).toString(16)).join('') } 
            : w
        ));
        setConnectModalOpen(false);
        setActiveTab('Wallets');
    };

    const handleDisconnectWallet = (walletName: string) => {
        setConnectedWallets(wallets => wallets.map(w =>
            w.name === walletName ? { ...w, connected: false, address: '' } : w
        ));
    };

    const TABS: WalletTab[] = ['Overview', 'Transactions', 'Exchange', 'Escrow', 'Wallets', 'PAPSS', 'Settings'];
    const TABS_TRANSLATION_KEYS: Record<WalletTab, string> = {
        Overview: 'wallet.overview',
        Transactions: 'wallet.transactions',
        Exchange: 'wallet.exchange',
        Wallets: 'wallet.wallets',
        PAPSS: 'wallet.papss.title',
        Escrow: 'wallet.escrow.title',
        Settings: 'wallet.settings',
    }

    const renderContent = () => {
        switch(activeTab) {
            case 'Overview':
                const assets = [
                    { nameKey: 'wallet.assets.tether', ticker: 'USDT', balance: '$25,120.50', amount: '25,120.50 USDT', color: 'bg-green-500' },
                    { nameKey: 'wallet.assets.usdCoin', ticker: 'USDC', balance: '$15,527.00', amount: '15,527.00 USDC', color: 'bg-primary-500' },
                    { nameKey: 'wallet.assets.gtc', ticker: 'GTC', balance: '$8,750.25', amount: '8,750.25 GTC', color: 'bg-secondary-500' },
                ];
                 const activities = [
                    { typeKey: 'wallet.activities.types.deposit', sourceKey: 'wallet.activities.sources.bank', amount: '+$2,500.00', date: t('common.todayAt', { time: '02:30 PM' }) },
                    { typeKey: 'wallet.activities.types.sent', source: 'to 0x4f...a3e1', amount: '-$1,200.00', date: t('common.yesterdayAt', { time: '10:15 AM' }) },
                    { typeKey: 'wallet.activities.types.exchange', sourceKey: 'wallet.activities.sources.gtcToUsdt', amount: '+$500.00', date: 'June 18, 2024' },
                ];
                return <div className="p-4 sm:p-6 bg-white rounded-lg shadow-sm grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2">
                        <h3 className="text-lg font-bold text-gray-800">{t('wallet.assetBreakdown')}</h3>
                        <div className="mt-4 space-y-3">
                            {assets.map(asset => (
                                <div key={asset.ticker} className="flex items-center p-3 bg-gray-50 rounded-lg">
                                    <div className={`w-10 h-10 rounded-full ${asset.color} text-white font-bold flex items-center justify-center mr-4`}>{asset.ticker[0]}</div>
                                    <div className="flex-1">
                                        <p className="font-semibold text-gray-800">{t(asset.nameKey)}</p>
                                        <p className="text-sm text-gray-500">{asset.ticker}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-semibold text-gray-800">{asset.balance}</p>
                                        <p className="text-sm text-gray-500">{asset.amount}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div>
                         <h3 className="text-lg font-bold text-gray-800">{t('wallet.recentActivity')}</h3>
                         <div className="mt-4 space-y-4">
                            {activities.map(act => (
                                <div key={act.date} className="flex items-start">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${act.amount.startsWith('+') ? 'bg-green-100' : 'bg-red-100'}`}>
                                        <IconTrendingUp className={`w-5 h-5 ${act.amount.startsWith('+') ? 'text-green-600' : 'text-red-600 transform rotate-90'}`} />
                                    </div>
                                    <div className="flex-1">
                                         <p className="font-medium text-gray-700">{t(act.typeKey)} <span className="text-gray-500 font-normal">{act.sourceKey ? t(act.sourceKey) : act.source}</span></p>
                                         <p className="text-sm text-gray-400">{act.date}</p>
                                    </div>
                                    <p className={`font-semibold ${act.amount.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>{act.amount}</p>
                                </div>
                            ))}
                         </div>
                    </div>
                </div>;
            case 'Wallets':
                return <div className="p-4 sm:p-6 bg-white rounded-lg shadow-sm">
                     <h3 className="text-lg font-bold">{t('wallet.manageWallets')}</h3>
                    <p className="text-gray-500">{t('wallet.manageWalletsDescription')}</p>
                    <div className="mt-6 space-y-4">
                    {connectedWallets.map(wallet => (
                        <div key={wallet.name} className="flex flex-col sm:flex-row items-start sm:items-center p-4 border rounded-lg gap-4">
                             <img src={wallet.img} alt={t(wallet.name)} className="w-10 h-10 mr-4 rounded-full"/>
                             <div className="flex-1">
                                 <p className="font-semibold text-gray-800">{t(wallet.name)}</p>
                                 <p className="text-sm text-gray-500 truncate">{wallet.connected ? wallet.address : t('wallet.notConnected')}</p>
                             </div>
                             {wallet.connected ?
                                <button onClick={() => handleDisconnectWallet(wallet.name)} className="font-semibold text-red-600 bg-red-100 px-4 py-2 rounded-lg text-sm hover:bg-red-200 transition-colors w-full sm:w-auto">{t('wallet.disconnect')}</button> :
                                <button onClick={() => setConnectModalOpen(true)} className="font-semibold text-primary-600 bg-primary-100 px-4 py-2 rounded-lg text-sm hover:bg-primary-200 transition-colors w-full sm:w-auto">{t('wallet.connect')}</button>
                             }
                        </div>
                    ))}
                    </div>
                </div>;
            case 'Exchange':
                return <div className="p-4 sm:p-6 bg-white rounded-lg shadow-sm">
                    <h3 className="text-lg font-bold">{t('wallet.cryptoExchange')}</h3>
                    <p className="text-gray-500">{t('wallet.cryptoExchangeDescription')}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6">
                        <div>
                            <label className="font-medium text-gray-700">{t('wallet.from')}</label>
                             <select className="w-full mt-1 p-2 border border-gray-300 rounded-lg">
                                <option>{t('wallet.selectCurrencyToSell')}</option>
                            </select>
                            <input type="text" placeholder={t('wallet.amountToSell')} className="w-full mt-2 p-2 border border-gray-300 rounded-lg" />
                            <p className="text-xs text-gray-500 mt-1">{t('wallet.available', { amount: '8,750.25', currency: 'GTC' })}</p>
                        </div>
                         <div>
                            <label className="font-medium text-gray-700">{t('wallet.to')}</label>
                             <select className="w-full mt-1 p-2 border border-gray-300 rounded-lg">
                                <option>{t('wallet.selectCurrencyToBuy')}</option>
                            </select>
                            <input type="text" placeholder={t('wallet.amountToReceive')} className="w-full mt-2 p-2 border border-gray-300 rounded-lg" />
                            <p className="text-xs text-gray-500 mt-1">{t('wallet.estimated', { amount: '8,750.25', currency: 'USDT' })}</p>
                        </div>
                    </div>
                </div>
            case 'Escrow':
                return <EscrowView {...props} />;
            case 'PAPSS':
                return <PAPSSView 
                    account={papssAccount} 
                    onLink={handleLinkPapss} 
                    onUnlink={handleUnlinkPapss}
                    onSendPayment={handleSendPapssPayment}
                />;
            default:
                return <div className="p-4 sm:p-6 bg-white rounded-lg shadow-sm min-h-[200px] flex items-center justify-center text-gray-400">Content for {t(TABS_TRANSLATION_KEYS[activeTab])} goes here.</div>
        }
    }


    return (
        <div className="p-4 sm:p-6 md:p-8 space-y-8">
            {isConnectModalOpen && <ConnectWalletModal onClose={() => setConnectModalOpen(false)} onConnect={handleConnectWallet} />}
            {isDepositModalOpen && <DepositFundsModal onClose={() => setDepositModalOpen(false)} />}
            {isSendModalOpen && <SendPaymentModal onClose={() => setSendModalOpen(false)} />}
            <div>
                <span className="text-sm font-semibold bg-green-100 text-green-700 px-3 py-1 rounded-full">{t('nav.Wallet')}</span>
                <h1 className="text-3xl font-bold text-gray-800 mt-4">{t('wallet.pageTitle')}</h1>
                <p className="text-gray-500 mt-1">{t('wallet.pageDescription')}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard title={t('wallet.totalBalance')} value="$49,397.75" subtext="+2.5% vs last month" color="from-primary-100 to-blue-100" />
                <StatCard title={t('wallet.inEscrow')} value="$16,000.00" subtext={t('wallet.activeTrades', { count: 1 })} color="from-secondary-100 to-purple-100" />
                <StatCard title={t('wallet.monthlyProfit')} value="$1,250.00" subtext={<span className="text-green-600 flex items-center gap-1"><IconTrendingUp className="w-4 h-4"/>+10.2%</span>} color="from-green-50 to-green-100" />
            </div>

            <div className="flex flex-col md:flex-row gap-4">
                <WalletButton onClick={() => setDepositModalOpen(true)} className="bg-primary-600 text-white hover:bg-primary-700">
                    {t('wallet.deposit')}
                </WalletButton>
                <WalletButton onClick={() => setSendModalOpen(true)} className="bg-white text-gray-700 hover:bg-gray-100 border border-gray-200">
                    {t('wallet.send')}
                </WalletButton>
                <WalletButton className="bg-white text-gray-700 hover:bg-gray-100 border border-gray-200">
                    {t('wallet.swap')}
                </WalletButton>
                 <WalletButton className="bg-white text-gray-700 hover:bg-gray-100 border border-gray-200">
                    {t('wallet.bridge')}
                </WalletButton>
            </div>
            
            <div className="w-full overflow-x-auto">
                <div className="flex items-center gap-2 border-b-2 border-gray-200">
                    {TABS.map(tab => (
                        <TabButton key={tab} label={t(TABS_TRANSLATION_KEYS[tab])} active={activeTab === tab} onClick={() => setActiveTab(tab)} />
                    ))}
                </div>
            </div>


            <div>
                {renderContent()}
            </div>
        </div>
    );
};
export default Wallet;
