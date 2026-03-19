import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Customer, Product, Maintenance, Sale, Payment, ServiceRequest, Finance } from '../types';

const defaultUsers: User[] = [
  { id: 'u1', username: 'admin', password: 'admin123', name: 'Yönetici', role: 'admin', permissions: ['dashboard','customers','products','maintenance','sales','finance','service'] },
  { id: 'u2', username: 'teknisyen', password: 'tek123', name: 'Ahmet Teknisyen', role: 'technician', permissions: ['dashboard','customers','maintenance','service'] },
];

const defaultCustomers: Customer[] = [
  { id: 'c1', name: 'Mehmet Yılmaz', phone: '05321234567', email: 'mehmet@email.com', address: 'Atatürk Cad. No:15', city: 'İstanbul', district: 'Kadıköy', notes: 'VIP müşteri', segment: 'bireysel', createdAt: '2024-01-15', totalDebt: 2500, totalPaid: 5000, installationDate: '2024-01-20', deviceId: 'p1', filterId: 'p3', extraParts: ['p6'], paymentMethod: 'taksit', nextMaintenanceDate: '2024-07-20' },
  { id: 'c2', name: 'Ayşe Kara', phone: '05339876543', email: 'ayse@email.com', address: 'Cumhuriyet Mah. Sk:7', city: 'Ankara', district: 'Çankaya', notes: '', segment: 'bireysel', createdAt: '2024-02-10', totalDebt: 0, totalPaid: 3500, installationDate: '2024-02-15', deviceId: 'p2', filterId: 'p4', extraParts: [], paymentMethod: 'nakit', nextMaintenanceDate: '2024-08-15' },
  { id: 'c3', name: 'ABC Şirketi', phone: '05551112233', email: 'info@abc.com', address: 'Sanayi Sitesi B Blok', city: 'İzmir', district: 'Bornova', notes: 'Toptan alım', segment: 'kurumsal', createdAt: '2024-03-01', totalDebt: 15000, totalPaid: 25000, installationDate: '2024-03-05', deviceId: 'p1', filterId: 'p3', extraParts: ['p6', 'p7'], paymentMethod: 'taksit', nextMaintenanceDate: '2024-09-05' },
  { id: 'c4', name: 'Fatma Demir', phone: '05444556677', email: 'fatma@email.com', address: 'Yeni Mah. No:22', city: 'Bursa', district: 'Osmangazi', notes: '', segment: 'bireysel', createdAt: '2024-04-12', totalDebt: 1200, totalPaid: 800, installationDate: '2024-04-15', deviceId: 'p2', filterId: 'p5', extraParts: [], paymentMethod: 'havale', nextMaintenanceDate: '2024-10-15' },
  { id: 'c5', name: 'Su Dünyası Bayi', phone: '05367891234', email: 'bayi@sudunyasi.com', address: 'Ticaret Cad. No:8', city: 'Antalya', district: 'Muratpaşa', notes: 'Ana bayi', segment: 'bayi', createdAt: '2024-05-01', totalDebt: 8000, totalPaid: 42000, installationDate: '2024-05-10', deviceId: 'p1', filterId: 'p3', extraParts: ['p8'], paymentMethod: 'kredi_karti', nextMaintenanceDate: '2024-11-10' },
];

const defaultProducts: Product[] = [
  { id: 'p1', name: '5 Aşamalı Su Arıtma Cihazı', category: 'cihaz', sku: 'SA-5A-001', barcode: '8690001', description: '5 aşamalı tezgah altı su arıtma', price: 4500, cost: 2800, stock: 25, minStock: 5, warehouse: 'Ana Depo', unit: 'Adet', createdAt: '2024-01-01' },
  { id: 'p2', name: '7 Aşamalı Pompalı Su Arıtma', category: 'cihaz', sku: 'SA-7A-001', barcode: '8690002', description: '7 aşamalı pompalı tezgah altı', price: 6500, cost: 4000, stock: 15, minStock: 3, warehouse: 'Ana Depo', unit: 'Adet', createdAt: '2024-01-01' },
  { id: 'p3', name: 'Sediment Filtre', category: 'filtre', sku: 'FL-SED-001', barcode: '8690003', description: '5 mikron sediment filtre', price: 150, cost: 60, stock: 200, minStock: 50, warehouse: 'Ana Depo', unit: 'Adet', createdAt: '2024-01-01' },
  { id: 'p4', name: 'CTO Karbon Filtre', category: 'filtre', sku: 'FL-CTO-001', barcode: '8690004', description: 'Aktif karbon blok filtre', price: 180, cost: 75, stock: 180, minStock: 40, warehouse: 'Ana Depo', unit: 'Adet', createdAt: '2024-01-01' },
  { id: 'p5', name: 'GAC Karbon Filtre', category: 'filtre', sku: 'FL-GAC-001', barcode: '8690005', description: 'Granüler aktif karbon', price: 200, cost: 85, stock: 150, minStock: 30, warehouse: 'Ana Depo', unit: 'Adet', createdAt: '2024-01-01' },
  { id: 'p6', name: 'Membran Filtre', category: 'filtre', sku: 'FL-MEM-001', barcode: '8690006', description: 'RO membran 75 GPD', price: 450, cost: 200, stock: 60, minStock: 15, warehouse: 'Ana Depo', unit: 'Adet', createdAt: '2024-01-01' },
  { id: 'p7', name: 'Mineral Filtre', category: 'filtre', sku: 'FL-MIN-001', barcode: '8690007', description: 'Post mineral filtre', price: 250, cost: 100, stock: 90, minStock: 20, warehouse: 'Ana Depo', unit: 'Adet', createdAt: '2024-01-01' },
  { id: 'p8', name: 'Pompa Motoru', category: 'yedek_parca', sku: 'YP-PMP-001', barcode: '8690008', description: 'Booster pompa motoru', price: 800, cost: 450, stock: 10, minStock: 3, warehouse: 'Ana Depo', unit: 'Adet', createdAt: '2024-01-01' },
  { id: 'p9', name: 'Bağlantı Seti', category: 'aksesuar', sku: 'AK-BAG-001', barcode: '8690009', description: 'Komple bağlantı seti', price: 120, cost: 45, stock: 50, minStock: 10, warehouse: 'Şube Depo', unit: 'Set', createdAt: '2024-01-01' },
  { id: 'p10', name: 'Tank (3.2 Galon)', category: 'yedek_parca', sku: 'YP-TNK-001', barcode: '8690010', description: '3.2 galon basınçlı tank', price: 600, cost: 300, stock: 8, minStock: 5, warehouse: 'Ana Depo', unit: 'Adet', createdAt: '2024-01-01' },
];

const today = new Date();
const fmt = (d: Date) => d.toISOString().split('T')[0];
const addDays = (d: Date, n: number) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };

const defaultMaintenances: Maintenance[] = [
  { id: 'm1', customerId: 'c1', deviceId: 'p1', type: 'periyodik', status: 'bekliyor', scheduledDate: fmt(addDays(today, -5)), technicianId: 'u2', notes: 'Filtre değişimi gerekli', partsUsed: [], totalCost: 0, nextMaintenanceDate: fmt(addDays(today, 175)), createdAt: '2024-06-01' },
  { id: 'm2', customerId: 'c2', deviceId: 'p2', type: 'periyodik', status: 'bekliyor', scheduledDate: fmt(addDays(today, 5)), technicianId: 'u2', notes: 'Rutin bakım', partsUsed: [], totalCost: 0, nextMaintenanceDate: fmt(addDays(today, 185)), createdAt: '2024-06-10' },
  { id: 'm3', customerId: 'c3', deviceId: 'p1', type: 'ariza', status: 'devam_ediyor', scheduledDate: fmt(addDays(today, -2)), technicianId: 'u2', notes: 'Su kaçağı', partsUsed: [], totalCost: 0, createdAt: '2024-06-15' },
  { id: 'm4', customerId: 'c4', deviceId: 'p2', type: 'periyodik', status: 'bekliyor', scheduledDate: fmt(addDays(today, 20)), technicianId: 'u2', notes: '6 aylık bakım', partsUsed: [], totalCost: 0, nextMaintenanceDate: fmt(addDays(today, 200)), createdAt: '2024-07-01' },
  { id: 'm5', customerId: 'c5', deviceId: 'p1', type: 'periyodik', status: 'tamamlandi', scheduledDate: fmt(addDays(today, -30)), completedDate: fmt(addDays(today, -28)), technicianId: 'u2', notes: 'Tüm filtreler değiştirildi', description: 'Sediment, CTO ve GAC filtreler değiştirildi.', partsUsed: [{ productId: 'p3', quantity: 1, price: 150 }, { productId: 'p4', quantity: 1, price: 180 }], totalCost: 330, nextMaintenanceDate: fmt(addDays(today, 150)), createdAt: '2024-05-15' },
];

const defaultSales: Sale[] = [
  { id: 's1', customerId: 'c1', items: [{ productId: 'p1', quantity: 1, price: 4500, discount: 0 }], totalAmount: 4500, paidAmount: 2000, paymentType: 'taksit', installments: 6, installmentAmount: 416.67, status: 'teslim_edildi', receiptNo: 'MKB-2024-001', notes: '', createdAt: '2024-01-20' },
  { id: 's2', customerId: 'c2', items: [{ productId: 'p2', quantity: 1, price: 6500, discount: 500 }], totalAmount: 6000, paidAmount: 6000, paymentType: 'nakit', status: 'teslim_edildi', receiptNo: 'MKB-2024-002', notes: 'Peşin indirim', createdAt: '2024-02-15' },
  { id: 's3', customerId: 'c3', items: [{ productId: 'p1', quantity: 5, price: 4000, discount: 0 }], totalAmount: 20000, paidAmount: 5000, paymentType: 'taksit', installments: 12, installmentAmount: 1250, status: 'onaylandi', receiptNo: 'MKB-2024-003', notes: 'Toptan', createdAt: '2024-03-05' },
];

const defaultPayments: Payment[] = [
  { id: 'pay1', customerId: 'c1', saleId: 's1', amount: 2000, type: 'tahsilat', method: 'nakit', date: '2024-01-20', status: 'odendi', notes: 'Peşinat', createdAt: '2024-01-20' },
  { id: 'pay2', customerId: 'c1', saleId: 's1', amount: 416.67, type: 'tahsilat', method: 'taksit', date: '2024-02-20', dueDate: '2024-02-20', status: 'odendi', notes: '1. Taksit', createdAt: '2024-02-20' },
  { id: 'pay3', customerId: 'c1', saleId: 's1', amount: 416.67, type: 'tahsilat', method: 'taksit', date: '2024-03-20', dueDate: '2024-03-20', status: 'bekliyor', notes: '2. Taksit', createdAt: '2024-02-20' },
];

const defaultServiceRequests: ServiceRequest[] = [
  { id: 'sr1', customerId: 'c1', subject: 'Su akışı yavaşladı', description: 'Cihazdan su çok yavaş akıyor', priority: 'orta', status: 'yeni', category: 'ariza', createdAt: fmt(addDays(today, -3)) },
  { id: 'sr2', customerId: 'c3', subject: 'Cihaz ses yapıyor', description: 'Pompa motoru aşırı ses çıkarıyor', priority: 'yuksek', status: 'atandi', assignedTo: 'u2', category: 'ariza', createdAt: fmt(addDays(today, -1)) },
  { id: 'sr3', customerId: 'c4', subject: 'Filtre değişim talebi', description: 'Filtre değişim zamanı geldi', priority: 'dusuk', status: 'cozuldu', assignedTo: 'u2', category: 'bakim', createdAt: fmt(addDays(today, -15)), resolvedAt: fmt(addDays(today, -12)), resolution: 'Filtreler değiştirildi' },
];

const defaultFinances: Finance[] = [
  { id: 'f1', type: 'gelir', category: 'Cihaz Satışı', amount: 4500, description: 'Mehmet Yılmaz - 5 Aşamalı Cihaz', date: '2024-01-20', customerId: 'c1', saleId: 's1', createdAt: '2024-01-20' },
  { id: 'f2', type: 'gelir', category: 'Cihaz Satışı', amount: 6000, description: 'Ayşe Kara - 7 Aşamalı Cihaz', date: '2024-02-15', customerId: 'c2', saleId: 's2', createdAt: '2024-02-15' },
  { id: 'f3', type: 'gelir', category: 'Toptan Satış', amount: 20000, description: 'ABC Şirketi - 5 Cihaz', date: '2024-03-05', customerId: 'c3', saleId: 's3', createdAt: '2024-03-05' },
  { id: 'f4', type: 'gider', category: 'Stok Alımı', amount: 15000, description: 'Filtre stok alımı', date: '2024-01-10', createdAt: '2024-01-10' },
  { id: 'f5', type: 'gider', category: 'Kira', amount: 8000, description: 'Depo kirası', date: '2024-06-01', createdAt: '2024-06-01' },
  { id: 'f6', type: 'gider', category: 'Personel', amount: 25000, description: 'Maaşlar', date: '2024-06-01', createdAt: '2024-06-01' },
];

async function load<T>(key: string, defaults: T[]): Promise<T[]> {
  try {
    const d = await AsyncStorage.getItem(key);
    if (!d) return defaults;
    const parsed = JSON.parse(d);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaults;
  } catch { 
    return defaults; 
  }
}

async function save<T>(key: string, data: T[]): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn('AsyncStorage error:', e);
  }
}

export const store = {
  getUsers: () => load<User>('users', defaultUsers),
  saveUsers: (d: User[]) => save('users', d),
  getCustomers: () => load<Customer>('customers', defaultCustomers),
  saveCustomers: (d: Customer[]) => save('customers', d),
  getProducts: () => load<Product>('products', defaultProducts),
  saveProducts: (d: Product[]) => save('products', d),
  getMaintenances: () => load<Maintenance>('maintenances', defaultMaintenances),
  saveMaintenances: (d: Maintenance[]) => save('maintenances', d),
  getSales: () => load<Sale>('sales', defaultSales),
  saveSales: (d: Sale[]) => save('sales', d),
  getPayments: () => load<Payment>('payments', defaultPayments),
  savePayments: (d: Payment[]) => save('payments', d),
  getServiceRequests: () => load<ServiceRequest>('serviceRequests', defaultServiceRequests),
  saveServiceRequests: (d: ServiceRequest[]) => save('serviceRequests', d),
  getFinances: () => load<Finance>('finances', defaultFinances),
  saveFinances: (d: Finance[]) => save('finances', d),
};
