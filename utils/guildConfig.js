const {
    loadGuilds,
    saveGuilds,
    createGuildConfig
} = require("./data");

function getGuildConfig(guildId) {
    const guilds = loadGuilds();

    return (
        guilds[guildId] ||
        null
    );
}

function updateGuildConfig(
    guildId,
    updates
) {
    const guilds = loadGuilds();

    const current =
        guilds[guildId] ||
        createGuildConfig(guildId);

    guilds[guildId] = {
        ...current,
        ...updates
    };

    return saveGuilds(guilds);
}

module.exports = {
    getGuildConfig,
    createGuildConfig,
    updateGuildConfig
};