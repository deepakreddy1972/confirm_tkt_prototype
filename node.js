require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { createClient } = require("@supabase/supabase-js");

const app = express();

app.use(cors());
app.use(express.json());

// Connect to Supabase
const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_KEY
);

// Home API
app.get("/", (req, res) => {
    res.send("ConfirmTicket API is running!");
});

// Get all events
app.get("/api/events", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("events")
            .select("*")
            .order("id", { ascending: true });

        if (error) throw error;

        res.json({
            success: true,
            events: data
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Get a particular event
app.get("/api/events/:id", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("events")
            .select("*")
            .eq("id", req.params.id)
            .single();

        if (error) throw error;

        res.json({
            success: true,
            event: data
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`ConfirmTicket server running on port ${PORT}`);
});
