import React, { createContext, useState, useCallback, useMemo } from 'react';
import { User, UserRole, Permission, RolePermissions } from '../types.ts';
import { USERS, PERMISSION_MATRIX } from '../constants.tsx';

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: (userId: string) => void;
  logout: () => void;
  hasPermission: (permission: Permission) => boolean;
  rolePermissions: RolePermissions;
  togglePermission: (role: UserRole, permission: Permission) => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [rolePermissions, setRolePermissions] = useState<RolePermissions>(PERMISSION_MATRIX);

  const login = useCallback((userId: string) => {
    const userToLogin = USERS[userId];
    if (userToLogin) {
      const permissions = new Set(rolePermissions[userToLogin.role]);
      setUser({ ...userToLogin, permissions });
    }
  }, [rolePermissions]);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const hasPermission = useCallback((permission: Permission): boolean => {
    if (!user) return false;
    // The user's permissions are set on login, so we can just check that.
    return user.permissions.has(permission);
  }, [user]);

  const togglePermission = useCallback((role: UserRole, permission: Permission) => {
      setRolePermissions(prev => {
          const currentPermissions = new Set(prev[role] || []);
          if (currentPermissions.has(permission)) {
              currentPermissions.delete(permission);
          } else {
              currentPermissions.add(permission);
          }
          return { ...prev, [role]: Array.from(currentPermissions) };
      });
  }, []);

  // Effect to update current user's permissions if they are logged in while their role changes
  React.useEffect(() => {
    if (user) {
      const newPermissionsForRole = new Set(rolePermissions[user.role]);
      if (newPermissionsForRole.size !== user.permissions.size || ![...newPermissionsForRole].every(p => user.permissions.has(p))) {
        setUser(currentUser => currentUser ? { ...currentUser, permissions: newPermissionsForRole } : null);
      }
    }
  }, [rolePermissions, user]);

  const value = useMemo(() => ({
    isAuthenticated: !!user,
    user,
    login,
    logout,
    hasPermission,
    rolePermissions,
    togglePermission
  }), [user, login, logout, hasPermission, rolePermissions, togglePermission]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};