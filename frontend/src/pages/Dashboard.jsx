import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  ClipboardList,
  CircleCheck,
  FileText,
  BarChart3,
  PieChart,
  ArrowRight,
} from 'lucide-react';
import useData from '../components/useData.js';
import Table from '../components/Table.jsx';
import { LineChart, Donut } from '../components/Charts.jsx';
import { money } from '../services/api.js';
import '../css/Dashboard.css';

const date = (d) =>
  new Date(d).toLocaleDateString('en-GB').replaceAll('/', '-');

const pill = (s) => <span className={`pill ${s}`}>{s}</span>;

export const isOverdue = (i) =>
  i.status !== 'Paid' && Date.now() - new Date(i.createdAt) > 30 * 864e5;

// Records added this month, as a percentage of those that existed before
function growth(list) {
  const start = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const before = list.filter((r) => new Date(r.createdAt) < start).length;
  return before ? Math.round(((list.length - before) / before) * 100) : null;
}

function Stat({ tone, Icon, label, list }) {
  const g = growth(list);
  return (
    <div className={`stat ${tone}`}>
      <div className="stat-top">
        <span className="stat-icon">
          <Icon size={24} strokeWidth={2.2} />
        </span>
        <div className="stat-info">
          <b className="stat-value">{list.length}</b>
          <span className="stat-label">{label}</span>
        </div>
        {g !== null && (
          <em className="stat-badge" title="Added this month">
            ↑ {g}%
          </em>
        )}
      </div>
      <svg
        className="stat-wave"
        viewBox="0 0 200 44"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M0 44 C45 40 65 20 105 24 S155 22 200 4 V44Z" />
      </svg>
    </div>
  );
}

const Head = ({ Icon, title, to }) => (
  <header className="card-head">
    <div className="card-title">
      {Icon && (
        <span className="card-title-icon">
          <Icon size={18} strokeWidth={2.2} />
        </span>
      )}
      <h2>{title}</h2>
    </div>
    {to && (
      <Link to={to} className="view-all">
        View All <ArrowRight size={14} strokeWidth={2.5} />
      </Link>
    )}
  </header>
);

export default function Dashboard() {
  const customers = useData('/customers');
  const orders = useData('/work-orders');
  const invoices = useData('/invoices');
  const [range, setRange] = useState(6);

  const now = new Date();
  const points = Array.from({ length: range }, (_, i) => {
    const m = new Date(now.getFullYear(), now.getMonth() - range + 1 + i, 1);
    return {
      label: m.toLocaleString('en', { month: 'short' }),
      value: orders.data.filter((o) => {
        const d = new Date(o.createdAt);
        return d.getFullYear() === m.getFullYear() && d.getMonth() === m.getMonth();
      }).length,
    };
  });

  const paid = invoices.data.filter((i) => i.status === 'Paid').length;
  const overdue = invoices.data.filter(isOverdue).length;
  const pending = Math.max(0, invoices.data.length - paid - overdue);
  const error = customers.message || orders.message || invoices.message;

  return (
    <div className="dashboard">
      {error && (
        <p className="dash-error" role="alert">
          {error}
        </p>
      )}

      {/* Top KPI Cards */}
      <section className="stats" aria-label="Key metrics">
        <Stat
          tone="blue"
          Icon={Users}
          label="Total Customers"
          list={customers.data}
        />
        <Stat
          tone="green"
          Icon={ClipboardList}
          label="Work Orders"
          list={orders.data}
        />
        <Stat
          tone="violet"
          Icon={CircleCheck}
          label="Completed"
          list={orders.data.filter((o) => o.status === 'Completed')}
        />
        <Stat
          tone="amber"
          Icon={FileText}
          label="Invoices"
          list={invoices.data}
        />
      </section>

      {/* Charts Row */}
      <section className="row charts">
        <div className="card">
          <header className="card-head">
            <div className="card-title">
              <span className="card-title-icon">
                <BarChart3 size={18} strokeWidth={2.2} />
              </span>
              <h2>Work Order Overview</h2>
            </div>
            <select
              className="range-select"
              value={range}
              onChange={(e) => setRange(Number(e.target.value))}
              aria-label="Chart range"
            >
              <option value={6}>Last 6 Months</option>
              <option value={12}>Last 12 Months</option>
            </select>
          </header>
          <div className="chart-body">
            <LineChart points={points} />
          </div>
        </div>

        <div className="card">
          <Head Icon={PieChart} title="Invoice Status" />
          <div className="chart-body donut-wrap">
            <Donut
              parts={[
                { label: 'Paid', value: paid, color: '#0ea85c' },
                { label: 'Pending', value: pending, color: '#f98c1f' },
                { label: 'Overdue', value: overdue, color: '#0b72f0' },
              ]}
            />
          </div>
        </div>
      </section>

      {/* Tables Row */}
      <section className="row tables">
        <div className="card">
          <Head
            Icon={ClipboardList}
            title="Recent Work Orders"
            to="/work-orders"
          />
          <div className="table-scroll">
            <Table
              empty="No work orders yet."
              head={['WO ID', 'Customer', 'Service', 'Service Date', 'Total Amount', 'Status']}
              rows={orders.data.slice(0, 5).map((o) => [
                o._id,
                o.woNumber || '-',
                o.customerId?.customerName || '-',
                o.service,
                date(o.serviceDate),
                money(o.totalAmount),
                pill(o.status),
              ])}
            />
          </div>
        </div>

        <div className="card">
          <Head Icon={FileText} title="Latest Invoices" to="/invoices" />
          <div className="table-scroll">
            <Table
              empty="No invoices yet."
              head={['Invoice No', 'Work Order', 'Customer', 'Amount', 'Status']}
              rows={invoices.data.slice(0, 5).map((i) => [
                i._id,
                i.invoiceNumber,
                i.workOrderId?.woNumber || '-',
                i.customerId?.customerName || '-',
                money(i.grandTotal),
                pill(isOverdue(i) ? 'Overdue' : i.status),
              ])}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
