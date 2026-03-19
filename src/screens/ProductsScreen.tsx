import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, Modal, Alert } from 'react-native';
import { useApp } from '../context/AppContext';
import { Product } from '../types';
import { store } from '../store';

const emptyProduct: Omit<Product, 'id' | 'createdAt'> = {
  name: '', category: 'filtre', sku: '', barcode: '', description: '',
  price: 0, cost: 0, stock: 0, minStock: 0, warehouse: 'Ana Depo', unit: 'Adet'
};

export default function ProductsScreen() {
  const { products, updateProducts, refresh } = useApp();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState(emptyProduct);

  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.includes(search);
    const matchCat = !catFilter || p.category === catFilter;
    return matchSearch && matchCat;
  });

  const openForm = (p?: Product) => {
    if (p) {
      setEditing(p);
      setForm({ name: p.name, category: p.category, sku: p.sku, barcode: p.barcode, description: p.description, price: p.price, cost: p.cost, stock: p.stock, minStock: p.minStock, warehouse: p.warehouse, unit: p.unit });
    } else {
      setEditing(null);
      setForm(emptyProduct);
    }
    setShowForm(true);
  };

  const saveProduct = async () => {
    if (!form.name) {
      Alert.alert('Hata', 'Ürün adı gerekli!');
      return;
    }
    let updated: Product[];
    if (editing) {
      updated = products.map(p => p.id === editing.id ? { ...p, ...form } as Product : p);
    } else {
      updated = [...products, { ...form, id: 'p' + Date.now(), createdAt: new Date().toISOString().split('T')[0] } as Product];
    }
    await store.saveProducts(updated);
    updateProducts(updated);
    await refresh();
    setShowForm(false);
  };

  const deleteProduct = (id: string) => {
    Alert.alert('Sil', 'Bu ürünü silmek istediğinizden emin misiniz?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Sil', style: 'destructive',
        onPress: async () => {
          const updated = products.filter(p => p.id !== id);
          await store.saveProducts(updated);
          updateProducts(updated);
        }
      }
    ]);
  };

  const catLabel = (c: string) => ({ cihaz: 'Cihaz', filtre: 'Filtre', yedek_parca: 'Yedek Parça', aksesuar: 'Aksesuar' }[c] || c);
  const catColor = (c: string) => ({ cihaz: '#3b82f6', filtre: '#10b981', yedek_parca: '#f59e0b', aksesuar: '#8b5cf6' }[c] || '#6b7280');
  const catBg = (c: string) => ({ cihaz: '#dbeafe', filtre: '#d1fae5', yedek_parca: '#fef3c7', aksesuar: '#ede9fe' }[c] || '#f3f4f6');

  const lowStockCount = products.filter(p => p.stock <= p.minStock).length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.title}>Ürünler</Text>
          <TouchableOpacity style={styles.addButton} onPress={() => openForm()}>
            <Text style={styles.addButtonText}>+ Yeni</Text>
          </TouchableOpacity>
        </View>
        <TextInput
          style={styles.searchInput}
          placeholder="Ürün adı veya SKU ara..."
          placeholderTextColor="#9ca3af"
          value={search}
          onChangeText={setSearch}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
          {['', 'cihaz', 'filtre', 'yedek_parca', 'aksesuar'].map(cat => (
            <TouchableOpacity
              key={cat}
              style={[styles.filterBtn, catFilter === cat && styles.filterBtnActive]}
              onPress={() => setCatFilter(cat)}
            >
              <Text style={[styles.filterBtnText, catFilter === cat && styles.filterBtnTextActive]}>
                {cat === '' ? 'Tümü' : catLabel(cat)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {lowStockCount > 0 && (
        <View style={styles.alertBanner}>
          <Text style={styles.alertText}>{lowStockCount} üründe stok kritik!</Text>
        </View>
      )}

      <ScrollView style={styles.list}>
        {filtered.map(p => {
          const isLow = p.stock <= p.minStock;
          const margin = p.price > 0 ? ((p.price - p.cost) / p.price * 100).toFixed(0) : '0';
          return (
            <View key={p.id} style={[styles.card, isLow && styles.cardLow]}>
              <View style={styles.cardHeader}>
                <View style={[styles.catBadge, { backgroundColor: catBg(p.category) }]}>
                  <Text style={[styles.catBadgeText, { color: catColor(p.category) }]}>{catLabel(p.category)}</Text>
                </View>
                <Text style={styles.sku}>{p.sku}</Text>
              </View>
              <Text style={styles.productName}>{p.name}</Text>
              <Text style={styles.productDesc}>{p.description}</Text>
              <View style={styles.priceRow}>
                <View style={styles.priceBox}>
                  <Text style={styles.priceLabel}>Satış</Text>
                  <Text style={styles.priceValue}>₺{p.price.toLocaleString('tr-TR')}</Text>
                </View>
                <View style={styles.priceBox}>
                  <Text style={styles.priceLabel}>Maliyet</Text>
                  <Text style={styles.priceValue}>₺{p.cost.toLocaleString('tr-TR')}</Text>
                </View>
                <View style={styles.priceBox}>
                  <Text style={styles.priceLabel}>Marj</Text>
                  <Text style={[styles.priceValue, { color: '#10b981' }]}>%{margin}</Text>
                </View>
              </View>
              <View style={styles.stockRow}>
                <View style={[styles.stockBadge, { backgroundColor: isLow ? '#fef2f2' : '#f0fdf4' }]}>
                  <Text style={[styles.stockText, { color: isLow ? '#dc2626' : '#16a34a' }]}>
                    Stok: {p.stock} {p.unit}
                  </Text>
                </View>
                <View style={styles.cardActions}>
                  <TouchableOpacity onPress={() => openForm(p)}><Text style={styles.editText}>Düzenle</Text></TouchableOpacity>
                  <TouchableOpacity onPress={() => deleteProduct(p.id)}><Text style={styles.deleteText}>Sil</Text></TouchableOpacity>
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <Modal visible={showForm} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editing ? 'Ürün Düzenle' : 'Yeni Ürün'}</Text>
            <ScrollView>
              <TextInput style={styles.input} placeholder="Ürün Adı" value={form.name} onChangeText={t => setForm({ ...form, name: t })} />
              <View style={styles.row}>
                <TouchableOpacity style={[styles.catBtn, form.category === 'cihaz' && styles.catBtnActive]} onPress={() => setForm({ ...form, category: 'cihaz' })}>
                  <Text style={[styles.catBtnText, form.category === 'cihaz' && styles.catBtnTextActive]}>Cihaz</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.catBtn, form.category === 'filtre' && styles.catBtnActive]} onPress={() => setForm({ ...form, category: 'filtre' })}>
                  <Text style={[styles.catBtnText, form.category === 'filtre' && styles.catBtnTextActive]}>Filtre</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.row}>
                <TouchableOpacity style={[styles.catBtn, form.category === 'yedek_parca' && styles.catBtnActive]} onPress={() => setForm({ ...form, category: 'yedek_parca' })}>
                  <Text style={[styles.catBtnText, form.category === 'yedek_parca' && styles.catBtnTextActive]}>Yedek</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.catBtn, form.category === 'aksesuar' && styles.catBtnActive]} onPress={() => setForm({ ...form, category: 'aksesuar' })}>
                  <Text style={[styles.catBtnText, form.category === 'aksesuar' && styles.catBtnTextActive]}>Aksesuar</Text>
                </TouchableOpacity>
              </View>
              <TextInput style={styles.input} placeholder="SKU" value={form.sku} onChangeText={t => setForm({ ...form, sku: t })} />
              <View style={styles.row}>
                <TextInput style={[styles.input, { flex: 1 }]} placeholder="Satış Fiyatı" value={form.price > 0 ? String(form.price) : ''} onChangeText={t => setForm({ ...form, price: Number(t) || 0 })} keyboardType="numeric" />
                <TextInput style={[styles.input, { flex: 1 }]} placeholder="Maliyet" value={form.cost > 0 ? String(form.cost) : ''} onChangeText={t => setForm({ ...form, cost: Number(t) || 0 })} keyboardType="numeric" />
              </View>
              <View style={styles.row}>
                <TextInput style={[styles.input, { flex: 1 }]} placeholder="Stok" value={form.stock > 0 ? String(form.stock) : ''} onChangeText={t => setForm({ ...form, stock: Number(t) || 0 })} keyboardType="numeric" />
                <TextInput style={[styles.input, { flex: 1 }]} placeholder="Min. Stok" value={form.minStock > 0 ? String(form.minStock) : ''} onChangeText={t => setForm({ ...form, minStock: Number(t) || 0 })} keyboardType="numeric" />
              </View>
              <TextInput style={styles.input} placeholder="Depo" value={form.warehouse} onChangeText={t => setForm({ ...form, warehouse: t })} />
            </ScrollView>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowForm(false)}><Text style={styles.cancelBtnText}>İptal</Text></TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={saveProduct}><Text style={styles.saveBtnText}>Kaydet</Text></TouchableOpacity>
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
  addButton: { backgroundColor: '#10b981', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  addButtonText: { color: '#fff', fontWeight: '600' },
  searchInput: { backgroundColor: '#f3f4f6', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15, marginBottom: 12 },
  filterRow: { flexDirection: 'row', gap: 8 },
  filterBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: 1, borderColor: '#e5e7eb' },
  filterBtnActive: { backgroundColor: '#10b981', borderColor: '#10b981' },
  filterBtnText: { fontSize: 13, color: '#6b7280' },
  filterBtnTextActive: { color: '#fff' },
  alertBanner: { backgroundColor: '#fef3c7', padding: 12, marginHorizontal: 16, marginTop: 12, borderRadius: 8 },
  alertText: { color: '#92400e', fontWeight: '600', textAlign: 'center' },
  list: { flex: 1, padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
  cardLow: { borderWidth: 1, borderColor: '#fecaca' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  catBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  catBadgeText: { fontSize: 12, fontWeight: '600' },
  sku: { fontSize: 12, color: '#9ca3af' },
  productName: { fontSize: 16, fontWeight: '600', color: '#1f2937', marginBottom: 4 },
  productDesc: { fontSize: 13, color: '#6b7280', marginBottom: 12 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  priceBox: { flex: 1, backgroundColor: '#f9fafb', padding: 8, borderRadius: 8, alignItems: 'center', marginHorizontal: 2 },
  priceLabel: { fontSize: 11, color: '#9ca3af' },
  priceValue: { fontSize: 14, fontWeight: 'bold', color: '#1f2937' },
  stockRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stockBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  stockText: { fontSize: 13, fontWeight: '600' },
  cardActions: { flexDirection: 'row', gap: 16 },
  editText: { color: '#3b82f6', fontWeight: '600' },
  deleteText: { color: '#dc2626', fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '85%' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 16, color: '#1f2937' },
  input: { backgroundColor: '#f9fafb', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, marginBottom: 12, borderWidth: 1, borderColor: '#e5e7eb' },
  row: { flexDirection: 'row', gap: 8 },
  catBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', alignItems: 'center' },
  catBtnActive: { backgroundColor: '#10b981', borderColor: '#10b981' },
  catBtnText: { fontSize: 13, color: '#6b7280' },
  catBtnTextActive: { color: '#fff', fontWeight: '600' },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 16 },
  cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', alignItems: 'center' },
  cancelBtnText: { color: '#6b7280', fontWeight: '600' },
  saveBtn: { flex: 1, paddingVertical: 14, borderRadius: 10, backgroundColor: '#10b981', alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: '600' },
});
