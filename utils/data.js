const fs = require("fs");
const path = require("path");

const EMOJIS = require("./emojis");

const DATA_DIR = path.join(
    __dirname,
    "..",
    "data"
);

const GUILDS_FILE = path.join(
    DATA_DIR,
    "guilds.json"
);

function ensureDataFile() {
    try {
        if (!fs.existsSync(DATA_DIR)) {
            fs.mkdirSync(DATA_DIR, {
                recursive: true
            });
        }

        if (!fs.existsSync(GUILDS_FILE)) {
            fs.writeFileSync(
                GUILDS_FILE,
                "{}",
                "utf8"
            );
        }
    } catch (error) {
        console.error(
            `${EMOJIS.alert} [DATA ERROR] Failed to prepare guild data:`,
            error
        );
    }
}

function loadGuilds() {
    ensureDataFile();

    try {
        const data = fs.readFileSync(
            GUILDS_FILE,
            "utf8"
        );

        return JSON.parse(
            data || "{}"
        );
    } catch (error) {
        console.error(
            `${EMOJIS.alert} [DATA ERROR] Failed to read guilds.json:`,
            error
        );

        return {};
    }
}

function saveGuilds(guilds) {
    ensureDataFile();

    try {
        fs.writeFileSync(
            GUILDS_FILE,
            JSON.stringify(
                guilds,
                null,
                4
            ),
            "utf8"
        );

        return true;
    } catch (error) {
        console.error(
            `${EMOJIS.alert} [DATA ERROR] Failed to save guilds.json:`,
            error
        );

        return false;
    }
}

function createGuildConfig(guildId) {
    const guilds = loadGuilds();

    if (!guilds[guildId]) {
        guilds[guildId] = {
            enabled: true,
            onboardingChannels: [],
            logChannel: null,
            bypassUsers: []
        };

        saveGuilds(guilds);
    }

    return guilds[guildId];
}

module.exports = {
    ensureDataFile,
    loadGuilds,
    saveGuilds,
    createGuildConfig
};