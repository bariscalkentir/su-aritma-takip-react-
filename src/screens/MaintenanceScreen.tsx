import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Modal, Alert, TextInput } from 'react-native';
import { useApp } from '../context/AppContext';
import { Maintenance } from '../types';
import { store } from '../store';

interface PartUsed {
  productId: string;
  quantity: number;
  price: number;
}

export default function MaintenanceScreen() {
  const { maintenances, customers, products, users, updateMaintenances, refresh } = useApp();
  const [tab, setTab] = useState<'all' | 'upcoming' | 'completed'>('all');
  const [showNew, setShowNew] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [viewMaint, setViewMaint] = useState<Maintenance | null>(null);
  const [editMaint, setEditMaint] = useState<Maintenance | null>(null);
  const [form, setForm] = useState({ customerId: '', deviceId: '', type: 'periyodik' as Maintenance['type'], scheduledDate: '', notes: '' });
  const [completeForm, setCompleteForm] = useState({
    nextMonths: 6,
    description: '',
    partsUsed: [] as PartUsed[]
  });
  const [editForm, setEditForm] = useState({
    description: '',
    notes: '',
    totalCost: 0
  });

  const today = new Date();
  const filtered = maintenances.filter(m => {
    if (tab === 'upcoming') return m.status !== 'tamamlandi' && m.status !== 'iptal';
    if (tab === 'completed') return m.status === 'tamamlandi';
    return true;
  }).sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime());

  const filtersAndParts = products.filter(p => p.category === 'filtre' || p.category === 'yedek_parca' || p.category === 'aksesuar');

  const getBadge = (m: Maintenance) => {
    if (m.status === 'tamamlandi') return { text: 'Tamamlandı', color: '#16a34a', bg: '#dcfce7' };
    const diff = (new Date(m.scheduledDate).getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
    if (diff < 0) return { text: `${Math.abs(Math.ceil(diff))} gün gecikmiş`, color: '#dc2626', bg: '#fee2e2' };
    if (diff <= 7) return { text: `${Math.ceil(diff)} gün kaldı`, color: '#d97706', bg: '#fef3c7' };
    return { text: `${Math.ceil(diff)} gün`, color: '#2563eb', bg: '#dbeafe' };
  };

  const openCompleteModal = (id: string) => {
    setCompletingId(id);
    setCompleteForm({ nextMonths: 6, description: '', partsUsed: [] });
    setShowComplete(true);
  };

  const togglePart = (productId: string) => {
    const existing = completeForm.partsUsed.find(p => p.productId === productId);
    if (existing) {
      setCompleteForm({
        ...completeForm,
        partsUsed: completeForm.partsUsed.filter(p => p.productId !== productId)
      });
    } else {
      const prod = products.find(p => p.id === productId);
      if (prod) {
        setCompleteForm({
          ...completeForm,
          partsUsed: [...completeForm.partsUsed, { productId, quantity: 1, price: prod.price }]
        });
      }
    }
  };

  const updatePartQuantity = (productId: string, quantity: number) => {
    setCompleteForm({
      ...completeForm,
      partsUsed: completeForm.partsUsed.map(p => 
        p.productId === productId ? { ...p, quantity: Math.max(1, quantity) } : p
      )
    });
  };

  const completeMaint = async () => {
    if (!completingId) return;
    const m = maintenances.find(x => x.id === completingId);
    if (!m) return;

    const nextDate = new Date();
    nextDate.setMonth(nextDate.getMonth() + completeForm.nextMonths);

    const totalCost = completeForm.partsUsed.reduce((sum, p) => sum + (p.price * p.quantity), 0);

    const updated = maintenances.map(x => x.id === completingId ? {
      ...x,
      status: 'tamamlandi' as const,
      completedDate: new Date().toISOString().split('T')[0],
      nextMaintenanceDate: nextDate.toISOString().split('T')[0],
      description: completeForm.description,
      partsUsed: completeForm.partsUsed,
      totalCost
    } : x);

    await store.saveMaintenances(updated);
    updateMaintenances(updated);
    await refresh();
    setShowComplete(false);
    Alert.alert('Başarılı', `Bakım tamamlandı!\nSonraki bakım: ${nextDate.toLocaleDateString('tr-TR')}\nToplam maliyet: ₺${totalCost.toLocaleString('tr-TR')}`);
  };

  const createMaint = async () => {
    if (!form.customerId || !form.scheduledDate) {
      Alert.alert('Hata', 'Müşteri ve tarih gerekli!');
      return;
    }
    const updated = [...maintenances, {
      id: 'm' + Date.now(), customerId: form.customerId, deviceId: form.deviceId,
      type: form.type, status: 'bekliyor' as const, scheduledDate: form.scheduledDate,
      technicianId: '', notes: form.notes, partsUsed: [], totalCost: 0,
      createdAt: new Date().toISOString().split('T')[0]
    }];
    await store.saveMaintenances(updated);
    updateMaintenances(updated);
    await refresh();
    setShowNew(false);
    setForm({ customerId: '', deviceId: '', type: 'periyodik', scheduledDate: '', notes: '' });
  };

  const pendingCount = maintenances.filter(m => m.status !== 'tamamlandi' && m.status !== 'iptal').length;
  const overdueCount = maintenances.filter(m => m.status !== 'tamamlandi' && new Date(m.scheduledDate) < today).length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Bakım</Text>
        <Text style={styles.subtitle}>{pendingCount} bekleyen, {overdueCount} gecikmiş</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statBox, { backgroundColor: '#fee2e2' }]}>
          <Text style={[styles.statValue, { color: '#dc2626' }]}>{overdueCount}</Text>
          <Text style={styles.statLabel}>Gecikmiş</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: '#fef3c7' }]}>
          <Text style={[styles.statValue, { color: '#d97706' }]}>{pendingCount}</Text>
          <Text style={styles.statLabel}>Bekleyen</Text>
        </View>
      </View>

      <View style={styles.tabs}>
        {[['all', 'Tümü'], ['upcoming', 'Bekleyen'], ['completed', 'Tamamlanan']].map(([key, label]) => (
          <TouchableOpacity key={key} style={[styles.tab, tab === key && styles.tabActive]} onPress={() => setTab(key as typeof tab)}>
            <Text style={[styles.tabText, tab === key && styles.tabTextActive]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.list}>
        {filtered.map(m => {
          const c = customers.find(x => x.id === m.customerId);
          const badge = getBadge(m);
          return (
            <View key={m.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{c?.name?.charAt(0) || '?'}</Text>
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardName}>{c?.name || 'Bilinmiyor'}</Text>
                  <Text style={styles.cardDate}>{new Date(m.scheduledDate).toLocaleDateString('tr-TR')}</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: badge.bg }]}>
                  <Text style={[styles.badgeText, { color: badge.color }]}>{badge.text}</Text>
                </View>
              </View>
              {m.notes && <Text style={styles.cardNotes}>{m.notes}</Text>}
              <View style={styles.typeRow}>
                <View style={[styles.typeBadge, { backgroundColor: m.type === 'periyodik' ? '#dbeafe' : m.type === 'ariza' ? '#fee2e2' : '#dcfce7' }]}>
                  <Text style={[styles.typeText, { color: m.type === 'periyodik' ? '#2563eb' : m.type === 'ariza' ? '#dc2626' : '#16a34a' }]}>
                    {m.type === 'periyodik' ? 'Periyodik' : m.type === 'ariza' ? 'Arıza' : 'Kurulum'}
                  </Text>
                </View>
              </View>
              {m.partsUsed && m.partsUsed.length > 0 && (
                <View style={styles.partsRow}>
                  <Text style={styles.partsLabel}>Değişen Parçalar:</Text>
                  <Text style={styles.partsText}>
                    {m.partsUsed.map(p => {
                      const prod = products.find(pr => pr.id === p.productId);
                      return `${prod?.name} (${p.quantity})`;
                    }).join(', ')}
                  </Text>
                </View>
              )}
              {m.totalCost > 0 && (
                <Text style={styles.costText}>Maliyet: ₺{m.totalCost.toLocaleString('tr-TR')}</Text>
              )}
              <View style={styles.actionRow}>
                {m.status === 'tamamlandi' && (
                  <>
                    <TouchableOpacity style={styles.viewBtn} onPress={() => setViewMaint(m)}>
                      <Text style={styles.viewBtnText}>Detay</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.editBtn} onPress={() => {
                      setEditMaint(m);
                      setEditForm({ description: m.description || '', notes: m.notes || '', totalCost: m.totalCost });
                    }}>
                      <Text style={styles.editBtnText}>Düzenle</Text>
                    </TouchableOpacity>
                  </>
                )}
                {m.status !== 'tamamlandi' && (
                  <TouchableOpacity style={styles.completeBtn} onPress={() => openCompleteModal(m.id)}>
                    <Text style={styles.completeBtnText}>Tamamla</Text>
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

      <Modal visible={showComplete} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '90%' }]}>
            <Text style={styles.modalTitle}>Bakımı Tamamla</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              
              <Text style={styles.label}>Sonraki Bakım (Ay)</Text>
              <View style={styles.monthRow}>
                {[3, 6, 12].map(m => (
                  <TouchableOpacity
                    key={m}
                    style={[styles.monthBtn, completeForm.nextMonths === m && styles.monthBtnActive]}
                    onPress={() => setCompleteForm({ ...completeForm, nextMonths: m })}
                  >
                    <Text style={[styles.monthBtnText, completeForm.nextMonths === m && styles.monthBtnTextActive]}>
                      {m} Ay
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Kullanılan Parçalar</Text>
              <View style={styles.partsGrid}>
                {filtersAndParts.map(p => {
                  const isSelected = completeForm.partsUsed.some(part => part.productId === p.id);
                  return (
                    <TouchableOpacity
                      key={p.id}
                      style={[styles.partItem, isSelected && styles.partItemActive]}
                      onPress={() => togglePart(p.id)}
                    >
                      <Text style={[styles.partName, isSelected && styles.partNameActive]} numberOfLines={2}>
                        {p.name}
                      </Text>
                      <Text style={[styles.partPrice, isSelected && styles.partPriceActive]}>
                        ₺{p.price}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {completeForm.partsUsed.length > 0 && (
                <View style={styles.selectedParts}>
                  <Text style={styles.selectedTitle}>Seçilen Parçalar:</Text>
                  {completeForm.partsUsed.map(part => {
                    const prod = products.find(p => p.id === part.productId);
                    return (
                      <View key={part.productId} style={styles.selectedRow}>
                        <Text style={styles.selectedName}>{prod?.name}</Text>
                        <View style={styles.qtyControl}>
                          <TouchableOpacity
                            style={styles.qtyBtn}
                            onPress={() => updatePartQuantity(part.productId, part.quantity - 1)}
                          >
                            <Text style={styles.qtyBtnText}>-</Text>
                          </TouchableOpacity>
                          <Text style={styles.qtyText}>{part.quantity}</Text>
                          <TouchableOpacity
                            style={styles.qtyBtn}
                            onPress={() => updatePartQuantity(part.productId, part.quantity + 1)}
                          >
                            <Text style={styles.qtyBtnText}>+</Text>
                          </TouchableOpacity>
                        </View>
                        <Text style={styles.selectedTotal}>₺{(part.price * part.quantity).toLocaleString('tr-TR')}</Text>
                      </View>
                    );
                  })}
                  <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Toplam:</Text>
                    <Text style={styles.totalValue}>
                      ₺{completeForm.partsUsed.reduce((s, p) => s + (p.price * p.quantity), 0).toLocaleString('tr-TR')}
                    </Text>
                  </View>
                </View>
              )}

              <Text style={styles.label}>Açıklama</Text>
              <TextInput
                style={[styles.input, { height: 80 }]}
                placeholder="Bakım açıklaması yazın..."
                value={completeForm.description}
                onChangeText={t => setCompleteForm({ ...completeForm, description: t })}
                multiline
              />
            </ScrollView>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowComplete(false)}>
                <Text style={styles.cancelBtnText}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={completeMaint}>
                <Text style={styles.saveBtnText}>Tamamla</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showNew} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Yeni Bakım</Text>
            <ScrollView>
              <Text style={styles.label}>Müşteri *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
                {customers.map(c => (
                  <TouchableOpacity key={c.id} style={[styles.chip, form.customerId === c.id && styles.chipActive]} onPress={() => setForm({ ...form, customerId: c.id })}>
                    <Text style={[styles.chipText, form.customerId === c.id && styles.chipTextActive]}>{c.name}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <Text style={styles.label}>Tip</Text>
              <View style={styles.row}>
                {['periyodik', 'ariza', 'kurulum'].map(t => (
                  <TouchableOpacity key={t} style={[styles.typeBtn, form.type === t && styles.typeBtnActive]} onPress={() => setForm({ ...form, type: t as Maintenance['type'] })}>
                    <Text style={[styles.typeBtnText, form.type === t && styles.typeBtnTextActive]}>{t === 'periyodik' ? 'Periyodik' : t === 'ariza' ? 'Arıza' : 'Kurulum'}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.label}>Tarih</Text>
              <TextInput style={styles.input} placeholder="2024-01-15" value={form.scheduledDate} onChangeText={t => setForm({ ...form, scheduledDate: t })} />
              <TextInput style={[styles.input, { height: 80 }]} placeholder="Notlar" value={form.notes} onChangeText={t => setForm({ ...form, notes: t })} multiline />
            </ScrollView>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowNew(false)}><Text style={styles.cancelBtnText}>İptal</Text></TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={createMaint}><Text style={styles.saveBtnText}>Oluştur</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={!!viewMaint} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Bakım Detayı</Text>
            {viewMaint && (
              <ScrollView>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Müşteri</Text>
                  <Text style={styles.detailValue}>{customers.find(c => c.id === viewMaint.customerId)?.name}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Planlanan Tarih</Text>
                  <Text style={styles.detailValue}>{new Date(viewMaint.scheduledDate).toLocaleDateString('tr-TR')}</Text>
                </View>
                {viewMaint.completedDate && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Tamamlanma</Text>
                    <Text style={styles.detailValue}>{new Date(viewMaint.completedDate).toLocaleDateString('tr-TR')}</Text>
                  </View>
                )}
                {viewMaint.nextMaintenanceDate && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Sonraki Bakım</Text>
                    <Text style={styles.detailValue}>{new Date(viewMaint.nextMaintenanceDate).toLocaleDateString('tr-TR')}</Text>
                  </View>
                )}
                {viewMaint.description && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Açıklama</Text>
                    <Text style={styles.detailValue}>{viewMaint.description}</Text>
                  </View>
                )}
                {viewMaint.notes && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Notlar</Text>
                    <Text style={styles.detailValue}>{viewMaint.notes}</Text>
                  </View>
                )}
                {viewMaint.partsUsed && viewMaint.partsUsed.length > 0 && (
                  <View style={styles.partsSection}>
                    <Text style={styles.detailLabel}>Kullanılan Parçalar</Text>
                    {viewMaint.partsUsed.map((p, i) => {
                      const prod = products.find(pr => pr.id === p.productId);
                      return (
                        <View key={i} style={styles.partRow}>
                          <Text style={styles.partName}>{prod?.name}</Text>
                          <Text style={styles.partQty}>x{p.quantity}</Text>
                          <Text style={styles.partPrice}>₺{p.price}</Text>
                        </View>
                      );
                    })}
                  </View>
                )}
                {viewMaint.totalCost > 0 && (
                  <View style={styles.totalSection}>
                    <Text style={styles.totalLabel}>Toplam Maliyet</Text>
                    <Text style={styles.totalValue}>₺{viewMaint.totalCost.toLocaleString('tr-TR')}</Text>
                  </View>
                )}
              </ScrollView>
            )}
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.closeBtn} onPress={() => setViewMaint(null)}>
                <Text style={styles.closeBtnText}>Kapat</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={!!editMaint} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Bakımı Düzenle</Text>
            <ScrollView>
              <Text style={styles.label}>Açıklama</Text>
              <TextInput
                style={[styles.input, { height: 80 }]}
                value={editForm.description}
                onChangeText={t => setEditForm({ ...editForm, description: t })}
                multiline
                placeholder="Bakım açıklaması..."
              />
              <Text style={styles.label}>Notlar</Text>
              <TextInput
                style={[styles.input, { height: 60 }]}
                value={editForm.notes}
                onChangeText={t => setEditForm({ ...editForm, notes: t })}
                placeholder="Ek notlar..."
              />
              <Text style={styles.label}>Maliyet (₺)</Text>
              <TextInput
                style={styles.input}
                value={editForm.totalCost > 0 ? String(editForm.totalCost) : ''}
                onChangeText={t => setEditForm({ ...editForm, totalCost: Number(t) || 0 })}
                keyboardType="numeric"
                placeholder="0"
              />
            </ScrollView>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setEditMaint(null)}>
                <Text style={styles.cancelBtnText}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={async () => {
                if (!editMaint) return;
                const updated = maintenances.map(m => 
                  m.id === editMaint.id 
                    ? { ...m, description: editForm.description, notes: editForm.notes, totalCost: editForm.totalCost }
                    : m
                );
                await store.saveMaintenances(updated);
                await updateMaintenances(updated);
                setEditMaint(null);
              }}>
                <Text style={styles.saveBtnText}>Kaydet</Text>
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
  title: { fontSize: 24, fontWeight: 'bold', color: '#1f2937' },
  subtitle: { fontSize: 14, color: '#6b7280', marginTop: 4 },
  statsRow: { flexDirection: 'row', padding: 16, gap: 12 },
  statBox: { flex: 1, padding: 16, borderRadius: 12, alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: 'bold' },
  statLabel: { fontSize: 12, color: '#6b7280', marginTop: 4 },
  tabs: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 12 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 10, backgroundColor: '#fff', alignItems: 'center', borderWidth: 1, borderColor: '#e5e7eb' },
  tabActive: { backgroundColor: '#f59e0b', borderColor: '#f59e0b' },
  tabText: { fontSize: 13, color: '#6b7280', fontWeight: '500' },
  tabTextActive: { color: '#fff' },
  list: { flex: 1, paddingHorizontal: 16 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 40, height: 40, borderRadius: 10, backgroundColor: '#f59e0b', justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#fff', fontWeight: 'bold' },
  cardInfo: { flex: 1, marginLeft: 12 },
  cardName: { fontSize: 15, fontWeight: '600', color: '#1f2937' },
  cardDate: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  badgeText: { fontSize: 12, fontWeight: '600' },
  cardNotes: { fontSize: 13, color: '#6b7280', marginTop: 8 },
  typeRow: { flexDirection: 'row', marginTop: 8 },
  typeBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  typeText: { fontSize: 12, fontWeight: '600' },
  partsRow: { marginTop: 8, backgroundColor: '#f0fdf4', padding: 8, borderRadius: 8 },
  partsLabel: { fontSize: 11, color: '#166534', fontWeight: '600' },
  partsText: { fontSize: 11, color: '#15803d', marginTop: 2 },
  costText: { fontSize: 12, color: '#d97706', fontWeight: '600', marginTop: 4 },
  actionRow: { flexDirection: 'row', marginTop: 12, gap: 8 },
  viewBtn: { flex: 1, backgroundColor: '#6366f1', paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  viewBtnText: { color: '#fff', fontWeight: '600' },
  editBtn: { flex: 1, backgroundColor: '#f59e0b', paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  editBtnText: { color: '#fff', fontWeight: '600' },
  completeBtn: { flex: 1, backgroundColor: '#16a34a', paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  completeBtnText: { color: '#fff', fontWeight: '600' },
  detailRow: { marginBottom: 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  detailLabel: { fontSize: 12, color: '#6b7280', marginBottom: 4 },
  detailValue: { fontSize: 15, color: '#1f2937', fontWeight: '500' },
  partsSection: { backgroundColor: '#f0fdf4', padding: 12, borderRadius: 10, marginTop: 8 },
  partRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  partName: { fontSize: 14, color: '#1f2937' },
  partQty: { fontSize: 14, color: '#6b7280' },
  partPrice: { fontSize: 14, color: '#16a34a', fontWeight: '600' },
  totalSection: { marginTop: 16, backgroundColor: '#dcfce7', padding: 16, borderRadius: 10, alignItems: 'center' },
  totalLabel: { fontSize: 12, color: '#166534' },
  totalValue: { fontSize: 24, fontWeight: 'bold', color: '#16a34a' },
  closeBtn: { flex: 1, paddingVertical: 14, borderRadius: 10, backgroundColor: '#6366f1', alignItems: 'center' },
  closeBtnText: { color: '#fff', fontWeight: '600' },
  fab: { position: 'absolute', right: 20, bottom: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: '#f59e0b', justifyContent: 'center', alignItems: 'center', elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4 },
  fabText: { color: '#fff', fontSize: 28, fontWeight: '300' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '85%' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 16, color: '#1f2937' },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 8, marginTop: 12 },
  chipRow: { marginBottom: 16 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#f3f4f6', marginRight: 8 },
  chipActive: { backgroundColor: '#3b82f6' },
  chipText: { fontSize: 13, color: '#6b7280' },
  chipTextActive: { color: '#fff' },
  row: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  typeBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', alignItems: 'center' },
  typeBtnActive: { backgroundColor: '#f59e0b', borderColor: '#f59e0b' },
  typeBtnText: { fontSize: 12, color: '#6b7280' },
  typeBtnTextActive: { color: '#fff', fontWeight: '600' },
  input: { backgroundColor: '#f9fafb', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, marginBottom: 12, borderWidth: 1, borderColor: '#e5e7eb' },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 16 },
  cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', alignItems: 'center' },
  cancelBtnText: { color: '#6b7280', fontWeight: '600' },
  saveBtn: { flex: 1, paddingVertical: 14, borderRadius: 10, backgroundColor: '#f59e0b', alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: '600' },
  monthRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  monthBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', alignItems: 'center' },
  monthBtnActive: { backgroundColor: '#3b82f6', borderColor: '#3b82f6' },
  monthBtnText: { fontSize: 14, color: '#6b7280', fontWeight: '500' },
  monthBtnTextActive: { color: '#fff', fontWeight: '600' },
  partsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  partItem: { width: '48%', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', backgroundColor: '#f9fafb' },
  partItemActive: { backgroundColor: '#dbeafe', borderColor: '#3b82f6' },
  partName: { fontSize: 12, color: '#374151', fontWeight: '500' },
  partNameActive: { color: '#1d4ed8' },
  partPrice: { fontSize: 11, color: '#6b7280', marginTop: 4 },
  partPriceActive: { color: '#2563eb' },
  selectedParts: { backgroundColor: '#f0fdf4', padding: 12, borderRadius: 10, marginBottom: 12 },
  selectedTitle: { fontSize: 13, fontWeight: '600', color: '#166534', marginBottom: 8 },
  selectedRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  selectedName: { flex: 1, fontSize: 13, color: '#374151' },
  qtyControl: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyBtn: { width: 28, height: 28, borderRadius: 6, backgroundColor: '#d1d5db', justifyContent: 'center', alignItems: 'center' },
  qtyBtnText: { fontSize: 16, fontWeight: 'bold', color: '#374151' },
  qtyText: { fontSize: 14, fontWeight: '600', color: '#374151', minWidth: 20, textAlign: 'center' },
  selectedTotal: { fontSize: 13, fontWeight: '600', color: '#16a34a', marginLeft: 8 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#bbf7d0', paddingTop: 8, marginTop: 4 },
  totalLabel: { fontSize: 14, fontWeight: '600', color: '#166534' },
  totalValue: { fontSize: 16, fontWeight: 'bold', color: '#16a34a' },
});
