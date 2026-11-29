import React from 'react';
import { PackageOpen, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';
import useInventory from '../../hooks/useInventory.js';
import MetricCard from './MetricCard.jsx';
import UrgentAlertList from './UrgentAlertList.jsx';
import { EXPIRY_STATUS } from '../../utils/constants.js';
import './DashboardView.css';

/**
 * DashboardView Component
 * Composes the statistics cards and urgent alert panel.
 *
 * @param {object} props
 * @param {(item: object) => void} [props.onEditItem]
 * @param {(item: object) => void} [props.onDeleteItem]
 */
export default function DashboardView({ onEditItem, onDeleteItem }) {
  const { metrics, urgentItems, selectedStatus, filterByMetric } = useInventory();

  return (
    <div className="dashboard-view">
      <div className="dashboard-header">
        <h2 className="section-title">Dashboard Overview</h2>
        <p className="section-subtitle">
          Ringkasan masa berlaku barang Anda. Klik kartu statistik untuk langsung menyaring daftar inventaris.
        </p>
      </div>

      {/* Metrics 4-Column Grid */}
      <div className="metrics-grid">
        <MetricCard
          title="Total Items"
          count={metrics.total}
          subtitle="Seluruh barang terdaftar"
          icon={PackageOpen}
          variant="neutral"
          isActive={selectedStatus === 'ALL'}
          onClick={() => filterByMetric('ALL')}
        />

        <MetricCard
          title="Expiring Soon"
          count={metrics.expiringSoon}
          subtitle="Kedaluwarsa dalam ≤ 7 hari"
          icon={Clock}
          variant="warning"
          isActive={selectedStatus === EXPIRY_STATUS.EXPIRING_SOON}
          onClick={() => filterByMetric(EXPIRY_STATUS.EXPIRING_SOON)}
        />

        <MetricCard
          title="Expired"
          count={metrics.expired}
          subtitle="Sudah melewati masa berlaku"
          icon={AlertTriangle}
          variant="danger"
          isActive={selectedStatus === EXPIRY_STATUS.EXPIRED}
          onClick={() => filterByMetric(EXPIRY_STATUS.EXPIRED)}
        />

        <MetricCard
          title="Safe & Good"
          count={metrics.safe}
          subtitle="Masa simpan aman (> 7 hari)"
          icon={CheckCircle2}
          variant="safe"
          isActive={selectedStatus === EXPIRY_STATUS.SAFE}
          onClick={() => filterByMetric(EXPIRY_STATUS.SAFE)}
        />
      </div>

      {/* Urgent Attention Highlight Panel */}
      <UrgentAlertList
        items={urgentItems}
        onEditItem={onEditItem}
        onDeleteItem={onDeleteItem}
      />
    </div>
  );
}
