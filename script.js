
"use strict";

// =====================================
// CONFIRMTICKET - SUPABASE VERSION
// =====================================

const $ = id => document.getElementById(id);

// SUPABASE CONNECTION
const SUPABASE_URL = "https://lpsvsrsxchynmxpgjlhh.supabase.co";
const SUPABASE_KEY = "sb_publishable_GbiTukrxsKEcsgX8B36-4Q_kQxPMT-G";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

let user = null;
let events = [];
let bookings = [];
let table = "events";

// =====================================
// HELPER FUNCTIONS
// =====================================

const money = value =>
    "₹" + Number(value || 0).toLocaleString("en-IN");

const escapeHTML = value =>
    String(value ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[c]);

function notify(message) {
    alert(message);
}

// =====================================
// USER REGISTRATION
// =====================================

async function register(name, email, password, phone = "") {
    try {
        if (!name || !email || !password) {
            return notify("Enter name, email and password.");
        }

        if (password.length < 6) {
            return notify("Password must contain at least 6 characters.");
        }

        const { data, error } = await supabaseClient.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: name,
                    phone: phone
                }
            }
        });

        if (error) throw error;

        notify(
            data.session
                ? "Registration successful! You can now login."
                : "Registration submitted! Check your email to confirm your account."
        );

        return data;

    } catch (error) {
        console.error("Registration error:", error);
        notify(error.message);
    }
}

// =====================================
// USER LOGIN
// =====================================

async function login(email, password) {
    try {
        const { data, error } =
            await supabaseClient.auth.signInWithPassword({
                email,
                password
            });

        if (error) throw error;

        user = data.user;

        notify("Login successful!");

        await loadEvents();
        await loadBookings();
        await renderDatabase();

        return data;

    } catch (error) {
        console.error("Login error:", error);
        notify(error.message);
    }
}

// =====================================
// USER LOGOUT
// =====================================

async function logout() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) return notify(error.message);

    user = null;
    bookings = [];

    await loadEvents();
    renderBookings();
    await renderDatabase();

    notify("Logged out successfully.");
}

// =====================================
// LOAD EVENTS FROM SUPABASE
// =====================================

async function loadEvents() {
    try {
        const { data, error } = await supabaseClient
            .from("events")
            .select("*")
            .order("id");

        if (error) throw error;

        events = data || [];

        renderEvents();

    } catch (error) {
        console.error("Events error:", error);
        notify("Unable to load events: " + error.message);
    }
}

// =====================================
// DISPLAY EVENTS
// =====================================

function renderEvents() {
    const container = $("events-grid");

    if (!container) return;

    container.innerHTML = events.map(e => `
        <article class="event-card">
            <h3>${escapeHTML(e.title)}</h3>
            <p>${escapeHTML(e.category)}</p>
            <p>${escapeHTML(e.venue)}</p>
            <p>${money(e.price)}</p>
            <p>${e.available_seats} seats available</p>
            <button onclick="book(${e.id})">
                Book Now
            </button>
        </article>
    `).join("");
}

// =====================================
// BOOK TICKETS
// =====================================

async function book(id) {
    if (!user) {
        return notify("Please login first.");
    }

    const quantity = Number(
        prompt("Enter number of tickets:")
    );

    if (!Number.isInteger(quantity) || quantity < 1) {
        return notify("Enter a valid ticket quantity.");
    }

    try {
        const { data, error } = await supabaseClient.rpc(
            "create_booking",
            {
                p_event_id: id,
                p_quantity: quantity
            }
        );

        if (error) throw error;

        notify("Booking confirmed! Booking ID: " + data.id);

        await loadEvents();
        await loadBookings();
        await renderDatabase();

    } catch (error) {
        console.error("Booking error:", error);
        notify(error.message);
    }
}

// =====================================
// LOAD BOOKING HISTORY
// =====================================

async function loadBookings() {
    if (!user) {
        bookings = [];
        renderBookings();
        return;
    }

    try {
        const { data, error } = await supabaseClient
            .from("bookings")
            .select("*, events(title)")
            .order("booking_date", { ascending: false });

        if (error) throw error;

        bookings = data || [];

        renderBookings();

    } catch (error) {
        console.error("Bookings error:", error);
        notify("Unable to load bookings: " + error.message);
    }
}

// =====================================
// DISPLAY BOOKINGS
// =====================================

function renderBookings() {
    const container = $("bookings-list");

    if (!container) return;

    if (!user) {
        container.innerHTML = "Please login to view bookings.";
        return;
    }

    container.innerHTML = bookings.length
        ? bookings.map(b => `
            <div class="booking-card">
                <p>Booking #${b.id}</p>
                <p>${escapeHTML(b.events?.title || "Event")}</p>
                <p>Tickets: ${b.quantity}</p>
                <p>Status: ${escapeHTML(b.booking_status)}</p>
                <p>Total: ${money(b.total_amount)}</p>
                ${b.booking_status !== "Cancelled"
                    ? `<button onclick="cancelBooking(${b.id})">
                        Cancel Booking
                       </button>`
                    : ""}
            </div>
        `).join("")
        : "<p>No bookings yet.</p>";
}

// =====================================
// CANCEL BOOKING
// =====================================

async function cancelBooking(id) {
    if (!confirm("Are you sure you want to cancel this booking?")) {
        return;
    }

    try {
        const { error } = await supabaseClient.rpc(
            "cancel_booking",
            { p_booking_id: id }
        );

        if (error) throw error;

        notify("Booking cancelled successfully.");

        await loadEvents();
        await loadBookings();
        await renderDatabase();

    } catch (error) {
        console.error("Cancellation error:", error);
        notify(error.message);
    }
}

// =====================================
// DATABASE TABLE VIEW
// =====================================

async function renderDatabase() {
    const container = $("database-body");

    if (!container) return;

    const allowedTables = [
        "events",
        "profiles",
        "bookings",
        "tickets"
    ];

    if (!allowedTables.includes(table)) return;

    try {
        const { data, error } = await supabaseClient
            .from(table)
            .select("*")
            .order(
                table === "profiles" ? "created_at" : "id",
                { ascending: true }
            );

        if (error) throw error;

        container.innerHTML = (data || []).map(record => `
            <tr>
                ${Object.values(record).map(value =>
                    `<td>${escapeHTML(value)}</td>`
                ).join("")}
            </tr>
        `).join("");

        if (!data?.length) {
            container.innerHTML =
                '<tr><td colspan="20">No records found</td></tr>';
        }

    } catch (error) {
        console.error("Database error:", error);
        container.innerHTML =
            `<tr><td>${escapeHTML(error.message)}</td></tr>`;
    }
}

// =====================================
// EXPORT DATABASE
// =====================================

async function exportDB() {
    try {
        const result = {};

        for (const name of [
            "events",
            "profiles",
            "bookings",
            "tickets"
        ]) {
            const { data, error } = await supabaseClient
                .from(name)
                .select("*");

            if (error) throw error;

            result[name] = data;
        }

        const file = new Blob(
            [JSON.stringify(result, null, 2)],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(file);
        const a = document.createElement("a");

        a.href = url;
        a.download = "confirmticket-database.json";
        a.click();

        URL.revokeObjectURL(url);

    } catch (error) {
        notify("Export failed: " + error.message);
    }
}

// =====================================
// DATABASE TAB BUTTONS
// =====================================

function setupDatabaseTabs() {
    document.querySelectorAll(".db-tab").forEach(button => {
        button.onclick = async () => {
            table = button.dataset.table;
            await renderDatabase();
        };
    });
}

// =====================================
// INITIALIZATION
// =====================================

async function init() {
    try {
        const { data, error } =
            await supabaseClient.auth.getSession();

        if (error) throw error;

        user = data.session?.user || null;

        await loadEvents();
        await loadBookings();
        await renderDatabase();

        setupDatabaseTabs();

        const exportButton = $("export-database");

        if (exportButton) {
            exportButton.onclick = exportDB;
        }

    } catch (error) {
        console.error("Initialization error:", error);
    }
}

// =====================================
// AUTHENTICATION STATE CHANGES
// =====================================

supabaseClient.auth.onAuthStateChange(
    async (event, session) => {
        user = session?.user || null;

        if (event === "SIGNED_IN" ||
            event === "SIGNED_OUT") {

            await loadBookings();
            await renderDatabase();
        }
    }
);

// MAKE FUNCTIONS AVAILABLE TO HTML
window.register = register;
window.login = login;
window.logout = logout;
window.book = book;
window.cancelBooking = cancelBooking;
window.renderDatabase = renderDatabase;
window.exportDB = exportDB;

// START APPLICATION
document.addEventListener("DOMContentLoaded", init);
window.loadEvents = loadEvents;
window.loadBookings = loadBookings;
