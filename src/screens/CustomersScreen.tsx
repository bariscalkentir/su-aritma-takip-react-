import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, Modal, Alert, Platform, Pressable } from 'react-native';
import { useApp } from '../context/AppContext';
import { Customer } from '../types';
import { store } from '../store';

interface FormData {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  district: string;
  notes: string;
  segment: 'bireysel' | 'kurumsal' | 'bayi';
  totalDebt: number;
  totalPaid: number;
  installationDate: string;
  deviceId: string;
  filterId: string;
  extraParts: string[];
  paymentMethod: 'nakit' | 'taksit' | 'havale' | 'kredi_karti';
  nextMaintenanceDate: string;
}

const today = new Date().toISOString().split('T')[0];

const emptyCustomer: FormData = {
  name: '', phone: '', email: '', address: '', city: '', district: '',
  notes: '', segment: 'bireysel', totalDebt: 0, totalPaid: 0, installationDate: today,
  deviceId: '', filterId: '', extraParts: [],
  paymentMethod: 'nakit', nextMaintenanceDate: today
};

export default function CustomersScreen() {
  const { customers, products, updateCustomers, maintenances, updateMaintenances } = useApp();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState<FormData>(emptyCustomer);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}.${month}.${year}`;
  };

  const parseDateForPicker = (dateStr: string) => {
    if (!dateStr) return new Date();
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? new Date() : d;
  };

  const handleDateInput = (text: string, field: 'installationDate' | 'nextMaintenanceDate') => {
    let cleaned = text.replace(/[^0-9]/g, '');
    if (cleaned.length > 8) cleaned = cleaned.slice(0, 8);
    
    let formatted = cleaned;
    if (cleaned.length >= 2) {
      formatted = cleaned.slice(0, 2) + '.' + cleaned.slice(2);
    }
    if (cleaned.length >= 4) {
      formatted = cleaned.slice(0, 2) + '.' + cleaned.slice(2, 4) + '.' + cleaned.slice(4);
    }
    
    if (cleaned.length === 8) {
      const day = parseInt(cleaned.slice(0, 2));
      const month = parseInt(cleaned.slice(2, 4));
      const year = parseInt(cleaned.slice(4));
      
      if (day >= 1 && day <= 31 && month >= 1 && month <= 12 && year >= 2000 && year <= 2100) {
        const isoDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        setForm({ ...form, [field]: isoDate });
      }
    } else {
      setForm({ ...form, [field]: text });
    }
  };

  const devices = products.filter(p => p.category === 'cihaz');
  const filtersAndParts = products.filter(p => p.category === 'filtre' || p.category === 'aksesuar');

  const filtered = customers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.phone.includes(search)
  );

  const openForm = (c?: Customer) => {
    if (c) {
      setEditing(c);
      setForm({
        name: c.name,
        phone: c.phone,
        email: c.email,
        address: c.address,
        city: c.city,
        district: c.district,
        notes: c.notes,
        segment: c.segment,
        totalDebt: c.totalDebt,
        totalPaid: c.totalPaid,
        installationDate: c.installationDate || '',
        deviceId: c.deviceId || '',
        filterId: c.filterId || '',
        extraParts: (c as any).extraParts || [],
        paymentMethod: (c as any).paymentMethod || 'nakit',
        nextMaintenanceDate: (c as any).nextMaintenanceDate || ''
      });
    } else {
      setEditing(null);
      setForm(emptyCustomer);
    }
    setShowForm(true);
  };

  const toggleExtraPart = (productId: string) => {
    const exists = form.extraParts.includes(productId);
    if (exists) {
      setForm({ ...form, extraParts: form.extraParts.filter(id => id !== productId) });
    } else {
      setForm({ ...form, extraParts: [...form.extraParts, productId] });
    }
  };

  const saveCustomer = async () => {
    if (!form.name || !form.phone) {
      Alert.alert('Hata', 'Ad ve telefon gerekli!');
      return;
    }
    
    let newCustomer: Customer;
    if (editing) {
      newCustomer = { 
        ...editing,
        ...form,
        extraParts: form.extraParts,
        paymentMethod: form.paymentMethod,
        nextMaintenanceDate: form.nextMaintenanceDate
      };
    } else {
      newCustomer = { 
        ...form,
        extraParts: form.extraParts,
        paymentMethod: form.paymentMethod,
        nextMaintenanceDate: form.nextMaintenanceDate,
        id: 'c' + Date.now(), 
        createdAt: new Date().toISOString().split('T')[0] 
      };
    }
    
    const updated = editing 
      ? customers.map(c => c.id === editing.id ? newCustomer : c)
      : [...customers, newCustomer];
    
    await store.saveCustomers(updated);
    await updateCustomers(updated);
    
    const maintDate = form.nextMaintenanceDate || (() => {
      const d = new Date();
      d.setMonth(d.getMonth() + 6);
      return d.toISOString().split('T')[0];
    })();
    
    if (!editing) {
      const newMaintenance = {
        id: 'm' + Date.now(),
        customerId: newCustomer.id,
        deviceId: form.deviceId || '',
        type: 'periyodik' as const,
        status: 'bekliyor' as const,
        scheduledDate: maintDate,
        technicianId: '',
        notes: 'Otomatik oluşturuldu',
        partsUsed: [],
        totalCost: 0,
        nextMaintenanceDate: maintDate,
        createdAt: new Date().toISOString().split('T')[0]
      };
      const updatedMaintenances = [...maintenances, newMaintenance];
      await store.saveMaintenances(updatedMaintenances);
      await updateMaintenances(updatedMaintenances);
    }
    
    setShowForm(false);
  };

  const confirmDelete = (id: string) => {
    setDeleteId(id);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const updated = customers.filter(c => c.id !== deleteId);
    await store.saveCustomers(updated);
    await updateCustomers(updated);
    setDeleteId(null);
  };

  const segColor = (s: string) => s === 'bireysel' ? '#3b82f6' : s === 'kurumsal' ? '#8b5cf6' : '#f97316';
  const segBg = (s: string) => s === 'bireysel' ? '#dbeafe' : s === 'kurumsal' ? '#ede9fe' : '#ffedd5';
  const segLabel = (s: string) => s === 'bireysel' ? 'Bireysel' : s === 'kurumsal' ? 'Kurumsal' : 'Bayi';
  const paymentLabel = (p: string) => ({ nakit: 'Nakit', taksit: 'Taksit', havale: 'Havale', kredi_karti: 'K.Kartı' }[p] || p);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.title}>Müşteriler</Text>
          <TouchableOpacity style={styles.addButton} onPress={() => openForm()}>
            <Text style={styles.addButtonText}>+ Yeni</Text>
          </TouchableOpacity>
        </View>
        <TextInput
          style={styles.searchInput}
          placeholder="İsim veya telefon ara..."
          placeholderTextColor="#9ca3af"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <ScrollView style={styles.list}>
        {filtered.map(c => {
          const device = products.find(p => p.id === c.deviceId);
          const filter = products.find(p => p.id === c.filterId);
          return (
            <View key={c.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{c.name.charAt(0)}</Text>
                </View>
                <View style={styles.cardInfo}>
                  <View style={styles.nameRow}>
                    <Text style={styles.cardName}>{c.name}</Text>
                    <View style={[styles.badge, { backgroundColor: segBg(c.segment) }]}>
                      <Text style={[styles.badgeText, { color: segColor(c.segment) }]}>{segLabel(c.segment)}</Text>
                    </View>
                  </View>
                  <Text style={styles.cardPhone}>{c.phone}</Text>
                  <Text style={styles.cardLocation}>{c.city}/{c.district}</Text>
                  {device && <Text style={styles.deviceText}>Cihaz: {device.name}</Text>}
                </View>
              </View>
              {c.totalDebt > 0 && (
                <View style={styles.debtBadge}>
                  <Text style={styles.debtText}>₺{c.totalDebt.toLocaleString('tr-TR')} borç</Text>
                </View>
              )}
              <View style={styles.cardActions}>
                <TouchableOpacity style={styles.editBtn} onPress={() => openForm(c)}>
                  <Text style={styles.editBtnText}>Düzenle</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.deleteBtn} onPress={() => confirmDelete(c.id)}>
                  <Text style={styles.deleteBtnText}>Sil</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <Modal visible={showForm} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '90%' }]}>
            <Text style={styles.modalTitle}>{editing ? 'Müşteri Düzenle' : 'Yeni Müşteri'}</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.label}>Temel Bilgiler</Text>
              <TextInput style={styles.input} placeholder="Ad Soyad *" value={form.name} onChangeText={t => setForm({ ...form, name: t })} />
              <TextInput style={styles.input} placeholder="Telefon *" value={form.phone} onChangeText={t => setForm({ ...form, phone: t })} keyboardType="phone-pad" />
              <TextInput style={styles.input} placeholder="E-posta" value={form.email} onChangeText={t => setForm({ ...form, email: t })} keyboardType="email-address" autoCapitalize="none" />
              <TextInput style={styles.input} placeholder="Adres" value={form.address} onChangeText={t => setForm({ ...form, address: t })} />
              <View style={styles.row}>
                <TextInput style={[styles.input, { flex: 1 }]} placeholder="İl" value={form.city} onChangeText={t => setForm({ ...form, city: t })} />
                <TextInput style={[styles.input, { flex: 1 }]} placeholder="İlçe" value={form.district} onChangeText={t => setForm({ ...form, district: t })} />
              </View>
              
              <View style={styles.row}>
                <TouchableOpacity style={[styles.segmentBtn, form.segment === 'bireysel' && styles.segmentBtnActive]} onPress={() => setForm({ ...form, segment: 'bireysel' })}>
                  <Text style={[styles.segmentBtnText, form.segment === 'bireysel' && styles.segmentBtnTextActive]}>Bireysel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.segmentBtn, form.segment === 'kurumsal' && styles.segmentBtnActive]} onPress={() => setForm({ ...form, segment: 'kurumsal' })}>
                  <Text style={[styles.segmentBtnText, form.segment === 'kurumsal' && styles.segmentBtnTextActive]}>Kurumsal</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.segmentBtn, form.segment === 'bayi' && styles.segmentBtnActive]} onPress={() => setForm({ ...form, segment: 'bayi' })}>
                  <Text style={[styles.segmentBtnText, form.segment === 'bayi' && styles.segmentBtnTextActive]}>Bayi</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>Montaj Bilgileri</Text>
              <View style={styles.dateRow}>
                <View style={styles.dateCol}>
                  <TextInput 
                    style={styles.dateInputField}
                    placeholder="GG.AA.YYYY"
                    value={formatDate(form.installationDate)}
                    onChangeText={(text) => handleDateInput(text, 'installationDate')}
                    keyboardType="numeric"
                    maxLength={10}
                  />
                  <Text style={styles.dateLabel}>Montaj Tarihi</Text>
                </View>
              </View>
              
              <Text style={styles.label}>Takılan Cihaz</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
                {devices.map(d => (
                  <TouchableOpacity
                    key={d.id}
                    style={[styles.chip, form.deviceId === d.id && styles.chipActive]}
                    onPress={() => setForm({ ...form, deviceId: form.deviceId === d.id ? '' : d.id })}
                  >
                    <Text style={[styles.chipText, form.deviceId === d.id && styles.chipTextActive]}>{d.name}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.label}>Takılan Filtre/Aksesuar</Text>
              <View style={styles.partsGrid}>
                {filtersAndParts.map(p => {
                  const isSelected = form.filterId === p.id || form.extraParts.includes(p.id);
                  return (
                    <TouchableOpacity
                      key={p.id}
                      style={[styles.partItem, isSelected && styles.partItemActive]}
                      onPress={() => toggleExtraPart(p.id)}
                    >
                      <Text style={[styles.partName, isSelected && styles.partNameActive]} numberOfLines={2}>{p.name}</Text>
                      <Text style={[styles.partPrice, isSelected && styles.partPriceActive]}>₺{p.price}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.label}>Ödeme Bilgileri</Text>
              <View style={styles.row}>
                {['nakit', 'taksit', 'havale', 'kredi_karti'].map(p => (
                  <TouchableOpacity
                    key={p}
                    style={[styles.payBtn, form.paymentMethod === p && styles.payBtnActive]}
                    onPress={() => setForm({ ...form, paymentMethod: p as FormData['paymentMethod'] })}
                  >
                    <Text style={[styles.payBtnText, form.paymentMethod === p && styles.payBtnTextActive]}>{paymentLabel(p)}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.smallLabel}>Toplam Tutar</Text>
                  <TextInput style={styles.input} placeholder="₺" value={form.totalDebt > 0 ? String(form.totalDebt) : ''} onChangeText={t => setForm({ ...form, totalDebt: Number(t) || 0 })} keyboardType="numeric" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.smallLabel}>Ödenen</Text>
                  <TextInput style={styles.input} placeholder="₺" value={form.totalPaid > 0 ? String(form.totalPaid) : ''} onChangeText={t => setForm({ ...form, totalPaid: Number(t) || 0 })} keyboardType="numeric" />
                </View>
              </View>

              <View style={styles.dateRow}>
                <View style={styles.dateCol}>
                  <TextInput 
                    style={styles.dateInputField}
                    placeholder="GG.AA.YYYY"
                    value={formatDate(form.nextMaintenanceDate)}
                    onChangeText={(text) => handleDateInput(text, 'nextMaintenanceDate')}
                    keyboardType="numeric"
                    maxLength={10}
                  />
                  <Text style={styles.dateLabel}>Sonraki Bakım Tarihi</Text>
                </View>
              </View>

              <Text style={styles.label}>Notlar</Text>
              <TextInput style={[styles.input, { height: 80 }]} placeholder="Ek notlar..." value={form.notes} onChangeText={t => setForm({ ...form, notes: t })} multiline />
            </ScrollView>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowForm(false)}>
                <Text style={styles.cancelBtnText}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={saveCustomer}>
                <Text style={styles.saveBtnText}>Kaydet</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={!!deleteId} animationType="fade" transparent>
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmBox}>
            <Text style={styles.confirmTitle}>Müşteriyi Sil</Text>
            <Text style={styles.confirmText}>Bu müşteriyi silmek istediğinizden emin misiniz?</Text>
            <View style={styles.confirmActions}>
              <TouchableOpacity style={styles.confirmCancelBtn} onPress={() => setDeleteId(null)}>
                <Text style={styles.confirmCancelText}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmDeleteBtn} onPress={handleDelete}>
                <Text style={styles.confirmDeleteText}>Sil</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  header: { padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1f2937' },
  addButton: { backgroundColor: '#3b82f6', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  addButtonText: { color: '#fff', fontWeight: '600' },
  searchInput: { backgroundColor: '#f3f4f6', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15 },
  list: { flex: 1, padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 48, height: 48, borderRadius: 12, backgroundColor: '#3b82f6', justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  cardInfo: { marginLeft: 12, flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardName: { fontSize: 16, fontWeight: '600', color: '#1f2937' },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12 },
  badgeText: { fontSize: 11, fontWeight: '600' },
  cardPhone: { fontSize: 13, color: '#6b7280', marginTop: 2 },
  cardLocation: { fontSize: 12, color: '#9ca3af', marginTop: 2 },
  deviceText: { fontSize: 12, color: '#3b82f6', marginTop: 4 },
  debtBadge: { backgroundColor: '#fef2f2', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, alignSelf: 'flex-start', marginTop: 8 },
  debtText: { color: '#dc2626', fontSize: 12, fontWeight: '600' },
  cardActions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 12, gap: 12 },
  editBtn: { paddingHorizontal: 16, paddingVertical: 8, backgroundColor: '#dbeafe', borderRadius: 8 },
  editBtnText: { color: '#2563eb', fontWeight: '600', fontSize: 14 },
  deleteBtn: { paddingHorizontal: 16, paddingVertical: 8, backgroundColor: '#fee2e2', borderRadius: 8 },
  deleteBtnText: { color: '#dc2626', fontWeight: '600', fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '85%' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 16, color: '#1f2937' },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 8, marginTop: 12 },
  smallLabel: { fontSize: 12, color: '#6b7280', marginBottom: 4 },
  input: { backgroundColor: '#f9fafb', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, marginBottom: 12, borderWidth: 1, borderColor: '#e5e7eb' },
  row: { flexDirection: 'row', gap: 8 },
  segmentBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', alignItems: 'center' },
  segmentBtnActive: { backgroundColor: '#3b82f6', borderColor: '#3b82f6' },
  segmentBtnText: { fontSize: 13, color: '#6b7280' },
  segmentBtnTextActive: { color: '#fff', fontWeight: '600' },
  chipScroll: { marginBottom: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#f3f4f6', marginRight: 8 },
  chipActive: { backgroundColor: '#3b82f6' },
  chipText: { fontSize: 13, color: '#6b7280' },
  chipTextActive: { color: '#fff' },
  dateRow: { marginBottom: 8 },
  dateCol: { alignItems: 'center', marginBottom: 8 },
  dateInputField: { backgroundColor: '#f9fafb', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, borderWidth: 1, borderColor: '#e5e7eb', width: '100%', textAlign: 'center' },
  dateLabel: { fontSize: 12, color: '#6b7280', marginTop: 4 },
  partsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  partItem: { width: '48%', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#e5e7eb', backgroundColor: '#f9fafb' },
  partItemActive: { backgroundColor: '#dbeafe', borderColor: '#3b82f6' },
  partName: { fontSize: 12, color: '#374151' },
  partNameActive: { color: '#1d4ed8' },
  partPrice: { fontSize: 11, color: '#6b7280', marginTop: 2 },
  partPriceActive: { color: '#2563eb' },
  payBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: '#e5e7eb', alignItems: 'center' },
  payBtnActive: { backgroundColor: '#16a34a', borderColor: '#16a34a' },
  payBtnText: { fontSize: 12, color: '#6b7280' },
  payBtnTextActive: { color: '#fff', fontWeight: '600' },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 16 },
  cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', alignItems: 'center' },
  cancelBtnText: { color: '#6b7280', fontWeight: '600' },
  saveBtn: { flex: 1, paddingVertical: 14, borderRadius: 10, backgroundColor: '#3b82f6', alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: '600' },
  confirmOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  confirmBox: { backgroundColor: '#fff', borderRadius: 16, padding: 24, width: '85%', maxWidth: 340 },
  confirmTitle: { fontSize: 18, fontWeight: 'bold', color: '#1f2937', marginBottom: 12 },
  confirmText: { fontSize: 14, color: '#6b7280', marginBottom: 20 },
  confirmActions: { flexDirection: 'row', gap: 12 },
  confirmCancelBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', alignItems: 'center' },
  confirmCancelText: { color: '#6b7280', fontWeight: '600' },
  confirmDeleteBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, backgroundColor: '#dc2626', alignItems: 'center' },
  confirmDeleteText: { color: '#fff', fontWeight: '600' },
  labelSmall: { fontSize: 12, color: '#6b7280', marginBottom: 4 },
});
