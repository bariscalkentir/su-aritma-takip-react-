export interface User {
  id: string;
  username: string;
  password: string;
  name: string;
  role: 'admin' | 'technician';
  permissions: string[];
  avatar?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  district: string;
  lat?: number;
  lng?: number;
  notes: string;
  segment: 'bireysel' | 'kurumsal' | 'bayi';
  createdAt: string;
  photo?: string;
  totalDebt: number;
  totalPaid: number;
  installationDate: string;
  deviceId?: string;
  filterId?: string;
  extraParts: string[];
  paymentMethod: 'nakit' | 'taksit' | 'havale' | 'kredi_karti';
  nextMaintenanceDate: string;
}

export interface Product {
  id: string;
  name: string;
  category: 'cihaz' | 'filtre' | 'yedek_parca' | 'aksesuar';
  sku: string;
  barcode: string;
  description: string;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  warehouse: string;
  serialNumber?: string;
  lotNumber?: string;
  unit: string;
  image?: string;
  createdAt: string;
}

export interface Maintenance {
  id: string;
  customerId: string;
  deviceId: string;
  type: 'periyodik' | 'ariza' | 'kurulum';
  status: 'bekliyor' | 'devam_ediyor' | 'tamamlandi' | 'iptal';
  scheduledDate: string;
  completedDate?: string;
  technicianId: string;
  notes: string;
  description?: string;
  partsUsed: { productId: string; quantity: number; price: number }[];
  totalCost: number;
  nextMaintenanceDate?: string;
  createdAt: string;
}

export interface Sale {
  id: string;
  customerId: string;
  items: { productId: string; quantity: number; price: number; discount: number }[];
  totalAmount: number;
  paidAmount: number;
  paymentType: 'nakit' | 'taksit' | 'havale' | 'kredi_karti';
  installments?: number;
  installmentAmount?: number;
  status: 'bekliyor' | 'onaylandi' | 'teslim_edildi' | 'iptal';
  receiptNo: string;
  notes: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  customerId: string;
  saleId?: string;
  amount: number;
  type: 'tahsilat' | 'odeme';
  method: 'nakit' | 'havale' | 'kredi_karti' | 'taksit';
  date: string;
  dueDate?: string;
  status: 'odendi' | 'bekliyor' | 'gecikti';
  notes: string;
  createdAt: string;
}

export interface ServiceRequest {
  id: string;
  customerId: string;
  subject: string;
  description: string;
  priority: 'dusuk' | 'orta' | 'yuksek' | 'acil';
  status: 'yeni' | 'atandi' | 'devam_ediyor' | 'cozuldu' | 'kapandi';
  assignedTo?: string;
  category: string;
  createdAt: string;
  resolvedAt?: string;
  resolution?: string;
}

export interface Finance {
  id: string;
  type: 'gelir' | 'gider';
  category: string;
  amount: number;
  description: string;
  date: string;
  customerId?: string;
  saleId?: string;
  createdAt: string;
}

export type PageKey = 'dashboard' | 'customers' | 'products' | 'maintenance' | 'sales' | 'finance' | 'service';
