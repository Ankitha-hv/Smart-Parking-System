const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const HOURLY_RATE = 20;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Parking slot information
let parkingSlots = [
    { id: 1, name: "A1", area: "Ground Floor", zone: "Zone A", status: "Available" },
    { id: 2, name: "A2", area: "Ground Floor", zone: "Zone A", status: "Available" },
    { id: 3, name: "A3", area: "Ground Floor", zone: "Zone A", status: "Occupied" },
    { id: 4, name: "A4", area: "Ground Floor", zone: "Zone A", status: "Available" },
    { id: 5, name: "B1", area: "First Floor", zone: "Zone B", status: "Occupied" },
    { id: 6, name: "B2", area: "First Floor", zone: "Zone B", status: "Available" },
    { id: 7, name: "B3", area: "First Floor", zone: "Zone B", status: "Available" },
    { id: 8, name: "B4", area: "First Floor", zone: "Zone B", status: "Available" }
];

let bookings = [];
let nextBookingId = 1001;

// Get parking slots
app.get("/api/slots", (req, res) => {
    res.json({
        slots: parkingSlots,
        total: parkingSlots.length,
        available: parkingSlots.filter(s => s.status === "Available").length,
        occupied: parkingSlots.filter(s => s.status === "Occupied").length,
        hourlyRate: HOURLY_RATE
    });
});

// Get booking history
app.get("/api/bookings", (req, res) => {
    res.json(bookings.slice().reverse());
});

// Book a parking slot
app.post("/api/book/:id", (req, res) => {
    const slot = parkingSlots.find(
        s => s.id === Number(req.params.id)
    );

    const hours = Number(req.body.durationHours);

    if (!slot) {
        return res.status(404).json({ message: "Slot not found." });
    }

    if (slot.status !== "Available") {
        return res.status(409).json({ message: "Slot is already occupied." });
    }

    if (!Number.isInteger(hours) || hours < 1 || hours > 24) {
        return res.status(400).json({
            message: "Choose between 1 and 24 hours."
        });
    }

    const amount = hours * HOURLY_RATE;

    const booking = {
        bookingId: nextBookingId++,
        slotName: slot.name,
        slotId: slot.id,
        area: slot.area,
        zone: slot.zone,
        durationHours: hours,
        hourlyRate: HOURLY_RATE,
        amount: amount,
        bookingStatus: "Booked",
        paymentStatus: "Paid (Demo)",
        bookedAt: new Date().toISOString()
    };

    slot.status = "Occupied";
    bookings.push(booking);

    res.status(201).json({
        message: "Booking confirmed successfully!",
        booking: booking
    });
});

// Release a parking slot
app.post("/api/release/:id", (req, res) => {
    const slot = parkingSlots.find(
        s => s.id === Number(req.params.id)
    );

    if (!slot) {
        return res.status(404).json({ message: "Slot not found." });
    }

    if (slot.status !== "Occupied") {
        return res.status(409).json({ message: "Slot is already available." });
    }

    slot.status = "Available";

    const booking = bookings
        .slice()
        .reverse()
        .find(b => b.slotId === slot.id && b.bookingStatus === "Booked");

    if (booking) {
        booking.bookingStatus = "Released";
        booking.releasedAt = new Date().toISOString();
    }

    res.json({
        message: `Slot ${slot.name} released successfully!`
    });
});

app.listen(PORT, () => {
    console.log(`Smart Parking running on port ${PORT}`);
});