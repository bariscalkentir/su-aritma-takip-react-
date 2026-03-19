import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Modal, Alert, TextInput } from 'react-native';
import { useApp } from '../context/AppContext';
import { Sale } from '../types';
import { store } from '../store';

export default function SalesScreen() {
  const { sales, customers, products, updateSales, updateFinances, updatePayments, refresh } = useApp();
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ customerId: '', productId: '', quantity: 1, price: 0, discount: 0, paymentType: 'nakit' as Sale['paymentType'] });

  const totalSales = sales.reduce((s, x) => s + x.totalAmount, 0);
  const totalCollected = sales.reduce((s, x) => s + x.paidAmount, 0);

  const createSale = async () => {
    if (!form.customerId || !form.productId) {
      Alert.alert('Hata', 'Müşteri ve ürün gerekli!');
      return;
    }
    const prod = products.find(p => p.id === form.productId);
    const price = form.price || prod?.price || 0;
    const total = price * form.quantity - form.discount;
    const isPesin = form.paymentType === 'nakit';

    const saleData: Sale = {
      id: 's' + Date.now(), customerId: form.customerId,
      items: [{ productId: form.productId, quantity: form.quantity, price, discount: form.discount }],
      totalAmount: total, paidAmount: isPesin ? total : 0, paymentType: form.paymentType,
      status: 'onaylandi', receiptNo: `MKB-${new Date().getFullYear()}-${(sales.length + 1).toString().padStart(3, '0')}`,
      notes: '', createdAt: new Date().toISOString().split('T')[0]
    };

    const updatedSales = [...sales, saleData];
    await store.saveSales(updatedSales);
    updateSales(updatedSales);

    const allFinances = await store.getFinances();
    await store.saveFinances([...allFinances, { id: 'f' + Date.now(), type: 'gelir' as const, category: 'Satış', amount: total, description: `${customers.find(c => c.id === form.customerId)?.name} - ${prod?.name}`, date: new Date().toISOString().split('T')[0], createdAt: new Date().toISOString().split('T')[0] }]);
    updateFinances(await store.getFinances());

    if (isPesin) {
      const allPayments = await store.getPayments();
      await store.savePayments([...allPayments, { id: 'pay' + Date.now(), customerId: form.customerId, saleId: saleData.id, amount: total, type: 'tahsilat' as const, method: 'nakit' as const, date: new Date().toISOString().split('T')[0], status: 'odendi' as const, notes: 'Peşin ödeme', createdAt: new Date().toISOString().split('T')[0] }]);
      updatePayments(await store.getPayments());
    }

    setShowNew(false);
    setForm({ customerId: '', productId: '', quantity: 1, price: 0, discount: 0, paymentType: 'nakit' });
    await refresh();
    Alert.alert('Başarılı', 'Satış oluşturuldu!');
  };

  const payLabel = (s: string) => ({ nakit: 'Nakit', taksit: 'Taksit', havale: 'Havale', kredi_karti: 'Kredi Kartı' }[s] || s);
  const statusLabel = (s: string) => ({ bekliyor: 'Bekliyor', onaylandi: 'Onaylandı', teslim_edildi: 'Teslim Edildi', iptal: 'İptal' }[s] || s);
  const statusColor = (s: string) => ({ bekliyor: '#d97706', onaylandi: '#2563eb', teslim_edildi: '#16a34a', iptal: '#dc2626' }[s] || '#6b7280');

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Satışlar</Text>
        <Text style={styles.subtitle}>{sales.length} satış kaydı</Text>
      </View>

      <View style={styles.summaryRow}>
        <View style={[styles.summaryBox, { backgroundColor: '#8b5cf6' }]}>
          <Text style={styles.summaryLabel}>Toplam</Text>
          <Text style={styles.summaryValue}>₺{totalSales.toLocaleString('tr-TR')}</Text>
        </View>
        <View style={[styles.summaryBox, { backgroundColor: '#16a34a' }]}>
          <Text style={styles.summaryLabel}>Tahsil Edilen</Text>
          <Text style={styles.summaryValue}>₺{totalCollected.toLocaleString('tr-TR')}</Text>
        </View>
        <View style={[styles.summaryBox, { backgroundColor: '#f59e0b' }]}>
          <Text style={styles.summaryLabel}>Kalan</Text>
          <Text style={styles.summaryValue}>₺{(totalSales - totalCollected).toLocaleString('tr-TR')}</Text>
        </View>
      </View>

      <ScrollView style={styles.list}>
        {sales.map(s => {
          const c = customers.find(x => x.id === s.customerId);
          return (
            <View key={s.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{c?.name?.charAt(0) || '?'}</Text>
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardName}>{c?.name || 'Bilinmiyor'}</Text>
                  <Text style={styles.cardMeta}>#{s.receiptNo} • {new Date(s.createdAt).toLocaleDateString('tr-TR')}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: statusColor(s.status) + '20' }]}>
                  <Text style={[styles.statusText, { color: statusColor(s.status) }]}>{statusLabel(s.status)}</Text>
                </View>
              </View>
              <View style={styles.priceRow}>
                <Text style={styles.totalAmount}>₺{s.totalAmount.toLocaleString('tr-TR')}</Text>
                <Text style={styles.paidAmount}>₺{s.paidAmount.toLocaleString('tr-TR')} ödendi</Text>
              </View>
              <View style={styles.payTypeBadge}>
                <Text style={styles.payTypeText}>{payLabel(s.paymentType)}</Text>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => setShowNew(true)}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal visible={showNew} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Yeni Satış</Text>
            <ScrollView>
              <Text style={styles.label}>Müşteri *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
                {customers.map(c => (
                  <TouchableOpacity key={c.id} style={[styles.chip, form.customerId === c.id && styles.chipActive]} onPress={() => setForm({ ...form, customerId: c.id })}>
                    <Text style={[styles.chipText, form.customerId === c.id && styles.chipTextActive]}>{c.name}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <Text style={styles.label}>Ürün *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
                {products.map(p => (
                  <TouchableOpacity key={p.id} style={[styles.chip, form.productId === p.id && styles.chipActive]} onPress={() => setForm({ ...form, productId: p.id, price: p.price })}>
                    <Text style={[styles.chipText, form.productId === p.id && styles.chipTextActive]}>{p.name}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <View style={styles.row}>
                <TextInput style={[styles.input, { flex: 1 }]} placeholder="Adet" value={String(form.quantity)} onChangeText={t => setForm({ ...form, quantity: Number(t) || 1 })} keyboardType="numeric" />
                <TextInput style={[styles.input, { flex: 1 }]} placeholder="Fiyat" value={form.price > 0 ? String(form.price) : ''} onChangeText={t => setForm({ ...form, price: Number(t) || 0 })} keyboardType="numeric" />
                <TextInput style={[styles.input, { flex: 1 }]} placeholder="İndirim" value={form.discount > 0 ? String(form.discount) : ''} onChangeText={t => setForm({ ...form, discount: Number(t) || 0 })} keyboardType="numeric" />
              </View>
              <Text style={styles.label}>Ödeme Tipi</Text>
              <View style={styles.row}>
                {['nakit', 'taksit', 'havale'].map(t => (
                  <TouchableOpacity key={t} style={[styles.payBtn, form.paymentType === t && styles.payBtnActive]} onPress={() => setForm({ ...form, paymentType: t as Sale['paymentType'] })}>
                    <Text style={[styles.payBtnText, form.paymentType === t && styles.payBtnTextActive]}>{payLabel(t)}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={styles.totalBox}>
                <Text style={styles.totalLabel}>Toplam:</Text>
                <Text style={styles.totalValue}>₺{((form.price || 0) * form.quantity - form.discount).toLocaleString('tr-TR')}</Text>
              </View>
            </ScrollView>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowNew(false)}><Text style={styles.cancelBtnText}>İptal</Text></TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={createSale}><Text style={styles.saveBtnText}>Oluştur</Text></TouchableOpacity>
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
  title: { fontSize: 24, fontWeight: 'bold', color: '#1f2937' },
  subtitle: { fontSize: 14, color: '#6b7280', marginTop: 4 },
  summaryRow: { flexDirection: 'row', padding: 16, gap: 12 },
  summaryBox: { flex: 1, padding: 16, borderRadius: 12 },
  summaryLabel: { fontSize: 11, color: 'rgba(255,255,255,0.8)' },
  summaryValue: { fontSize: 16, fontWeight: 'bold', color: '#fff', marginTop: 4 },
  list: { flex: 1, padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#8b5cf6', justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
  cardInfo: { flex: 1, marginLeft: 12 },
  cardName: { fontSize: 15, fontWeight: '600', color: '#1f2937' },
  cardMeta: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 12, fontWeight: '600' },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  totalAmount: { fontSize: 18, fontWeight: 'bold', color: '#1f2937' },
  paidAmount: { fontSize: 13, color: '#16a34a' },
  payTypeBadge: { backgroundColor: '#f3f4f6', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, alignSelf: 'flex-start', marginTop: 8 },
  payTypeText: { fontSize: 12, color: '#6b7280' },
  fab: { position: 'absolute', right: 20, bottom: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: '#8b5cf6', justifyContent: 'center', alignItems: 'center', elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4 },
  fabText: { color: '#fff', fontSize: 28, fontWeight: '300' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '85%' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 16, color: '#1f2937' },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 8 },
  chipRow: { marginBottom: 16 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#f3f4f6', marginRight: 8 },
  chipActive: { backgroundColor: '#8b5cf6' },
  chipText: { fontSize: 13, color: '#6b7280' },
  chipTextActive: { color: '#fff' },
  row: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  input: { backgroundColor: '#f9fafb', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, borderWidth: 1, borderColor: '#e5e7eb', flex: 1 },
  payBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', alignItems: 'center' },
  payBtnActive: { backgroundColor: '#8b5cf6', borderColor: '#8b5cf6' },
  payBtnText: { fontSize: 12, color: '#6b7280' },
  payBtnTextActive: { color: '#fff', fontWeight: '600' },
  totalBox: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f3f4f6', padding: 16, borderRadius: 12, marginTop: 8 },
  totalLabel: { fontSize: 16, fontWeight: '600', color: '#374151' },
  totalValue: { fontSize: 20, fontWeight: 'bold', color: '#8b5cf6' },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 16 },
  cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', alignItems: 'center' },
  cancelBtnText: { color: '#6b7280', fontWeight: '600' },
  saveBtn: { flex: 1, paddingVertical: 14, borderRadius: 10, backgroundColor: '#8b5cf6', alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: '600' },
});
