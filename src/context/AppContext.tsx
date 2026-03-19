import React, { createContext, useContext, useState, useCallback, useEffect, useMemo, ReactNode } from 'react';
import { User, Customer, Product, Maintenance, Sale, Payment, ServiceRequest, Finance } from '../types';
import { store } from '../store';

interface AppState {
  user: User | null;
  users: User[];
  customers: Customer[];
  products: Product[];
  maintenances: Maintenance[];
  sales: Sale[];
  payments: Payment[];
  serviceRequests: ServiceRequest[];
  finances: Finance[];
  loading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  refresh: () => void;
  updateUsers: (u: User[]) => void;
  updateCustomers: (c: Customer[]) => void;
  updateProducts: (p: Product[]) => void;
  updateMaintenances: (m: Maintenance[]) => void;
  updateSales: (s: Sale[]) => void;
  updatePayments: (p: Payment[]) => void;
  updateServiceRequests: (s: ServiceRequest[]) => void;
  updateFinances: (f: Finance[]) => void;
}

const Ctx = createContext<AppState>({} as AppState);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [maintenances, setMaintenances] = useState<Maintenance[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([]);
  const [finances, setFinances] = useState<Finance[]>([]);
  const [loading, setLoading] = useState(true);
  const [updateKey, setUpdateKey] = useState(0);

  const fetchData = useCallback(async () => {
    try {
      const [usersData, customersData, productsData, maintenancesData, salesData, paymentsData, servicesData, financesData] = await Promise.all([
        store.getUsers(),
        store.getCustomers(),
        store.getProducts(),
        store.getMaintenances(),
        store.getSales(),
        store.getPayments(),
        store.getServiceRequests(),
        store.getFinances(),
      ]);
      setUsers(usersData);
      setCustomers(customersData);
      setProducts(productsData);
      setMaintenances(maintenancesData);
      setSales(salesData);
      setPayments(paymentsData);
      setServiceRequests(servicesData);
      setFinances(financesData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const login = useCallback(async (username: string, password: string): Promise<boolean> => {
    try {
      const allUsers = await store.getUsers();
      const found = allUsers.find(u => u.username === username && u.password === password);
      if (found) {
        setUser(found);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setUsers([]);
    setCustomers([]);
    setProducts([]);
    setMaintenances([]);
    setSales([]);
    setPayments([]);
    setServiceRequests([]);
    setFinances([]);
    setLoading(false);
  }, []);

  const refresh = useCallback(async () => {
    await fetchData();
    setUpdateKey(k => k + 1);
  }, [fetchData]);

  const updateUsers = useCallback(async (d: User[]) => { await store.saveUsers(d); setUsers(d); }, []);
  const updateCustomers = useCallback(async (d: Customer[]) => { 
    await store.saveCustomers(d); 
    const fresh = await store.getCustomers();
    setCustomers(fresh);
    setUpdateKey(k => k + 1);
  }, []);
  const updateProducts = useCallback(async (d: Product[]) => { await store.saveProducts(d); setProducts(d); }, []);
  const updateMaintenances = useCallback(async (d: Maintenance[]) => { await store.saveMaintenances(d); setMaintenances(d); }, []);
  const updateSales = useCallback(async (d: Sale[]) => { await store.saveSales(d); setSales(d); }, []);
  const updatePayments = useCallback(async (d: Payment[]) => { await store.savePayments(d); setPayments(d); }, []);
  const updateServiceRequests = useCallback(async (d: ServiceRequest[]) => { await store.saveServiceRequests(d); setServiceRequests(d); }, []);
  const updateFinances = useCallback(async (d: Finance[]) => { await store.saveFinances(d); setFinances(d); }, []);

  const contextValue = useMemo(() => ({
    user, users, customers, products, maintenances, sales, payments, serviceRequests, finances, 
    loading, login, logout, refresh, updateKey,
    updateUsers, updateCustomers, updateProducts, updateMaintenances, 
    updateSales, updatePayments, updateServiceRequests, updateFinances 
  }), [user, users, customers, products, maintenances, sales, payments, serviceRequests, finances, loading, updateKey]);

  return (
    <Ctx.Provider value={contextValue}>
      {children}
    </Ctx.Provider>
  );
}
