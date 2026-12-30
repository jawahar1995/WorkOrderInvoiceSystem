# Work Order & Invoice Management System
React + Express + MongoDB. Flow: Customer → Work order → Completed → Invoice → PDF / Email.

## Run
Needs Node 20+ and MongoDB (local or Atlas).

    cd backend && npm install && cp .env.example .env && npm run dev
    cd frontend && npm install && npm run dev     # second terminal

Open http://localhost:5173. For Gmail, set SMTP_PASS to an App Password.

## API (prefix /api)
| Method | Route |
|---|---|
| GET, POST | /customers |
| GET, POST | /work-orders |
| PUT | /work-orders/:id |
| POST | /work-orders/:id/invoice |
| GET | /invoices, /invoices/:id, /invoices/:id/pdf |
| POST | /invoices/:id/send-email |

## Rules
- A work order needs an existing customer; totals are calculated on the server.
- Only completed orders can be invoiced, once each. GST is 9%.
- There is no login. Add authentication before deploying.
