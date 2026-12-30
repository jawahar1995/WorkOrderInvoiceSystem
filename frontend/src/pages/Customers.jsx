import api from '../services/api.js';
import useData from '../components/useData.js';
import Table from '../components/Table.jsx';

const fields = [['customerName', 'Customer name'], ['email', 'Email', 'email'], ['phone', 'Phone number', 'tel'],
  ['customerAddress', 'Customer address'], ['billingAddress', 'Billing address']];

export default function Customers() {
  const { data, message, run } = useData('/customers');
  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    if (await run(() => api.post('/customers', Object.fromEntries(new FormData(form))), 'Customer saved')) form.reset();
  };
  return (<>
    <h1>Customers</h1>
    <form className="panel grid" onSubmit={submit}>
      {fields.map(([name, label, type = 'text']) => <label key={name}>{label}<input name={name} type={type} required /></label>)}
      <button>Save customer</button>
    </form>
    <p role="status">{message}</p>
    <Table empty="No customers yet. Add one above." head={['Name', 'Email', 'Phone']}
      rows={data.map((c) => [c._id, c.customerName, c.email, c.phone])} />
  </>);
}
