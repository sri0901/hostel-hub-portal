# Feature Status

## Available in the development workspace

- **Public landing page:** About and workspace details, with sign-in and registration links.
- **Authentication:** One shared sign-in route; access comes from the authenticated account role.
- **Invitations:** Admins can invite managers or residents; managers can invite email-matched resident records. Registration requires an unexpired, single-use invitation and never accepts a client-selected role.
- **Rooms and beds:** Create, edit, search, and delete rooms; capacity and occupancy are validated.
- **Residents:** Maintain contact and stay records. Active resident assignments update room occupancy.
- **Bookings:** Create and manage reservations; new bookings reject rooms without available beds.
- **Billing and payments:** Create invoices and record payments. Completed payments update invoice balances and status.
- **Documents:** Add document records, upload files up to 1 MB, and download uploaded files in the browser.
- **Analytics:** Occupancy, residents, payments, and invoice totals are calculated from workspace records.
- **Roles and notifications:** Admins have manager-invitation access; admins and managers can access management modules. Residents can read only their own stay, room, bookings, invoices, payments, and documents. Dashboard alerts are derived from pending bookings, overdue invoices, checkout-pending residents, and maintenance rooms.

Operational records, invitations, registered mock accounts, and mock tokens are persisted in browser `localStorage`; registered-account passwords are stored as hashes. Uploaded documents are stored in browser storage, not a document service. These mock workflows are for development and are not production-ready; backend authorization and durable storage are still required.

## Remaining before production

- Integrate and verify a production API for authentication and all operational resources.
- Replace mock invitation issuance and role assignment with server-managed invitations and provisioned admin accounts.
- Replace browser storage with durable, access-controlled storage for operational data and documents.
- Review resident self-service workflows and role permissions against product requirements.
- Configure production notifications and validate analytics against authoritative backend data.