# User Guide

## 1. Overview

NEXUS Gaming Center Booking System lets customers reserve a gaming station for a chosen time and lets staff manage station availability. Everything happens in the browser; no account or payment is required in this version.

## 2. Opening the application

- During development: <http://localhost:5173>
- From the production build: <http://localhost:3001>

You will land on the **Devices** page.

> Screenshot placeholder: `docs/images/devices-page.png` — device grid and booking form.

## 3. Booking a station

1. On the **Devices** page, review the station cards. Each card shows the name, type, hourly rate and status.
2. Click an **Available** station card. It is highlighted and selected in the booking form. A station marked **Under maintenance** cannot be selected.
3. In **Book a session**:
   - **Your name** – the name shown on the reservation.
   - **Starts at** – date and local time when the session begins.
   - **Duration (hours)** – length of the session. Use `0.5` steps; the maximum is 24 hours.
4. The **Session price** box updates automatically. Discounts are applied from 2 hours (10%) and 4 hours (20%).
5. Click **Confirm booking**.
   - On success: a message shows the booking number and the station becomes bookable only after your reserved time.
   - If the slot is already reserved, an error explains the conflict and nothing is saved.

> Screenshot placeholder: `docs/images/booking-form.png` — form with price preview.

### Rules to keep in mind

- You cannot book a station that is under maintenance.
- A session starting exactly when another one ends is allowed.
- A cancelled booking does not block the slot.

## 4. Viewing and cancelling bookings

1. Open **Bookings** in the top navigation.
2. Use the **All / Confirmed / Cancelled** filters to narrow the list.
3. Each row shows the device, customer, start/end times, duration, total price and status.
4. To cancel, click **Cancel** on a confirmed booking. The status changes to `cancelled` and the station becomes available for that time again.

> Screenshot placeholder: `docs/images/bookings-page.png` — booking table with status pills and Cancel action.

## 5. Administrator tasks

1. Open **Admin** in the top navigation.
2. In **Device status**, find the station and click:
   - **Mark maintenance** – take it out of service; new bookings will be refused.
   - **Mark available** – return it to service.
3. The change is saved immediately and the status badge updates.
4. **All reservations** shows the full schedule for planning purposes.

> Screenshot placeholder: `docs/images/admin-page.png` — device status table and reservation overview.

## 6. Frequently asked questions

**Why is my booking rejected?** The selected station may be under maintenance or another confirmed booking overlaps your interval. Choose another time or station.

**Why is the price different from the hourly rate?** Long sessions receive a discount: 10% from 2 hours and 20% from 4 hours. The quote box shows the subtotal, discount and final total.

**Can I book half an hour?** Yes. Enter `0.5` in the duration field. Only values greater than 0 and up to 24 are accepted.

**Does cancelling delete the record?** No. Cancelled bookings stay in the list for history but no longer block the station.
