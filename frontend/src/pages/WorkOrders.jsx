import { useMemo, useRef, useState } from 'react';
import {
  ClipboardList,
  Plus,
  Search,
  CheckCircle2,
  FilePlus2,
  MapPin,
  Pencil,
  Trash2,
} from 'lucide-react';
import api, { money } from '../services/api.js';
import useData from '../components/useData.js';
import Table from '../components/Table.jsx';
import '../css/WorkOrders.css';

const pill = (status) => <span className={`pill ${status}`}>{status}</span>;

export default function WorkOrders() {
  const { data, message, run } = useData('/work-orders');
  const customers = useData('/customers').data;
  const invoices = useData('/invoices');

  const [editingId, setEditingId] = useState(null);
  const [customerId, setCustomerId] = useState('');
  const [serviceAddress, setServiceAddress] = useState('');
  const [qty, setQty] = useState(1);
  const [price, setPrice] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef(null);

  const invoiced = useMemo(
    () => new Set(invoices.data.map((i) => i.workOrderId?._id)),
    [invoices.data]
  );

  const resetForm = () => {
    formRef.current.reset();
    setEditingId(null);
    setCustomerId('');
    setServiceAddress('');
    setQty(1);
    setPrice('');
  };

  const startEdit = (o) => {
    const { elements } = formRef.current;
    setEditingId(o._id);
    setCustomerId(o.customerId?._id || '');
    setServiceAddress(o.serviceAddress);
    setQty(o.quantity);
    setPrice(o.unitPrice);
    elements.service.value = o.service;
    elements.serviceDate.value = o.serviceDate.slice(0, 10);
    formRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleCustomerChange = (e) => {
    const id = e.target.value;
    setCustomerId(id);
    const found = customers.find((c) => c._id === id);
    if (found?.customerAddress && !serviceAddress.trim()) {
      setServiceAddress(found.customerAddress);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    setSubmitting(true);
    const ok = await run(
      () =>
        editingId
          ? api.put(`/work-orders/${editingId}`, body)
          : api.post('/work-orders', body),
      editingId ? 'Work order updated' : 'Work order created'
    );
    if (ok) resetForm();
    setSubmitting(false);
  };

  const removeOrder = async (order) => {
    if (!window.confirm(`Delete work order ${order.woNumber || ''}?`)) return;
    const ok = await run(
      () => api.delete(`/work-orders/${order._id}`),
      'Work order deleted'
    );
    if (ok && editingId === order._id) resetForm();
  };

  const action = (o) => {
    if (invoiced.has(o._id)) {
      return <span className="action-done">Invoiced</span>;
    }
    if (o.status === 'Pending') {
      return (
        <button
          type="button"
          className="btn-action complete"
          onClick={() =>
            run(
              () => api.put(`/work-orders/${o._id}`, { status: 'Completed' }),
              'Marked completed'
            )
          }
        >
          <CheckCircle2 size={14} />
          Mark completed
        </button>
      );
    }
    return (
      <button
        type="button"
        className="btn-action invoice"
        onClick={() =>
          run(async () => {
            await api.post(`/work-orders/${o._id}/invoice`);
            await invoices.run(async () => {}, '');
            if (editingId === o._id) resetForm();
          }, 'Invoice generated')
        }
      >
        <FilePlus2 size={14} />
        Generate invoice
      </button>
    );
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.filter((o) => {
      const matchesStatus = statusFilter === 'All' || o.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return [o.woNumber, o.customerId?.customerName, o.service, o.status]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [data, query, statusFilter]);

  const previewTotal = (Number(qty) || 0) * (Number(price) || 0);

  return (
    <div className="wo-page">
      <header className="page-head">
        <div className="page-title">
          <span className="page-icon">
            <ClipboardList size={20} strokeWidth={2.2} />
          </span>
          <div>
            <h1>Work orders</h1>
            <p>Schedule services, track completion, and generate invoices.</p>
          </div>
        </div>
        <span className="count-pill">{data.length} orders</span>
      </header>

      <section className="card form-card" aria-label="Work order form">
        <div className="card-head">
          <h2>{editingId ? 'Edit work order' : 'New work order'}</h2>
        </div>

        <form ref={formRef} className="wo-form" onSubmit={submit}>
          <div className="form-grid">
            <label className="field">
              <span>Customer</span>
              <select
                name="customerId"
                required
                value={customerId}
                onChange={handleCustomerChange}
              >
                <option value="" disabled>
                  Select customer
                </option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.customerName}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Service</span>
              <input name="service" required placeholder="AC Maintenance" />
            </label>

            <label className="field">
              <span>Quantity</span>
              <input
                name="quantity"
                type="number"
                min="1"
                required
                value={qty}
                onChange={(e) => setQty(e.target.value)}
              />
            </label>

            <label className="field">
              <span>Unit price</span>
              <input
                name="unitPrice"
                type="number"
                min="0.01"
                step="0.01"
                required
                placeholder="0.00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </label>

            <label className="field field-span-2">
              <span className="label-row">
                <span>Service address</span>
                {customerId && (
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => {
                      const found = customers.find((c) => c._id === customerId);
                      if (found?.customerAddress) {
                        setServiceAddress(found.customerAddress);
                      }
                    }}
                  >
                    <MapPin size={13} />
                    Use customer address
                  </button>
                )}
              </span>
              <input
                name="serviceAddress"
                required
                placeholder="Site or branch address"
                value={serviceAddress}
                onChange={(e) => setServiceAddress(e.target.value)}
              />
            </label>

            <label className="field">
              <span>Service date</span>
              <input name="serviceDate" type="date" required />
            </label>

            <div className="total-box" aria-live="polite">
              <span>Estimated total</span>
              <strong>{money(previewTotal)}</strong>
            </div>
          </div>

          <div className="form-actions">
            {message ? (
              <p className="status-msg" role="status">
                <CheckCircle2 size={16} />
                <span>{message}</span>
              </p>
            ) : (
              <span />
            )}

            <div>
              {editingId && (
                <button type="button" className="link-btn" onClick={resetForm}>
                  Cancel
                </button>
              )}{' '}
              <button type="submit" className="btn-primary" disabled={submitting}>
                <Plus size={17} strokeWidth={2.4} />
                {submitting
                  ? 'Saving...'
                  : editingId
                    ? 'Update work order'
                    : 'Create work order'}
              </button>
            </div>
          </div>
        </form>
      </section>

      <section className="card table-card" aria-label="Work orders list">
        <div className="card-head table-head">
          <h2>All work orders</h2>
          <div className="table-controls">
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="All">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
            </select>

            <label className="search-box">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search customer or service..."
                aria-label="Search work orders"
              />
            </label>
          </div>
        </div>

        <div className="table-scroll">
          <Table
            empty={
              query || statusFilter !== 'All'
                ? 'No matching work orders.'
                : 'No work orders yet.'
            }
            head={['Customer', 'Service', 'Total', 'Status', 'Action']}
            rows={filtered.map((o) => [
              o._id,
              o.customerId?.customerName || '-',
              o.service,
              money(o.totalAmount),
              pill(o.status),
              <>
                {!invoiced.has(o._id) && (
                  <>
                    <button
                      type="button"
                      className="btn-action"
                      onClick={() => startEdit(o)}
                    >
                      <Pencil size={14} /> Edit
                    </button>{' '}
                    <button
                      type="button"
                      className="btn-action delete"
                      onClick={() => removeOrder(o)}
                    >
                      <Trash2 size={14} /> Delete
                    </button>{' '}
                  </>
                )}{' '}
                {action(o)}
              </>,
            ])}
          />
        </div>
      </section>
    </div>
  );
}