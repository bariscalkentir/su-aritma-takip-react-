import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Modal, Alert, TextInput } from 'react-native';
import { useApp } from '../context/AppContext';
import { ServiceRequest } from '../types';
import { store } from '../store';

export default function ServiceScreen() {
  const { serviceRequests, customers, updateServiceRequests, refresh } = useApp();
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ customerId: '', subject: '', description: '', priority: 'orta' as ServiceRequest['priority'] });

  const openRequests = serviceRequests.filter(s => s.status !== 'kapandi' && s.status !== 'cozuldu').length;
  const newCount = serviceRequests.filter(s => s.status === 'yeni').length;
  const urgentCount = serviceRequests.filter(s => (s.priority === 'acil' || s.priority === 'yuksek') && s.status !== 'kapandi').length;

  const updateStatus = async (id: string, status: ServiceRequest['status']) => {
    const updated = serviceRequests.map(s => s.id === id ? { ...s, status } : s);
    await store.saveServiceRequests(updated);
    updateServiceRequests(updated);
    await refresh();
  };

  const createRequest = async () => {
    if (!form.customerId || !form.subject) {
      Alert.alert('Hata', 'Müşteri ve konu gerekli!');
      return;
    }
    const updated = [...serviceRequests, { id: 'sr' + Date.now(), ...form, status: 'yeni' as const, createdAt: new Date().toISOString().split('T')[0] }];
    await store.saveServiceRequests(updated);
    updateServiceRequests(updated);
    await refresh();
    setShowNew(false);
    setForm({ customerId: '', subject: '', description: '', priority: 'orta' });
  };

  const priorityLabel = (p: string) => ({ dusuk: 'Düşük', orta: 'Orta', yuksek: 'Yüksek', acil: 'Acil' }[p] || p);
  const priorityColor = (p: string) => ({ dusuk: '#6b7280', orta: '#2563eb', yuksek: '#d97706', acil: '#dc2626' }[p] || '#6b7280');
  const statusLabel = (s: string) => ({ yeni: 'Yeni', atandi: 'Atandı', devam_ediyor: 'Devam', cozuldu: 'Çözüldü', kapandi: 'Kapandı' }[s] || s);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Servis</Text>
        <Text style={styles.subtitle}>{openRequests} açık talep</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statBox, { backgroundColor: '#dbeafe' }]}>
          <Text style={[styles.statValue, { color: '#2563eb' }]}>{newCount}</Text>
          <Text style={styles.statLabel}>Yeni</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: '#fef3c7' }]}>
          <Text style={[styles.statValue, { color: '#d97706' }]}>{serviceRequests.filter(s => s.status === 'devam_ediyor').length}</Text>
          <Text style={styles.statLabel}>İşlemde</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: '#fee2e2' }]}>
          <Text style={[styles.statValue, { color: '#dc2626' }]}>{urgentCount}</Text>
          <Text style={styles.statLabel}>Acil</Text>
        </View>
      </View>

      <ScrollView style={styles.list}>
        {serviceRequests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(sr => {
          const c = customers.find(x => x.id === sr.customerId);
          return (
            <View key={sr.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={[styles.priorityDot, { backgroundColor: priorityColor(sr.priority) }]} />
                <View style={styles.cardInfo}>
                  <Text style={styles.cardSubject}>{sr.subject}</Text>
                  <Text style={styles.cardCustomer}>{c?.name || 'Bilinmiyor'}</Text>
                </View>
                <View style={styles.badge}>
                  <Text style={[styles.badgeText, { color: priorityColor(sr.priority) }]}>{priorityLabel(sr.priority)}</Text>
                </View>
              </View>
              {sr.description && <Text style={styles.cardDesc}>{sr.description}</Text>}
              <View style={styles.actions}>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>{statusLabel(sr.status)}</Text>
                </View>
                {sr.status === 'yeni' && (
                  <TouchableOpacity style={styles.startBtn} onPress={() => updateStatus(sr.id, 'devam_ediyor')}>
                    <Text style={styles.startBtnText}>Başla</Text>
                  </TouchableOpacity>
                )}
                {(sr.status === 'devam_ediyor' || sr.status === 'atandi') && (
                  <TouchableOpacity style={styles.resolveBtn} onPress={() => updateStatus(sr.id, 'cozuldu')}>
                    <Text style={styles.resolveBtnText}>Çöz</Text>
                  </TouchableOpacity>
                )}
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
            <Text style={styles.modalTitle}>Yeni Servis Talebi</Text>
            <Text style={styles.label}>Müşteri *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
              {customers.map(c => (
                <TouchableOpacity key={c.id} style={[styles.chip, form.customerId === c.id && styles.chipActive]} onPress={() => setForm({ ...form, customerId: c.id })}>
                  <Text style={[styles.chipText, form.customerId === c.id && styles.chipTextActive]}>{c.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TextInput style={styles.input} placeholder="Konu *" value={form.subject} onChangeText={t => setForm({ ...form, subject: t })} />
            <TextInput style={[styles.input, { height: 80 }]} placeholder="Açıklama" value={form.description} onChangeText={t => setForm({ ...form, description: t })} multiline />
            <Text style={styles.label}>Öncelik</Text>
            <View style={styles.priorityRow}>
              {['dusuk', 'orta', 'yuksek', 'acil'].map(p => (
                <TouchableOpacity key={p} style={[styles.priorityBtn, form.priority === p && { backgroundColor: priorityColor(p) }]} onPress={() => setForm({ ...form, priority: p as ServiceRequest['priority'] })}>
                  <Text style={[styles.priorityBtnText, form.priority === p && { color: '#fff' }]}>{priorityLabel(p)}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowNew(false)}><Text style={styles.cancelBtnText}>İptal</Text></TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={createRequest}><Text style={styles.saveBtnText}>Oluştur</Text></TouchableOpacity>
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
  statsRow: { flexDirection: 'row', padding: 16, gap: 12 },
  statBox: { flex: 1, padding: 16, borderRadius: 12, alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: 'bold' },
  statLabel: { fontSize: 12, color: '#6b7280', marginTop: 4 },
  list: { flex: 1, padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  priorityDot: { width: 12, height: 12, borderRadius: 6 },
  cardInfo: { flex: 1, marginLeft: 12 },
  cardSubject: { fontSize: 15, fontWeight: '600', color: '#1f2937' },
  cardCustomer: { fontSize: 13, color: '#6b7280', marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, backgroundColor: '#f3f4f6' },
  badgeText: { fontSize: 12, fontWeight: '600' },
  cardDesc: { fontSize: 13, color: '#6b7280', marginTop: 8 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  statusBadge: { backgroundColor: '#f3f4f6', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  statusText: { fontSize: 12, color: '#6b7280', fontWeight: '500' },
  startBtn: { backgroundColor: '#2563eb', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  startBtnText: { color: '#fff', fontWeight: '600' },
  resolveBtn: { backgroundColor: '#16a34a', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  resolveBtnText: { color: '#fff', fontWeight: '600' },
  fab: { position: 'absolute', right: 20, bottom: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: '#f43f5e', justifyContent: 'center', alignItems: 'center', elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4 },
  fabText: { color: '#fff', fontSize: 28, fontWeight: '300' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '85%' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 16, color: '#1f2937' },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 8 },
  chipRow: { marginBottom: 16 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#f3f4f6', marginRight: 8 },
  chipActive: { backgroundColor: '#f43f5e' },
  chipText: { fontSize: 13, color: '#6b7280' },
  chipTextActive: { color: '#fff' },
  input: { backgroundColor: '#f9fafb', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, marginBottom: 12, borderWidth: 1, borderColor: '#e5e7eb' },
  priorityRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  priorityBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', alignItems: 'center' },
  priorityBtnText: { fontSize: 11, color: '#6b7280', fontWeight: '500' },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', alignItems: 'center' },
  cancelBtnText: { color: '#6b7280', fontWeight: '600' },
  saveBtn: { flex: 1, paddingVertical: 14, borderRadius: 10, backgroundColor: '#f43f5e', alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: '600' },
});
