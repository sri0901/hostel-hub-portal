# Feature Status

## Available in the development workspace

- **Public landing page:** About and workspace details, with sign-in and registration links.
- **Authentication:** One shared sign-in route; access comes from the authenticated account role.
- **Invitations:** Admins can invite managers or residents; managers can invite email-matched resident records. Registration requires an unexpired, single-use invitation and never accepts a client-selected role.
- **Rooms and beds:** Create, edit, search, and delete rooms; capacity and occupancy are validated.
- **Residents:** Staff maintain contact and stay records; active assignments update room occupancy. Residents can review their own stay and request a checkout date for staff approval.
- **Bookings:** Create and manage reservations; new bookings reject rooms without available beds.
- **Billing and payments:** Staff create invoices and verify payments. Residents can submit a payment intent against their own outstanding invoice; it stays pending until staff confirms receipt.
- **Documents:** Add document records, upload files up to 1 MB, and download uploaded files in the browser.
- **Analytics:** Occupancy, residents, payments, and invoice totals are calculated from workspace records.
- **Roles and notifications:** Admins manage staff invitations and all operational modules. Managers manage hostel operations and can invite linked residents, but cannot invite managers. Residents can read only their own stay, room, bookings, invoices, payments, and documents, and can submit checkout and payment-intent requests. Dashboard alerts are derived from pending bookings, overdue invoices, checkout-pending residents, and maintenance rooms.

Operational records, invitations, registered mock accounts, and mock tokens are persisted in browser `localStorage`; registered-account passwords are stored as hashes. Uploaded documents are stored in browser storage, not a document service. These mock workflows are for development and are not production-ready; backend authorization and durable storage are still required.

## Remaining before production

- Integrate and verify a production API for authentication and all operational resources.
- Replace mock invitation issuance and role assignment with server-managed invitations and provisioned admin accounts.
- Implement server-authorized checkout requests and payment-intent review; connect confirmed payments to a real payment or reconciliation workflow.
- Replace browser storage with durable, access-controlled storage for operational data and documents.
- Review resident self-service workflows and role permissions against production product requirements.
- Configure production notifications and validate analytics against authoritative backend data.