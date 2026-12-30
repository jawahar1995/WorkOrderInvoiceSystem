import { useState } from 'react';
import api, { money } from '../services/api.js';
import useData from '../components/useData.js';
import Table from '../components/Table.jsx';

export default function WorkOrders() {
  const { data, message, run } = useData('/work-orders');
  const customers = useData('/customers').data;
  const invoices = useData('/invoices');
  const [qty, setQty] = useState(1);
  const [price, setPrice] = useState('');
  const invoiced = new Set(invoices.data.map((i) => i.workOrderId?._id));
  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    if (await run(() => api.post('/work-orders', Object.fromEntries(new FormData(form))), 'Work order created')) {
      form.reset(); setQty(1); setPrice('');
    }
  };
  const action = (o) => {
    if (invoiced.has(o._id)) return 'Invoiced';
    if (o.status === 'Pending')
      return <button onClick={() => run(() => api.put(`/work-orders/${o._id}`, { status: 'Completed' }), 'Marked completed')}>Mark completed</button>;
    return <button onClick={() => run(async () => {
      await api.post(`/work-orders/${o._id}/invoice`);
      await invoices.run(async () => {}, '');
    }, 'Invoice generated')}>Generate invoice</button>;
  };
  return (<>
    <h1>Work orders</h1>
    <form className="panel grid" onSubmit={submit}>
      <label>Customer<select name="customerId" required defaultValue="">
        <option value="" disabled>Select customer</option>
        {customers.map((c) => <option key={c._id} value={c._id}>{c.customerName}</option>)}
      </select></label>
      <label>Service<input name="service" required placeholder="AC Maintenance" /></label>
      <label>Quantity<input name="quantity" type="number" min="1" required value={qty} onChange={(e) => setQty(e.target.value)} /></label>
      <label>Unit price<input name="unitPrice" type="number" min="0.01" step="0.01" required value={price} onChange={(e) => setPrice(e.target.value)} /></label>
      <label>Service address<input name="serviceAddress" required /></label>
      <label>Service date<input name="serviceDate" type="date" required /></label>
      <p>Total: <b>{money(qty * price)}</b></p>
      <button>Create work order</button>
    </form>
    <p role="status">{message}</p>
    <Table empty="No work orders yet." head={['Customer', 'Service', 'Total', 'Status', 'Action']}
      rows={data.map((o) => [o._id, o.customerId?.customerName, o.service, money(o.totalAmount), o.status, action(o)])} />
  </>);
}
