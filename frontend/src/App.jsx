import { NavLink, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard.jsx';
import Customers from './pages/Customers.jsx';
import WorkOrders from './pages/WorkOrders.jsx';
import Invoices from './pages/Invoices.jsx';

const pages = [['/', 'Dashboard', Dashboard], ['/customers', 'Customers', Customers],
  ['/work-orders', 'Work orders', WorkOrders], ['/invoices', 'Invoices', Invoices]];

export default () => (
  <>
    <nav>{pages.map(([to, label]) => <NavLink key={to} to={to} end>{label}</NavLink>)}</nav>
    <main><Routes>{pages.map(([path, , Page]) => <Route key={path} path={path} element={<Page />} />)}</Routes></main>
  </>
);
