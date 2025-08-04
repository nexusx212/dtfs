
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../hooks/useAuth.ts';
import { USERS, IconLogo } from '../constants.tsx';

const LoginScreen: React.FC = () => {
  const { login } = useAuth();
  const { t } = useTranslation();

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 from-primary-50 to-secondary-50 bg-gradient-to-br p-4">
      <div className="w-full max-w-md p-6 sm:p-8 space-y-8 bg-white/80 backdrop-blur-lg rounded-2xl shadow-2xl border border-gray-200/50 animate-fade-in-up">
        <div className="flex flex-col items-center">
          <IconLogo className="w-16 h-16" />
          <h2 className="mt-6 text-3xl font-extrabold text-center text-gray-900">
            {t('login.welcome')}
          </h2>
          <p className="mt-2 text-sm text-center text-gray-600">
            {t('login.selectRole')}
          </p>
        </div>
        <div className="space-y-4">
          {Object.keys(USERS).map((id) => {
            const user = USERS[id];
            return (
              <button
                key={id}
                onClick={() => login(id)}
                className="w-full flex items-center p-4 text-left transition duration-300 ease-in-out border-2 border-gray-200 rounded-xl group hover:border-primary-500 hover:bg-primary-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 hover:shadow-lg hover:scale-105"
              >
                <div className="flex-shrink-0">
                  <img className="w-12 h-12 rounded-full" src={user.avatar} alt={user.name} />
                </div>
                <div className="ml-4">
                  <p className="text-lg font-bold text-gray-900 group-hover:text-primary-600">
                    {user.name}
                  </p>
                  <p className="text-sm font-medium text-gray-500">
                    {t('login.loginAs')} <span className="font-bold">{t(`nav.${user.role}` as any) || user.role}</span>
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
