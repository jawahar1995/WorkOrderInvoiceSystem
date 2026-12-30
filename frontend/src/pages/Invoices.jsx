import api, { money } from '../services/api.js';
import useData from '../components/useData.js';
import Table from '../components/Table.jsx';

export default function Invoices() {
  const { data, message, run } = useData('/invoices');
  return (<>
    <h1>Invoices</h1><p role="status">{message}</p>
    <Table empty="No invoices yet. Complete a work order, then generate one."
      head={['Invoice no', 'Customer', 'Subtotal', 'GST (9%)', 'Grand total', 'Actions']}
      rows={data.map((i) => [i._id, i.invoiceNumber, i.customerId?.customerName, money(i.subtotal), money(i.gst), money(i.grandTotal),
        <><a href={`/api/invoices/${i._id}/pdf`}>Download PDF</a>{' '}
          <button onClick={() => run(() => api.post(`/invoices/${i._id}/send-email`), 'Email sent')}>Send email</button></>])} />
  </>);
}
