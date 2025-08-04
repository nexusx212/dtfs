

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DashboardConfig, Page, Product } from '../../types.ts';
import { useAuth } from '../../hooks/useAuth.ts';
import { VisibleProducts } from './VisibleProducts.tsx';
import { ProductModal } from '../ProductModal.tsx';

interface RoleDashboardProps {
  config: DashboardConfig;
  setActivePage: (page: Page) => void;
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
}

const WidgetCard: React.FC<{ title: string; icon: React.ReactNode; description: string }> = ({ title, icon, description }) => (
    <div className="bg-white p-6 rounded-2xl border border-gray-200/80 flex items-start shadow-sm hover:shadow-lg hover:border-primary-200 transition-all duration-300">
        <div className="bg-primary-100 text-primary-600 rounded-lg p-3">
            {icon}
        </div>
        <div className="ml-4">
            <p className="text-lg font-bold text-gray-800">{title}</p>
            <p className="text-sm text-gray-500 mt-1">{description}</p>
        </div>
    </div>
);

const QuickActionCard: React.FC<{ title: string; icon: React.ReactNode; onClick: () => void; }> = ({ title, icon, onClick }) => (
    <div onClick={onClick} className="bg-white p-5 rounded-2xl border border-gray-200/80 flex flex-col items-center justify-center text-center hover:border-primary-400 hover:shadow-xl hover:-translate-y-1.5 cursor-pointer transition-all duration-300 group">
        <div className="bg-gray-100 text-gray-600 rounded-full p-4 group-hover:bg-primary-100 group-hover:text-primary-600 transition-colors duration-300">
            {icon}
        </div>
        <h3 className="text-md font-bold text-gray-700 mt-4 group-hover:text-primary-600 transition-colors">{title}</h3>
    </div>
);


const RoleDashboard: React.FC<RoleDashboardProps> = ({ config, setActivePage, products, setProducts }) => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [isProductModalOpen, setProductModalOpen] = useState(false);
  
  const handleQuickActionClick = (page: Page) => {
    setActivePage(page);
  };

  if (!user) return null;
  
  const handleAddNewProduct = () => {
    setProductModalOpen(true);
  };

  const handleSaveProduct = (productToSave: Product) => {
    setProducts(prev => [...prev, productToSave]);
    setProductModalOpen(false);
  };

  const visibleProducts = products.filter(p => p.exporterId === user.id && p.status === 'Active');

  return (
    <div className="space-y-8 mt-8">
      {isProductModalOpen && user.role === 'Exporter' && (
          <ProductModal 
            product={null}
            onClose={() => setProductModalOpen(false)}
            onSave={handleSaveProduct}
            exporterId={user.id}
          />
      )}
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">{t(`dashboard.${user.role.toLowerCase()}.title` as any) || t('dashboard.title')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {config.widgets.map((widget, index) => (
            <WidgetCard 
                key={index} 
                title={t(widget.title)} 
                icon={<widget.icon className="w-7 h-7"/>} 
                description={t(widget.description, widget.values)} 
            />
          ))}
        </div>
      </div>
       <div>
        <h2 className="text-xl font-bold text-gray-800 mb-4">{t('dashboard.quickActions')}</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {config.quickActions.map((action, index) => (
                <QuickActionCard 
                    key={index} 
                    title={t(action.title)} 
                    icon={<action.icon className="w-8 h-8"/>} 
                    onClick={() => handleQuickActionClick(action.page)} 
                />
            ))}
        </div>
      </div>
       {user.role === 'Exporter' && (
          <VisibleProducts 
              products={visibleProducts}
              setActivePage={setActivePage}
              setProducts={setProducts}
              onAddNewProduct={handleAddNewProduct}
          />
      )}
    </div>
  );
};

export default RoleDashboard;