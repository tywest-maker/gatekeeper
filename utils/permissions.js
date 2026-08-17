function isGuildOwner(interaction) {
    if (!interaction.guild) {
        return false;
    }

    return (
        interaction.user.id ===
        interaction.guild.ownerId
    );
}

function canManageGatekeeper(
    interaction
) {
    return isGuildOwner(
        interaction
    );
}

module.exports = {
    isGuildOwner,
    canManageGatekeeper
};