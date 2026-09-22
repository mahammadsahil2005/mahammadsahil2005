const mongoose = require("mongoose");
const Chat = require("./models/chat.js");

const allChats = [
    {
        from: "neha",
        to:"preeti",
        msg: "send me notes for the exam",
        created_at: new Date(),

    },
    {
        from: "sahil",
        to:"sumit",
        msg: "send me notes for the game",
        created_at: new Date(),

    },
    {
        from: "surja",
        to:"sumit",
        msg: "send me notes for the rankpush",
        created_at: new Date(),
    }
];

async function seedChats() {
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/whatsapp");
        console.log("connection successful");
        const chatCount = await Chat.countDocuments();
        if (chatCount === 0) {
            await Chat.insertMany(allChats);
            console.log("chats inserted successfully");
        } else {
            console.log("seed skipped: chats already exist");
        }
    } catch (err) {
        console.error(err);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

seedChats();