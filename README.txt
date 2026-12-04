CONFIRMTICKET — WORKING TICKET BOOKING PROTOTYPE
=================================================

WHAT IS INCLUDED
- index.html: Home, Events, My Bookings, Database and About pages
- style.css: Original ConfirmTicket design retained, with responsive page styles
- script.js: Demo registration/login, event search/filter, booking, cancellation,
  automatic ticket totals, receipt, seat inventory, database explorer and export
- DATABASE_SETUP.sql: Optional Supabase schema and secure booking function
- README.txt: Setup and testing instructions

START THE WEBSITE
1. Extract this ZIP file.
2. Open the ConfirmTicket folder.
3. Double-click index.html, or open it with Chrome/Edge.
4. Internet is not required for the local demo after the files are extracted.

TRY THE BOOKING FLOW
1. Open Events.
2. Click Book now on an event.
3. Create a demo account (name, email, password of at least 6 characters).
4. Choose 1–10 tickets and click Confirm Booking.
5. The prototype creates a booking and demo payment record, reduces available seats,
   and shows a booking confirmation receipt.
6. Open My Bookings to see or cancel your booking.
7. Open Database in the navigation to inspect Events, Customers, Bookings and Payments.
8. Click Export database JSON to save all current prototype records.

SAMPLE LOGIN
There is no hard-coded shared account. Create your own demo account on first use.
The demo account is remembered in this browser tab/session; database records remain
in local browser storage on this browser/device.

DATABASE BEHAVIOUR
The included site is intentionally configured as a self-contained local prototype so
it works immediately without a Supabase project setup. It stores sample records in
browser localStorage. The Database navigation section displays the actual local
prototype records, and booking/cancellation actions update those records.

OPTIONAL SUPABASE DATABASE
DATABASE_SETUP.sql creates the customers, events, bookings and payments tables,
enables row-level security, adds example events, and creates the booking RPC.
Run it in Supabase SQL Editor only if you want to prepare a hosted database.
The included front end currently uses local prototype storage and does not call
Supabase. Connecting it to Supabase requires a separate production integration
and environment configuration.

IMPORTANT SECURITY / PAYMENT NOTES
- This is a college project demonstration, not a production ticketing service.
- Demo passwords are stored locally in the browser for prototype testing only.
  Never reuse a real password or put personal information into the demo.
- No real payment gateway is connected. Payment rows are clearly marked Demo paid.
- Browser localStorage is per browser/device and is not a shared online database.
- For real users, use Supabase Auth, server-side authorization and a payment provider.
