import { useEffect, useState } from 'react'
import { fetchOrders } from '../mockApi'

const STATUS_CONFIG = {
  Delivered: { color: '#10b981', bg: 'rgba(16,185,129,0.12)', dot: '#10b981' },
  Shipped: { color: '#3b82f6', bg: 'rgba(59,130,246,0.12)', dot: '#3b82f6' },
  Processing: { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', dot: '#f59e0b' },
  Pending: { color: '#8b5cf6', bg: 'rgba(139,92,246,0.12)', dot: '#8b5cf6' },
  Cancelled: { color: '#ef4444', bg: 'rgba(239,68,68,0.12)', dot: '#ef4444' },
}

const STATUS_OPTIONS = ['All statuses', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']

function Icon({ name, size = 22, color = 'currentColor' }) {
  const paths = {
    package: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" /><path d="m4.5 7.5 7.5 4 7.5-4M12 11.5V21" /></>,
    inbox: <><path d="M4 5.5h16v12H4z" /><path d="M4 14h4l1.5 2h5L16 14h4M8 9h8" /></>,
    alert: <><path d="M12 4 21 19H3L12 4Z" /><path d="M12 9v4M12 16h.01" /></>,
    refresh: <><path d="M20 11a8 8 0 0 0-14.7-3L3 11" /><path d="M3 5v6h6M4 13a8 8 0 0 0 14.7 3L21 13" /><path d="M21 19v-6h-6" /></>,
    check: <><circle cx="12" cy="12" r="8.5" /><path d="m8.5 12 2.3 2.3 4.8-5" /></>,
    book: <><path d="M5 4.5h5a2 2 0 0 1 2 2V20a2 2 0 0 0-2-2H5V4.5ZM19 4.5h-5a2 2 0 0 0-2 2V20a2 2 0 0 1 2-2h5V4.5Z" /></>,
    filter: <><path d="M4 6h16M7 12h10M10 18h4" /></>,
  }

  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  )
}

function Shimmer({ width = '100%', height = 13 }) {
  return <div className="shimmer" style={{ width, height, borderRadius: 6 }} />
}

function SkeletonRow() {
  return (
    <tr aria-label="Loading order">
      {[48, 132, 174, 86, 84, 80, 92].map((width, index) => (
        <td key={index} style={{ padding: '16px 20px' }}><Shimmer width={width} /></td>
      ))}
    </tr>
  )
}

function LoadingState() {
  return (
    <>
      <div className="state-announcement" role="status" aria-live="polite">
        <span className="status-pulse" />
        Loading the latest orders. Please wait — there is no need to refresh.
      </div>
      {[0, 1, 2, 3, 4, 5].map(row => <SkeletonRow key={row} />)}
    </>
  )
}

function OrderRow({ order }) {
  const status = STATUS_CONFIG[order.status] || STATUS_CONFIG.Pending
  const isPriority = Boolean(order.priority)

  return (
    <tr className="order-row">
      <td style={{ padding: '15px 20px', fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--accent)', fontWeight: 600 }}>{order.id}</td>
      <td style={{ padding: '15px 20px', color: 'var(--text-primary)', fontWeight: 500 }}>{order.customer}</td>
      <td style={{ padding: '15px 20px', color: 'var(--text-secondary)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{order.product}</td>
      <td style={{ padding: '15px 20px', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--mono)', fontSize: 13 }}>₹{order.amount.toLocaleString('en-IN')}</td>
      <td style={{ padding: '15px 20px' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: status.bg, color: status.color, padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: status.dot }} />
          {order.status}
        </span>
      </td>
      <td style={{ padding: '15px 20px' }}>
        {isPriority ? (
          <span className="priority-badge">Priority</span>
        ) : (
          <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Standard</span>
        )}
      </td>
      <td style={{ padding: '15px 20px', color: 'var(--text-muted)', fontSize: 13, whiteSpace: 'nowrap' }}>{order.date}</td>
    </tr>
  )
}

function EmptyState({ hasOrders, statusFilter, onClearFilters, onRetry }) {
  const isFiltered = hasOrders && statusFilter !== 'All statuses'

  return (
    <tr>
      <td colSpan={7}>
        <div className="table-state" role="status">
          <div className="state-icon state-icon-empty"><Icon name={isFiltered ? 'filter' : 'inbox'} size={28} /></div>
          <h3>{isFiltered ? 'No orders match this filter' : 'No orders have arrived yet'}</h3>
          <p>
            {isFiltered
              ? `There are no ${statusFilter.toLowerCase()} orders in the current list. Clear the filter to view all ${hasOrders} orders.`
              : 'Orders will appear here as soon as customers place them. Use the refresh action after an order is created.'}
          </p>
          <div className="state-actions">
            {isFiltered ? (
              <button type="button" className="secondary-button" onClick={onClearFilters}>Clear filter</button>
            ) : (
              <button type="button" className="primary-button" onClick={onRetry}><Icon name="refresh" size={16} /> Refresh orders</button>
            )}
            <a className="text-link" href="#orders-help"><Icon name="book" size={15} /> How orders appear</a>
          </div>
        </div>
      </td>
    </tr>
  )
}

function getErrorDetails(message = '') {
  const normalized = message.toLowerCase()

  if (normalized.includes('503') || normalized.includes('service unavailable')) {
    return {
      title: 'Orders service is temporarily unavailable',
      guidance: 'The orders service did not respond. Retry now, or check the service status before continuing.',
    }
  }
  if (normalized.includes('network') || normalized.includes('offline') || normalized.includes('connect')) {
    return {
      title: 'Unable to connect to Orders',
      guidance: 'Check your internet connection and retry. Your existing page context is still safe.',
    }
  }
  if (normalized.includes('401') || normalized.includes('session') || normalized.includes('expired')) {
    return {
      title: 'Your session has timed out',
      guidance: 'Please sign in again to continue viewing orders.',
    }
  }
  if (normalized.includes('403') || normalized.includes('permission')) {
    return {
      title: 'You do not have permission to view these orders',
      guidance: 'Contact your workspace administrator if you need access to this dashboard.',
    }
  }

  return {
    title: 'Order data could not be displayed',
    guidance: 'The request failed unexpectedly. Retry the request, and contact support if the problem continues.',
  }
}

function ErrorState({ message, onRetry }) {
  const details = getErrorDetails(message)

  return (
    <tr>
      <td colSpan={7}>
        <div className="table-state" role="alert">
          <div className="state-icon state-icon-error"><Icon name="alert" size={28} /></div>
          <h3>{details.title}</h3>
          <p>{details.guidance}</p>
          <div className="error-detail">Technical detail: {message}</div>
          <button type="button" className="secondary-button" onClick={onRetry}><Icon name="refresh" size={16} /> Retry request</button>
        </div>
      </td>
    </tr>
  )
}

function SummaryCard({ label, value, helper, color }) {
  return (
    <div className="summary-card">
      <div className="summary-card-heading"><span>{label}</span><span className="summary-dot" style={{ background: color }} /></div>
      <div className="summary-value" style={{ color }}>{value}</div>
      <div className="summary-helper">{helper}</div>
    </div>
  )
}

function LoadingSummaryCard({ label }) {
  return (
    <div className="summary-card">
      <div className="summary-card-heading"><span>{label}</span><Shimmer width={10} height={10} /></div>
      <Shimmer width={100} height={30} />
      <Shimmer width={118} height={12} />
    </div>
  )
}

export default function OrdersDashboard() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [statusFilter, setStatusFilter] = useState('All statuses')

  const loadOrders = () => {
    setLoading(true)
    setError(null)

    fetchOrders()
      .then(data => {
        setOrders(data)
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }

  useEffect(() => {
    loadOrders()
  }, [])

  const filteredOrders = statusFilter === 'All statuses'
    ? orders
    : orders.filter(order => order.status === statusFilter)
  const totalValue = orders.reduce((sum, order) => sum + (order.status !== 'Cancelled' ? order.amount : 0), 0)
  const statusCounts = ['Pending', 'Processing', 'Shipped', 'Delivered'].map(status => ({ status, count: orders.filter(order => order.status === status).length }))

  const clearFilters = () => setStatusFilter('All statuses')

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 32px' }}>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <div className="page-icon"><Icon name="package" size={20} color="#11151d" /></div>
            <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.5px', color: 'var(--text-primary)' }}>Orders</h1>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Manage and track all customer orders in one place.</p>
        </div>
        <button type="button" onClick={loadOrders} className="primary-button" disabled={loading}>
          <Icon name="refresh" size={16} /> {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      <div className="summary-grid" aria-label="Order summary">
        {loading ? (
          <>
            <LoadingSummaryCard label="Total orders" />
            <LoadingSummaryCard label="Total value" />
            <LoadingSummaryCard label="Status breakdown" />
          </>
        ) : (
          <>
            <SummaryCard label="Total orders" value={orders.length} helper="Across all statuses" color="var(--accent)" />
            <SummaryCard label="Total value" value={`₹${totalValue.toLocaleString('en-IN')}`} helper="Excluding cancelled orders" color="var(--green)" />
            <div className="summary-card">
              <div className="summary-card-heading"><span>Status breakdown</span><span className="summary-dot" style={{ background: 'var(--purple)' }} /></div>
              <div className="status-breakdown">
                {statusCounts.map(({ status, count }) => <span key={status} className="status-count"><b>{count}</b> {status}</span>)}
              </div>
              <div className="summary-helper">Live pipeline view</div>
            </div>
          </>
        )}
      </div>

      <div className="orders-table-card">
        <div className="table-header">
          <div>
            <h2 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>
              Recent Orders
              {!loading && !error && <span style={{ marginLeft: 10, fontSize: 13, color: 'var(--text-muted)', fontWeight: 400 }}>{filteredOrders.length} shown</span>}
            </h2>
            {!loading && !error && statusFilter !== 'All statuses' && <p className="filter-context">Filtered from {orders.length} total orders</p>}
          </div>
          <label className="filter-control">
            <span><Icon name="filter" size={15} /> Status</span>
            <select value={statusFilter} onChange={event => setStatusFilter(event.target.value)} aria-label="Filter orders by status">
              {STATUS_OPTIONS.map(option => <option key={option}>{option}</option>)}
            </select>
          </label>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Order ID', 'Customer', 'Product', 'Amount', 'Status', 'Priority', 'Date'].map(header => (
                  <th key={header} scope="col" style={{ textAlign: 'left', padding: '12px 20px', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && <LoadingState />}
              {!loading && error && <ErrorState message={error} onRetry={loadOrders} />}
              {!loading && !error && filteredOrders.length === 0 && <EmptyState hasOrders={orders.length} statusFilter={statusFilter} onClearFilters={clearFilters} onRetry={loadOrders} />}
              {!loading && !error && filteredOrders.length > 0 && filteredOrders.map(order => <OrderRow key={order.id} order={order} />)}
            </tbody>
          </table>
        </div>
      </div>

      <div id="orders-help" className="sr-only">Orders are added to this dashboard after they are created by a customer or operations team member.</div>
    </div>
  )
}
