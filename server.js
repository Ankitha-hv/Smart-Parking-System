
const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Parking slot data
let parkingSlots = [
  { id: 1, name: "A1", status: "Available" },
  { id: 2, name: "A2", status: "Available" },
  { id: 3, name: "A3", status: "Occupied" },
  { id: 4, name: "A4", status: "Available" },
  { id: 5, name: "B1", status: "Occupied" },
  { id: 6, name: "B2", status: "Available" },
  { id: 7, name: "B3", status: "Available" },
  { id: 8, name: "B4", status: "Available" }
];

// Get all parking slots
app.get("/api/slots", (req, res) => {
  res.json(parkingSlots);
});

// Book a parking slot
app.post("/api/book/:id", (req, res) => {
  const slot = parkingSlots.find(
    (item) => item.id === Number(req.params.id)
  );

  if (!slot) {
    return res.status(404).json({
      message: "Parking slot not found"
    });
  }

  if (slot.status === "Occupied") {
    return res.status(400).json({
      message: "Parking slot is already occupied"
    });
  }

  slot.status = "Occupied";

  res.json({
    message: "Parking slot booked successfully!",
    slot
  });
});

// Release a parking slot
app.post("/api/release/:id", (req, res) => {
  const slot = parkingSlots.find(
    (item) => item.id === Number(req.params.id)
  );

  if (!slot) {
    return res.status(404).json({
      message: "Parking slot not found"
    });
  }

  slot.status = "Available";

  res.json({
    message: "Parking slot released successfully!",
    slot
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Smart Parking Server running at http://localhost:${PORT}`);
});
