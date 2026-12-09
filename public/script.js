
const slotsContainer = document.getElementById("parking-slots");
const message = document.getElementById("message");

async function loadSlots() {
    try {
        const response = await fetch("/api/slots");

        if (!response.ok) {
            throw new Error("Unable to load slots");
        }

        const slots = await response.json();

        const available = slots.filter(
            slot => slot.status === "Available"
        ).length;

        const occupied = slots.length - available;

        document.getElementById("total").textContent = slots.length;
        document.getElementById("available").textContent = available;
        document.getElementById("occupied").textContent = occupied;

        slotsContainer.innerHTML = "";

        slots.forEach(slot => {
            const isAvailable = slot.status === "Available";

            const card = document.createElement("div");
            card.className = "slot";

            const heading = document.createElement("h3");
            heading.textContent = "Slot " + slot.name;

            const status = document.createElement("p");
            status.textContent = slot.status;
            status.className = isAvailable ? "available" : "occupied";

            const button = document.createElement("button");
            button.textContent = isAvailable ? "Book Slot" : "Release Slot";

            button.addEventListener("click", () => {
                updateSlot(slot.id, isAvailable ? "book" : "release");
            });

            card.append(heading, status, button);
            slotsContainer.appendChild(card);
        });

    } catch (error) {
        message.textContent = "Error loading parking slots.";
        message.style.color = "red";
    }
}

async function updateSlot(id, action) {
    try {
        const response = await fetch(`/api/${action}/${id}`, {
            method: "POST"
        });

        const result = await response.json();

        message.textContent = result.message;
        message.style.color = response.ok ? "green" : "red";

        await loadSlots();

    } catch (error) {
        message.textContent = "Unable to update parking slot.";
        message.style.color = "red";
    }
}

loadSlots();
