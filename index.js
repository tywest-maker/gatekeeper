const {
    Client,
    GatewayIntentBits
} = require("discord.js");

const config = require("./config");

const eventHandler = require("./handlers/eventHandler");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ]
});

eventHandler(client);

client.login(config.TOKEN);