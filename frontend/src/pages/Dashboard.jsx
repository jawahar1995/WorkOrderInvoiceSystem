import useData from '../components/useData.js';

export default function Dashboard() {
  const customers = useData('/customers'), orders = useData('/work-orders'), invoices = useData('/invoices');
  const stats = [['Customers', customers.data.length], ['Work orders', orders.data.length],
    ['Completed', orders.data.filter((o) => o.status === 'Completed').length], ['Invoices', invoices.data.length]];
  return (<>
    <h1>Dashboard</h1><p role="status">{customers.message}</p>
    <div className="grid">{stats.map(([label, n]) => <div className="panel" key={label}><b>{n}</b><br />{label}</div>)}</div>
  </>);
}
