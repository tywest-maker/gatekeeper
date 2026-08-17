const fs = require("fs");
const path = require("path");

function loadEvents(client) {
    const eventsPath = path.join(
        __dirname,
        "..",
        "events"
    );

    if (!fs.existsSync(eventsPath)) {
        console.warn(
            "[EVENT HANDLER] Events directory not found."
        );

        return;
    }

    const eventFiles = fs
        .readdirSync(eventsPath)
        .filter(file => file.endsWith(".js"));

    for (const file of eventFiles) {
        const filePath = path.join(
            eventsPath,
            file
        );

        delete require.cache[
            require.resolve(filePath)
        ];

        const event = require(filePath);

        if (typeof event !== "function") {
            console.warn(
                `[EVENT HANDLER] ${file} does not export a function.`
            );

            continue;
        }

        const eventName = file.replace(
            ".js",
            ""
        );

        if (eventName === "ready") {
            client.once(
                "ready",
                () => event(client)
            );
        } else {
            client.on(
                eventName,
                (...args) => event(...args)
            );
        }

        console.log(
            `[EVENT HANDLER] Loaded ${eventName}`
        );
    }
}

module.exports = loadEvents;