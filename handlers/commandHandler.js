const fs = require("fs");
const path = require("path");

const commands = new Map();

function loadCommands() {
    const commandsPath = path.join(
        __dirname,
        "..",
        "commands"
    );

    if (!fs.existsSync(commandsPath)) {
        return commands;
    }

    const commandFiles = fs
        .readdirSync(commandsPath)
        .filter(file => file.endsWith(".js"));

    for (const file of commandFiles) {
        const filePath = path.join(
            commandsPath,
            file
        );

        delete require.cache[
            require.resolve(filePath)
        ];

        const command = require(filePath);

        if (
            !command.data ||
            !command.execute
        ) {
            console.warn(
                `[COMMAND HANDLER] ${file} is missing data or execute.`
            );

            continue;
        }

        commands.set(
            command.data.name,
            command
        );

        console.log(
            `[COMMAND HANDLER] Loaded /${command.data.name}`
        );
    }

    return commands;
}

function getCommands() {
    return commands;
}

module.exports = {
    loadCommands,
    getCommands
};