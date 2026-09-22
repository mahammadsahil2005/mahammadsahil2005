const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const Chat = require("./models/chat.js");

const app = express();
const port = process.env.PORT || 8082;

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.redirect("/chats");
});

app.get("/chats", async (req, res) => {
    try {
        const chats = await Chat.find().sort({ created_at: -1 });
        res.render("index", { chats });
    } catch (err) {
        console.error(err);
        res.status(500).send("Could not load chats");
    }
});

app.get("/chats/new", (req, res) => {
    res.render("new");
});

app.post("/chats", async (req, res) => {
    const { from, to, msg } = req.body;

    if (!from || !to || !msg) {
        return res.status(400).send("All fields are required");
    }

    try {
        await Chat.create({
            from: from.trim(),
            to: to.trim(),
            msg: msg.trim(),
            created_at: new Date()
        });

        res.redirect("/chats");
    } catch (err) {
        console.error(err);
        res.status(500).send("Could not create chat");
    }
});

app.get("/chats/:id/edit", async (req, res) => {
    try {
        const chat = await Chat.findById(req.params.id);

        if (!chat) {
            return res.status(404).send("Chat not found");
        }

        res.render("edit", { chat });
    } catch (err) {
        console.error(err);
        res.status(400).send("Invalid chat ID");
    }
});

app.post("/chats/:id/update", async (req, res) => {
    const { from, to, msg } = req.body;

    if (!from || !to || !msg) {
        return res.status(400).send("All fields are required");
    }

    try {
        const updatedChat = await Chat.findByIdAndUpdate(
            req.params.id,
            {
                from: from.trim(),
                to: to.trim(),
                msg: msg.trim()
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedChat) {
            return res.status(404).send("Chat not found");
        }

        res.redirect("/chats");
    } catch (err) {
        console.error(err);
        res.status(400).send("Could not update chat");
    }
});

app.post("/chats/:id/delete", async (req, res) => {
    try {
        const deletedChat = await Chat.findByIdAndDelete(req.params.id);

        if (!deletedChat) {
            return res.status(404).send("Chat not found");
        }

        res.redirect("/chats");
    } catch (err) {
        console.error(err);
        res.status(400).send("Could not delete chat");
    }
});

async function startServer() {
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/whatsapp");
        console.log("MongoDB connected");

        app.listen(port, () => {
            console.log(`Server running at http://localhost:${port}`);
        });
    } catch (err) {
        console.error("MongoDB connection failed:", err);
    }
}

startServer();