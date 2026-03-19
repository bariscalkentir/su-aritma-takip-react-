import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Modal, Alert, TextInput } from 'react-native';
import { useApp } from '../context/AppContext';
import { Finance } from '../types';
import { store } from '../store';

export default function FinanceScreen() {
  const { finances, payments, updateFinances, refresh } = useApp();
  const [showNew, setShowNew] = useState(false);
  const [typeFilter, setTypeFilter] = useState('');
  const [form, setForm] = useState({ type: 'gelir' as Finance['type'], category: '', amount: 0, description: '', date: new Date().toISOString().split('T')[0] });

  const filtered = finances.filter(f => !typeFilter || f.type === typeFilter).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const totalGelir = finances.filter(f => f.type === 'gelir').reduce((s, f) => s + f.amount, 0);
  const totalGider = finances.filter(f => f.type === 'gider').reduce((s, f) => s + f.amount, 0);
  const net = totalGelir - totalGider;
  const pendingPayments = payments.filter(p => p.status === 'bekliyor').length;

  const createFinance = async () => {
    if (!form.category || !form.amount) {
      Alert.alert('Hata', 'Kategori ve tutar gerekli!');
      return;
    }
    const updated = [...finances, { ...form, id: 'f' + Date.now(), createdAt: new Date().toISOString().split('T')[0] }];
    await store.saveFinances(updated);
    updateFinances(updated);
    await refresh();
    setShowNew(false);
    setForm({ type: 'gelir', category: '', amount: 0, description: '', date: new Date().toISOString().split('T')[0] });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Finans</Text>
        <Text style={styles.subtitle}>Gelir-gider takibi</Text>
      </View>

      <View style={styles.summaryRow}>
        <View style={[styles.summaryBox, { backgroundColor: '#16a34a' }]}>
          <Text style={styles.summaryLabel}>Gelir</Text>
          <Text style={styles.summaryValue}>₺{totalGelir.toLocaleString('tr-TR')}</Text>
        </View>
        <View style={[styles.summaryBox, { backgroundColor: '#dc2626' }]}>
          <Text style={styles.summaryLabel}>Gider</Text>
          <Text style={styles.summaryValue}>₺{totalGider.toLocaleString('tr-TR')}</Text>
        </View>
      </View>
      <View style={styles.netRow}>
        <View style={[styles.netBox, { backgroundColor: net >= 0 ? '#16a34a' : '#dc2626' }]}>
          <Text style={styles.netLabel}>Net Kar/Zarar</Text>
          <Text style={styles.netValue}>₺{net.toLocaleString('tr-TR')}</Text>
        </View>
        <View style={styles.pendingBox}>
          <Text style={styles.pendingValue}>{pendingPayments}</Text>
          <Text style={styles.pendingLabel}>Bekleyen Ödeme</Text>
        </View>
      </View>

      <View style={styles.tabs}>
        {['', 'gelir', 'gider'].map(t => (
          <TouchableOpacity key={t} style={[styles.tab, typeFilter === t && styles.tabActive]} onPress={() => setTypeFilter(t)}>
            <Text style={[styles.tabText, typeFilter === t && styles.tabTextActive]}>{t === '' ? 'Tümü' : t === 'gelir' ? 'Gelir' : 'Gider'}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.list}>
        {filtered.map(f => (
          <View key={f.id} style={styles.card}>
            <View style={styles.iconBox}>
              <Text style={styles.icon}>{f.type === 'gelir' ? '↑' : '↓'}</Text>
            </View>
            <View style={styles.cardInfo}>
              <Text style={styles.cardDesc}>{f.description || f.category}</Text>
              <Text style={styles.cardDate}>{new Date(f.date).toLocaleDateString('tr-TR')}</Text>
            </View>
            <Text style={[styles.cardAmount, { color: f.type === 'gelir' ? '#16a34a' : '#dc2626' }]}>
              {f.type === 'gelir' ? '+' : '-'}₺{f.amount.toLocaleString('tr-TR')}
            </Text>
          </View>
        ))}
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => setShowNew(true)}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal visible={showNew} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Yeni Kayıt</Text>
            <View style={styles.typeRow}>
              <TouchableOpacity style={[styles.typeBtn, form.type === 'gelir' && styles.typeBtnActive]} onPress={() => setForm({ ...form, type: 'gelir' })}>
                <Text style={[styles.typeBtnText, form.type === 'gelir' && styles.typeBtnTextActive]}>↑ Gelir</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.typeBtn, form.type === 'gider' && styles.typeBtnGider]} onPress={() => setForm({ ...form, type: 'gider' })}>
                <Text style={[styles.typeBtnText, form.type === 'gider' && styles.typeBtnTextGider]}>↓ Gider</Text>
              </TouchableOpacity>
            </View>
            <TextInput style={styles.input} placeholder="Kategori" value={form.category} onChangeText={t => setForm({ ...form, category: t })} />
            <TextInput style={styles.input} placeholder="Tutar" value={form.amount > 0 ? String(form.amount) : ''} onChangeText={t => setForm({ ...form, amount: Number(t) || 0 })} keyboardType="numeric" />
            <TextInput style={styles.input} placeholder="Açıklama" value={form.description} onChangeText={t => setForm({ ...form, description: t })} />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowNew(false)}><Text style={styles.cancelBtnText}>İptal</Text></TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={createFinance}><Text style={styles.saveBtnText}>Kaydet</Text></TouchableOpacity>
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
  summaryLabel: { fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  summaryValue: { fontSize: 18, fontWeight: 'bold', color: '#fff', marginTop: 4 },
  netRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 12, marginBottom: 16 },
  netBox: { flex: 1, padding: 16, borderRadius: 12 },
  netLabel: { fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  netValue: { fontSize: 18, fontWeight: 'bold', color: '#fff', marginTop: 4 },
  pendingBox: { flex: 1, padding: 16, borderRadius: 12, backgroundColor: '#fef3c7', alignItems: 'center', justifyContent: 'center' },
  pendingValue: { fontSize: 24, fontWeight: 'bold', color: '#d97706' },
  pendingLabel: { fontSize: 11, color: '#92400e', marginTop: 2 },
  tabs: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 12 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 10, backgroundColor: '#fff', alignItems: 'center', borderWidth: 1, borderColor: '#e5e7eb' },
  tabActive: { backgroundColor: '#16a34a', borderColor: '#16a34a' },
  tabText: { fontSize: 13, color: '#6b7280', fontWeight: '500' },
  tabTextActive: { color: '#fff' },
  list: { flex: 1, paddingHorizontal: 16 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 8 },
  iconBox: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#f3f4f6', justifyContent: 'center', alignItems: 'center' },
  icon: { fontSize: 18, fontWeight: 'bold' },
  cardInfo: { flex: 1, marginLeft: 12 },
  cardDesc: { fontSize: 14, fontWeight: '500', color: '#1f2937' },
  cardDate: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  cardAmount: { fontSize: 16, fontWeight: 'bold' },
  fab: { position: 'absolute', right: 20, bottom: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: '#16a34a', justifyContent: 'center', alignItems: 'center', elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4 },
  fabText: { color: '#fff', fontSize: 28, fontWeight: '300' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 16, color: '#1f2937' },
  typeRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  typeBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', alignItems: 'center' },
  typeBtnActive: { backgroundColor: '#16a34a', borderColor: '#16a34a' },
  typeBtnGider: { backgroundColor: '#dc2626', borderColor: '#dc2626' },
  typeBtnText: { fontSize: 14, color: '#6b7280', fontWeight: '500' },
  typeBtnTextActive: { color: '#fff' },
  typeBtnTextGider: { color: '#fff' },
  input: { backgroundColor: '#f9fafb', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, marginBottom: 12, borderWidth: 1, borderColor: '#e5e7eb' },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', alignItems: 'center' },
  cancelBtnText: { color: '#6b7280', fontWeight: '600' },
  saveBtn: { flex: 1, paddingVertical: 14, borderRadius: 10, backgroundColor: '#16a34a', alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: '600' },
});
