import { useMemo, useState } from 'react';
import { Users, Plus, Search, Copy, CheckCircle2 } from 'lucide-react';
import api from '../services/api.js';
import useData from '../components/useData.js';
import Table from '../components/Table.jsx';
import '../css/Customers.css';

const fields = [
  ['customerName', 'Customer name', 'text', 'e.g. Kumar Traders'],
  ['email', 'Email', 'email', 'name@company.in'],
  ['phone', 'Phone number', 'tel', '+91 00000 00000'],
  ['customerAddress', 'Customer address', 'text', 'Street, area, city, pincode'],
  ['billingAddress', 'Billing address', 'text', 'Same as customer address or GST billing address'],
];

export default function Customers() {
  const { data, message, run } = useData('/customers');
  const [query, setQuery] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [customerAddr, setCustomerAddr] = useState('');
  const [billingAddr, setBillingAddr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    setSubmitting(true);
    try {
      const ok = await run(
        () => api.post('/customers', Object.fromEntries(new FormData(form))),
        'Customer saved'
      );
      if (ok) {
        form.reset();
        setCustomerAddr('');
        setBillingAddr('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data;
    return data.filter((c) =>
      [c.customerName, c.email, c.phone, c.customerAddress, c.billingAddress]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [data, query]);

  return (
    <div className="customers-page">
      <header className="page-head">
        <div className="page-title">
          <span className="page-icon">
            <Users size={20} strokeWidth={2.2} />
          </span>
          <div>
            <h1>Customers</h1>
            <p>Add new accounts and manage contact details.</p>
          </div>
        </div>
        <span className="count-pill">{data.length} total</span>
      </header>

      <section className="card form-card" aria-label="Add customer">
        <div className="card-head">
          <h2>New customer</h2>
        </div>

        <form className="customer-form" onSubmit={submit}>
          <div className="form-grid">
            {fields.map(([name, label, type, placeholder]) => {
              const isAddr = name === 'customerAddress' || name === 'billingAddress';
              const value =
                name === 'customerAddress'
                  ? customerAddr
                  : name === 'billingAddress'
                  ? billingAddr
                  : undefined;

              return (
                <label
                  key={name}
                  className={`field ${name === 'billingAddress' ? 'field-span-2' : ''}`}
                >
                  <span className="field-label">
                    {label}
                    {name === 'billingAddress' && (
                      <button
                        type="button"
                        className="copy-addr"
                        onClick={() => setBillingAddr(customerAddr)}
                        disabled={!customerAddr.trim()}
                      >
                        <Copy size={13} />
                        Same as customer
                      </button>
                    )}
                  </span>
                  <input
                    name={name}
                    type={type}
                    required
                    placeholder={placeholder}
                    {...(isAddr
                      ? {
                          value,
                          onChange: (e) =>
                            name === 'customerAddress'
                              ? setCustomerAddr(e.target.value)
                              : setBillingAddr(e.target.value),
                        }
                      : {})}
                  />
                </label>
              );
            })}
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
            <button type="submit" className="btn-primary" disabled={submitting}>
              <Plus size={17} strokeWidth={2.4} />
              {submitting ? 'Saving...' : 'Save customer'}
            </button>
          </div>
        </form>
      </section>

      <section className="card table-card" aria-label="Customer directory">
        <div className="card-head table-head">
          <h2>Customer directory</h2>
          <label className="search-box">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, email, phone..."
              aria-label="Search customers"
            />
          </label>
        </div>

        <div className="table-scroll">
          <Table
            empty={
              query
                ? 'No customers match your search.'
                : 'No customers yet. Add one above.'
            }
            head={['Name', 'Email', 'Phone']}
            rows={filtered.map((c) => [c._id, c.customerName, c.email, c.phone])}
          />
        </div>
      </section>
    </div>
  );
}
