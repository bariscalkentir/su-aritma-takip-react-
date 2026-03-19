import React from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions, TouchableOpacity, Alert } from 'react-native';
import { useApp } from '../context/AppContext';
import { LineChart } from 'react-native-chart-kit';

export default function DashboardScreen() {
  const { customers, products, maintenances, sales, finances, user, logout } = useApp();

  const today = new Date();
  const pendingMaint = maintenances.filter(m => m.status !== 'tamamlandi' && m.status !== 'iptal');
  const totalRevenue = finances.filter(f => f.type === 'gelir').reduce((s, f) => s + f.amount, 0);
  const totalExpense = finances.filter(f => f.type === 'gider').reduce((s, f) => s + f.amount, 0);
  const totalDebt = customers.reduce((s, c) => s + c.totalDebt, 0);
  const openRequests = sales.length;

  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth() - (5 - i), 1);
    const gelir = finances.filter(f => f.type === 'gelir' && new Date(f.date).getMonth() === d.getMonth()).reduce((s, f) => s + f.amount, 0) / 1000;
    const gider = finances.filter(f => f.type === 'gider' && new Date(f.date).getMonth() === d.getMonth()).reduce((s, f) => s + f.amount, 0) / 1000;
    return { gelir, gider };
  });

  const screenWidth = Dimensions.get('window').width - 48;

  const handleLogout = () => {
    Alert.alert(
      'Çıkış',
      'Çıkış yapmak istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        { text: 'Çıkış Yap', onPress: logout, style: 'destructive' },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.title}>Dashboard</Text>
            <Text style={styles.date}>{today.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.userName}>{user?.name}</Text>
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <Text style={styles.logoutText}>Çıkış</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: '#3b82f6' }]}>
          <Text style={styles.statValue}>{customers.length}</Text>
          <Text style={styles.statLabel}>Müşteri</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#10b981' }]}>
          <Text style={styles.statValue}>{products.length}</Text>
          <Text style={styles.statLabel}>Ürün</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#f59e0b' }]}>
          <Text style={styles.statValue}>{pendingMaint.length}</Text>
          <Text style={styles.statLabel}>Bakım</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#8b5cf6' }]}>
          <Text style={styles.statValue}>{(totalRevenue / 1000).toFixed(0)}K</Text>
          <Text style={styles.statLabel}>Gelir</Text>
        </View>
      </View>

      <View style={styles.summaryGrid}>
        <View style={[styles.summaryCard, { backgroundColor: '#10b981' }]}>
          <Text style={styles.summaryLabel}>Toplam Gelir</Text>
          <Text style={styles.summaryValue}>₺{totalRevenue.toLocaleString('tr-TR')}</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: '#ef4444' }]}>
          <Text style={styles.summaryLabel}>Toplam Gider</Text>
          <Text style={styles.summaryValue}>₺{totalExpense.toLocaleString('tr-TR')}</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: '#3b82f6' }]}>
          <Text style={styles.summaryLabel}>Net Kar</Text>
          <Text style={styles.summaryValue}>₺{(totalRevenue - totalExpense).toLocaleString('tr-TR')}</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: '#f59e0b' }]}>
          <Text style={styles.summaryLabel}>Alacak</Text>
          <Text style={styles.summaryValue}>₺{totalDebt.toLocaleString('tr-TR')}</Text>
        </View>
      </View>

      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Gelir - Gider (Bin TL)</Text>
        <LineChart
          data={{
            labels: ['O', 'Ş', 'M', 'N', 'M', 'H'],
            datasets: [
              { data: monthlyData.map(d => d.gelir || 0) },
              { data: monthlyData.map(d => d.gider || 0) },
            ],
          }}
          width={screenWidth}
          height={200}
          chartConfig={{
            backgroundColor: '#fff',
            backgroundGradientFrom: '#fff',
            backgroundGradientTo: '#fff',
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
            labelColor: () => '#6b7280',
            style: { borderRadius: 16 },
            propsForDots: { r: '4', strokeWidth: '2' },
          }}
          bezier
          style={styles.chart}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  header: {
    padding: 24,
    paddingBottom: 16,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  userName: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
  },
  logoutButton: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  logoutText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  date: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  summaryGrid: {
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 16,
  },
  summaryCard: {
    padding: 16,
    borderRadius: 16,
  },
  summaryLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  chartContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  chart: {
    borderRadius: 16,
  },
});
