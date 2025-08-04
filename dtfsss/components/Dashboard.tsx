
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../hooks/useAuth.ts';
import RoleDashboard from './dashboards/RoleDashboard.tsx';
import { DASHBOARD_CONFIGS } from '../constants.tsx';
import { Page, Product } from '../types.ts';

const Dashboard: React.FC<{
    setActivePage: (page: Page) => void;
    products: Product[];
    setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
}> = ({ setActivePage, products, setProducts }) => {
    const { user } = useAuth();
    const { t } = useTranslation();

    if (!user) {
        return null; // Or a loading spinner
    }

    const dashboardConfig = DASHBOARD_CONFIGS[user.role];

    return (
        <div className="p-4 sm:p-6 md:p-8">
            <h1 className="text-3xl font-bold text-gray-800">{t('dashboard.welcome', { name: user.name })}</h1>
            <p className="text-gray-500 mt-1">{t('dashboard.loggedInAs')} <span className="font-semibold text-gray-700">{t(`nav.${user.role}` as any)}</span></p>
            <RoleDashboard
              config={dashboardConfig}
              setActivePage={setActivePage}
              products={products}
              setProducts={setProducts}
            />
        </div>
    );
};

export default Dashboard;
