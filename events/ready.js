const {
    ActivityType
} = require("discord.js");

const EMOJIS = require("../utils/emojis");

const {
    BOT_NAME,
    BOT_VERSION,
    BOT_STATUS
} = require("../utils/constants");

const {
    ensureDataFile,
    loadGuilds
} = require("../utils/data");

const {
    loadCommands,
    getCommands
} = require("../handlers/commandHandler");

module.exports = async function readyEvent(
    client
) {
    ensureDataFile();

    try {
        loadCommands();

        const commands = getCommands();

        await client.application.commands.set(
            Array.from(commands.values()).map(
                command => command.data
            )
        );

        client.user.setPresence({
            activities: [
                {
                    name: String(BOT_STATUS),
                    type: ActivityType.Watching
                }
            ],
            status: "online"
        });

        const guilds = loadGuilds();

        console.log(
            "========================================"
        );

        console.log(
            `${EMOJIS.shield} ${BOT_NAME} v${BOT_VERSION}`
        );

        console.log(
            `${EMOJIS.check} Logged in as ${client.user.tag}`
        );

        console.log(
            `${EMOJIS.alert} Status: ${BOT_STATUS}`
        );

        console.log(
            `${EMOJIS.check} Onboarding enforcement is active.`
        );

        console.log(
            `${EMOJIS.user} Configured servers: ${Object.keys(guilds).length}`
        );

        console.log(
            `${EMOJIS.check} Commands loaded: ${commands.size}`
        );

        console.log(
            `${EMOJIS.check} Slash commands registered.`
        );

        console.log(
            "========================================"
        );

    } catch (error) {
        console.error(
            `${EMOJIS.alert} Failed during startup:`,
            error
        );
    }
};