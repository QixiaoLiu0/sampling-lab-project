import { createContext, useContext, useState, ReactNode } from 'react';

export type UserRole = 'staff' | 'admin' | 'superadmin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: string;
}

interface UserContextType {
  user: User | null;
  setUserRole: (role: UserRole) => void;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  isAuthenticated: boolean;
  allUsers: User[];
  addUser: (user: Omit<User, 'id' | 'createdAt'>) => void;
  deleteUser: (userId: string) => void;
  updateUserRole: (userId: string, newRole: UserRole) => void;
}

// Demo credentials for different roles
const DEMO_CREDENTIALS = {
  staff: { username: 'staff', password: 'staff123' },
  admin: { username: 'admin', password: 'admin123' },
  superadmin: { username: 'superadmin', password: 'super123' }
};

const UserContext = createContext<UserContextType | undefined>(undefined);

// Initial users in the system
const initialUsers: User[] = [
  {
    id: 'user-1',
    name: 'Super Admin',
    email: 'superadmin@lab.com',
    role: 'superadmin',
    createdAt: '2024-01-01'
  },
  {
    id: 'user-2',
    name: 'John Admin',
    email: 'admin@lab.com',
    role: 'admin',
    createdAt: '2024-01-05'
  },
  {
    id: 'user-3',
    name: 'Jane Staff',
    email: 'staff@lab.com',
    role: 'staff',
    createdAt: '2024-01-10'
  },
  {
    id: 'user-4',
    name: 'Mike Technician',
    email: 'mike@lab.com',
    role: 'staff',
    createdAt: '2024-01-15'
  }
];

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>(initialUsers);

  const setUserRole = (role: UserRole) => {
    setUser(prev => prev ? { ...prev, role } : null);
  };

  const login = (username: string, password: string): boolean => {
    // Validate credentials
    const role = Object.entries(DEMO_CREDENTIALS).find(
      ([_, creds]) => creds.username === username && creds.password === password
    )?.[0] as UserRole | undefined;

    if (!role) {
      return false; // Invalid credentials
    }

    // Set the authenticated user
    setUser({
      id: 'demo-user',
      name: role === 'staff' ? 'Staff User' : role === 'admin' ? 'Admin User' : 'Super Admin',
      email: `${role}@lab.com`,
      role
    });

    return true; // Successful login
  };

  const logout = () => {
    setUser(null);
  };

  const addUser = (newUser: Omit<User, 'id' | 'createdAt'>) => {
    const user: User = {
      ...newUser,
      id: `user-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setAllUsers(prev => [...prev, user]);
  };

  const deleteUser = (userId: string) => {
    setAllUsers(prev => prev.filter(u => u.id !== userId));
  };

  const updateUserRole = (userId: string, newRole: UserRole) => {
    setAllUsers(prev => prev.map(u => 
      u.id === userId ? { ...u, role: newRole } : u
    ));
  };

  return (
    <UserContext.Provider value={{ 
      user, 
      setUserRole, 
      login, 
      logout, 
      isAuthenticated: !!user,
      allUsers,
      addUser,
      deleteUser,
      updateUserRole
    }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}