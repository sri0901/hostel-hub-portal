# Feature Status

## Available in the development workspace

- **Public landing page:** About and workspace details, with sign-in and registration links.
- **Authentication:** Sign-in, registration, protected routes, and mock accounts for local development.
- **Role-specific sign-in:** Staff and residents have separate sign-in entry points; the authenticated account role, not the selected screen, determines access.
- **Rooms and beds:** Create, edit, search, and delete rooms; capacity and occupancy are validated.
- **Residents:** Maintain contact and stay records. Active resident assignments update room occupancy.
- **Bookings:** Create and manage reservations; new bookings reject rooms without available beds.
- **Billing and payments:** Create invoices and record payments. Completed payments update invoice balances and status.
- **Documents:** Add document records, upload files up to 1 MB, and download uploaded files in the browser.
- **Analytics:** Occupancy, residents, payments, and invoice totals are calculated from workspace records.
- **Roles and notifications:** Admins and managers can access management modules. Residents see a restricted dashboard. Dashboard alerts are derived from pending bookings, overdue invoices, checkout-pending residents, and maintenance rooms.

Operational records are served by a development mock API and persisted in browser `localStorage`. Mock authentication accounts exist only in memory. Uploaded documents are stored in browser storage, not a document service. These mock workflows are for development and are not production-ready.

## Remaining before production

- Integrate and verify a production API for authentication and all operational resources.
- Replace open staff-role assignment with admin-provisioned staff accounts and manager-issued, single-use resident enrollment invitations.
- Replace browser storage with durable, access-controlled storage for operational data and documents.
- Implement resident self-service workflows and review role permissions against product requirements.
- Configure production notifications and validate analytics against authoritative backend data.