const {
    getCommands
} = require("../handlers/commandHandler");

module.exports = async function interactionCreate(
    interaction
) {
    if (!interaction.isChatInputCommand()) {
        return;
    }

    const commands = getCommands();

    const command = commands.get(
        interaction.commandName
    );

    if (!command) {
        console.warn(
            `[COMMAND HANDLER] Unknown command: /${interaction.commandName}`
        );

        return;
    }

    try {
        await command.execute(interaction);
    } catch (error) {
        console.error(
            `[COMMAND ERROR] /${interaction.commandName}`,
            error
        );

        const errorMessage =
            "<:triangle_alert:1524225061127717065> **Gatekeeper Error**\nSomething went wrong while processing that command.";

        try {
            if (
                interaction.replied ||
                interaction.deferred
            ) {
                await interaction.followUp({
                    content: errorMessage,
                    ephemeral: true
                });
            } else {
                await interaction.reply({
                    content: errorMessage,
                    ephemeral: true
                });
            }
        } catch (replyError) {
            console.error(
                "[COMMAND ERROR] Failed to send error response:",
                replyError
            );
        }
    }
};