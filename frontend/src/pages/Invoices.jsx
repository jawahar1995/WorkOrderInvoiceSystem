import { useMemo, useState } from 'react';
import {
  FileText,
  Search,
  Download,
  Mail,
  CheckCircle2,
  LoaderCircle,
} from 'lucide-react';
import api, { errorText, money } from '../services/api.js';
import useData from '../components/useData.js';
import Table from '../components/Table.jsx';
import '../css/Invoices.css';

export default function Invoices() {
  const { data, message } = useData('/invoices');
  const [query, setQuery] = useState('');
  const [sendingId, setSendingId] = useState(null);
  const [emailFeedback, setEmailFeedback] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [downloadedId, setDownloadedId] = useState(null);
  const [downloadError, setDownloadError] = useState('');

  const summary = useMemo(() => {
    const subtotal = data.reduce((sum, i) => sum + (Number(i.subtotal) || 0), 0);
    const gst = data.reduce((sum, i) => sum + (Number(i.gst) || 0), 0);
    const grandTotal = data.reduce((sum, i) => sum + (Number(i.grandTotal) || 0), 0);
    return { subtotal, gst, grandTotal };
  }, [data]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data;
    return data.filter((i) =>
      [i.invoiceNumber, i.customerId?.customerName, i.workOrderId?.woNumber]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [data, query]);

  const handleSendEmail = async (invoice) => {
    setSendingId(invoice._id);
    setEmailFeedback(null);
    try {
      const response = await api.post(`/invoices/${invoice._id}/send-email`);
      setEmailFeedback({
        id: invoice._id,
        success: true,
        message: response.data.message || 'Invoice email sent',
      });
    } catch (error) {
      setEmailFeedback({
        id: invoice._id,
        success: false,
        message: errorText(error),
      });
    } finally {
      setSendingId(null);
    }
  };

  const handleDownload = async (invoice) => {
    setDownloadingId(invoice._id);
    setDownloadedId(null);
    setDownloadError('');

    try {
      const response = await api.get(`/invoices/${invoice._id}/pdf`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${invoice.invoiceNumber || 'invoice'}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      setDownloadedId(invoice._id);
    } catch (error) {
      setDownloadError(
        error.response?.data?.message || 'Could not download the invoice PDF'
      );
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="invoices-page">
      <header className="page-head">
        <div className="page-title">
          <span className="page-icon">
            <FileText size={20} strokeWidth={2.2} />
          </span>
          <div>
            <h1>Invoices</h1>
            <p>Download GST PDFs and email bills to customers.</p>
          </div>
        </div>
        <span className="count-pill">{data.length} invoices</span>
      </header>

      <section className="summary-strip" aria-label="Invoice totals">
        <div className="mini-stat">
          <span>Subtotal</span>
          <strong>{money(summary.subtotal)}</strong>
        </div>
        <div className="mini-stat">
          <span>GST (9%)</span>
          <strong>{money(summary.gst)}</strong>
        </div>
        <div className="mini-stat highlight">
          <span>Grand total</span>
          <strong>{money(summary.grandTotal)}</strong>
        </div>
      </section>

      {message && (
        <p className="status-msg" role="status">
          <CheckCircle2 size={16} />
          <span>{message}</span>
        </p>
      )}

      {downloadError && (
        <p className="status-msg error" role="alert">
          <span>{downloadError}</span>
        </p>
      )}

      <section className="card table-card" aria-label="Invoice list">
        <div className="card-head table-head">
          <h2>All invoices</h2>
          <label className="search-box">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search invoice no or customer..."
              aria-label="Search invoices"
            />
          </label>
        </div>

        <div className="table-scroll">
          <Table
            empty={
              query
                ? 'No invoices match your search.'
                : 'No invoices yet. Complete a work order, then generate one.'
            }
            head={[
              'Invoice no',
              'Customer',
              'Subtotal',
              'GST (9%)',
              'Grand total',
              'Actions',
            ]}
            rows={filtered.map((i) => [
              i._id,
              i.invoiceNumber,
              i.customerId?.customerName || '-',
              money(i.subtotal),
              money(i.gst),
              <strong key="total" className="amt-strong">
                {money(i.grandTotal)}
              </strong>,
              <div key="actions" className="row-actions">
                <button
                  type="button"
                  className={`btn-pdf ${downloadedId === i._id ? 'downloaded' : ''}`}
                  disabled={downloadingId === i._id}
                  onClick={() => handleDownload(i)}
                  aria-label={`Download PDF for invoice ${i.invoiceNumber}`}
                >
                  {downloadingId === i._id ? (
                    <LoaderCircle className="spin" size={14} />
                  ) : downloadedId === i._id ? (
                    <CheckCircle2 size={14} />
                  ) : (
                    <Download size={14} />
                  )}
                  {downloadingId === i._id
                    ? 'Preparing...'
                    : downloadedId === i._id
                      ? 'Downloaded'
                      : 'Download PDF'}
                </button>
                <button
                  type="button"
                  className="btn-mail"
                  disabled={sendingId !== null}
                  onClick={() => handleSendEmail(i)}
                >
                  {sendingId === i._id ? (
                    <LoaderCircle className="spin" size={14} />
                  ) : (
                    <Mail size={14} />
                  )}
                  {sendingId === i._id ? 'Sending...' : 'Send email'}
                </button>
                {emailFeedback?.id === i._id && (
                  <span
                    className={`email-feedback ${emailFeedback.success ? 'success' : 'error'}`}
                    role={emailFeedback.success ? 'status' : 'alert'}
                  >
                    {emailFeedback.message}
                  </span>
                )}
              </div>,
            ])}
          />
        </div>
      </section>
    </div>
  );
}
