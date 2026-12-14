const HOURLY_RATE = 20;

let slots = [];
let selectedSlotId = null;

const get = id => document.getElementById(id);

// Load parking information
async function loadDashboard() {
    try {
        const response = await fetch("/api/slots");
        if (!response.ok) throw new Error("Unable to load slots.");

        const data = await response.json();

        slots = data.slots;

        get("totalSlots").textContent = data.total;
        get("availableSlots").textContent = data.available;
        get("occupiedSlots").textContent = data.occupied;

        renderSlots();
        updateEstimate();
        await loadBookings();

    } catch (error) {
        showMessage(error.message, true);
    }
}

// Display parking slots
function renderSlots() {
    get("groundSlots").innerHTML = "";
    get("firstSlots").innerHTML = "";

    slots.forEach(slot => {
        const button = document.createElement("button");

        button.type = "button";

        const available = slot.status === "Available";

        button.className =
            `slot ${available ? "available" : "occupied"}`;

        if (selectedSlotId === slot.id) {
            button.classList.add("selected");
        }

        button.innerHTML = `
            <strong>${slot.name}</strong>
            <span>${slot.status}</span>
        `;

        if (available) {
            button.addEventListener("click", () => {
                selectedSlotId = slot.id;

                get("selectedSlot").textContent =
                    `Selected: ${slot.name} - ${slot.area} - ${slot.zone}`;

                get("bookBtn").disabled = false;

                renderSlots();
            });
        } else {
            button.addEventListener("click", () => {
                if (confirm(`Release slot ${slot.name}?`)) {
                    releaseSlot(slot.id);
                }
            });

            button.innerHTML = `
                <strong>${slot.name}</strong>
                <span>Occupied - Release</span>
            `;
        }

        const container =
            slot.area === "Ground Floor"
                ? get("groundSlots")
                : get("firstSlots");

        container.appendChild(button);
    });

    if (selectedSlotId !== null) {
        const selected = slots.find(s => s.id === selectedSlotId);

        if (!selected || selected.status !== "Available") {
            selectedSlotId = null;
            get("selectedSlot").textContent = "No slot selected";
            get("bookBtn").disabled = true;
        }
    }
}

// Calculate parking fee
function updateEstimate() {
    const hours = Number(get("duration").value);

    const total = hours * HOURLY_RATE;

    get("durationText").textContent =
        `${hours} ${hours === 1 ? "Hour" : "Hours"}`;

    get("estimatedTotal").textContent = `₹${total}`;
}

// Book selected slot
async function bookSelectedSlot() {
    if (selectedSlotId === null) {
        showMessage("Please select a parking slot.", true);
        return;
    }

    const hours = Number(get("duration").value);

    get("bookBtn").disabled = true;

    try {
        const response = await fetch(
            `/api/book/${selectedSlotId}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    durationHours: hours
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        showMessage(
            `${data.message} Booking ID: ${data.booking.bookingId}. Demo payment: ₹${data.booking.amount}.`
        );

        selectedSlotId = null;

        get("selectedSlot").textContent = "No slot selected";

        await loadDashboard();

    } catch (error) {
        showMessage(error.message, true);
        get("bookBtn").disabled = false;
    }
}

// Release parking slot
async function releaseSlot(id) {
    try {
        const response = await fetch(
            `/api/release/${id}`,
            {
                method: "POST"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        showMessage(data.message);

        await loadDashboard();

    } catch (error) {
        showMessage(error.message, true);
    }
}

// Display booking history
async function loadBookings() {
    const response = await fetch("/api/bookings");

    if (!response.ok) return;

    const bookings = await response.json();

    const history = get("bookingHistory");

    history.innerHTML = "";

    if (bookings.length === 0) {
        history.innerHTML =
            '<p class="description">No bookings yet.</p>';
        return;
    }

    bookings.forEach(booking => {
        const item = document.createElement("div");

        item.className = "history-item";

        const date = new Date(
            booking.bookedAt
        ).toLocaleString();

        const top = document.createElement("div");
        top.className = "history-top";

        const name = document.createElement("span");
        name.textContent =
            `${booking.slotName} - #${booking.bookingId}`;

        const amount = document.createElement("span");
        amount.textContent = `₹${booking.amount}`;

        top.append(name, amount);

        const details = document.createElement("p");
        details.textContent =
            `${booking.area} | ${booking.durationHours} hour(s) | ${date}`;

        const status = document.createElement("p");
        status.textContent =
            `Booking: ${booking.bookingStatus} | Payment: ${booking.paymentStatus}`;

        item.append(top, details, status);
        history.appendChild(item);
    });
}

// Display messages
function showMessage(message, isError = false) {
    get("message").textContent = message;

    get("message").classList.toggle(
        "error",
        isError
    );
}

// Event listeners
get("duration").addEventListener(
    "change",
    updateEstimate
);

get("bookBtn").addEventListener(
    "click",
    bookSelectedSlot
);

get("refreshBtn").addEventListener(
    "click",
    loadDashboard
);

// Start application
loadDashboard();