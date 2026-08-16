const {
    Client,
    GatewayIntentBits,
    PermissionsBitField,
    EmbedBuilder,
    SlashCommandBuilder,
    ChannelType,
    ActivityType
} = require("discord.js");

const fs = require("fs");
const path = require("path");

const config = require("./config");

/*
 * =========================================================
 * GATEKEEPER INFORMATION
 * =========================================================
 */

const BOT_NAME = "Gatekeeper";
const BOT_VERSION = "0.1.0";
const BOT_STATUS = "Under Development";

/*
 * =========================================================
 * FILE PATHS
 * =========================================================
 */

const DATA_DIR = path.join(__dirname, "data");
const GUILDS_FILE = path.join(DATA_DIR, "guilds.json");

/*
 * =========================================================
 * CUSTOM EMOJIS
 * =========================================================
 */

const EMOJIS = {
    alert: "<:triangle_alert:1524225061127717065>",
    check: "<:circle_check:1524225106249908245>",
    user: "<:user:1524224913098014801>",
    shield: "<:sheild:1524225128303689799>"
};

/*
 * =========================================================
 * CLIENT
 * =========================================================
 */

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ]
});

/*
 * =========================================================
 * SAFETY
 * =========================================================
 */

const processedMessages = new Set();
const MESSAGE_CACHE_TIME = 60 * 1000;

/*
 * =========================================================
 * DATA FILE
 * =========================================================
 */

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

/*
 * =========================================================
 * LOAD GUILDS
 * =========================================================
 */

function loadGuilds() {
    ensureDataFile();

    try {
        const data = fs.readFileSync(
            GUILDS_FILE,
            "utf8"
        );

        return JSON.parse(data || "{}");
    } catch (error) {
        console.error(
            `${EMOJIS.alert} [DATA ERROR] Failed to read guilds.json:`,
            error
        );

        return {};
    }
}

/*
 * =========================================================
 * SAVE GUILDS
 * =========================================================
 */

function saveGuilds(guilds) {
    ensureDataFile();

    try {
        fs.writeFileSync(
            GUILDS_FILE,
            JSON.stringify(guilds, null, 4),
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

/*
 * =========================================================
 * GET GUILD CONFIG
 * =========================================================
 */

function getGuildConfig(guildId) {
    const guilds = loadGuilds();

    return guilds[guildId] || null;
}

/*
 * =========================================================
 * CREATE DEFAULT CONFIG
 * =========================================================
 */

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

/*
 * =========================================================
 * STANDARD RESPONSE TEXT
 * =========================================================
 */

function developmentNotice() {
    return `${EMOJIS.shield} **Gatekeeper is currently under active development.**\nSome features and behavior may change as development continues.`;
}

/*
 * =========================================================
 * SLASH COMMANDS
 * =========================================================
 */

const setupCommand = new SlashCommandBuilder()
    .setName("setup")
    .setDescription(
        "Configure Gatekeeper for this server."
    )

    /*
     * -----------------------------------------------------
     * ONBOARDING
     * -----------------------------------------------------
     */

    .addSubcommand(subcommand =>
        subcommand
            .setName("onboarding")
            .setDescription(
                "Set the onboarding channel Gatekeeper monitors."
            )
            .addChannelOption(option =>
                option
                    .setName("channel")
                    .setDescription(
                        "The onboarding channel to monitor."
                    )
                    .addChannelTypes(
                        ChannelType.GuildText
                    )
                    .setRequired(true)
            )
    )

    .addSubcommand(subcommand =>
        subcommand
            .setName("onboarding-add")
            .setDescription(
                "Add an onboarding channel."
            )
            .addChannelOption(option =>
                option
                    .setName("channel")
                    .setDescription(
                        "The onboarding channel to add."
                    )
                    .addChannelTypes(
                        ChannelType.GuildText
                    )
                    .setRequired(true)
            )
    )

    .addSubcommand(subcommand =>
        subcommand
            .setName("onboarding-remove")
            .setDescription(
                "Remove an onboarding channel."
            )
            .addChannelOption(option =>
                option
                    .setName("channel")
                    .setDescription(
                        "The onboarding channel to remove."
                    )
                    .addChannelTypes(
                        ChannelType.GuildText
                    )
                    .setRequired(true)
            )
    )

    /*
     * -----------------------------------------------------
     * LOGGING
     * -----------------------------------------------------
     */

    .addSubcommand(subcommand =>
        subcommand
            .setName("log")
            .setDescription(
                "Set the Gatekeeper log channel."
            )
            .addChannelOption(option =>
                option
                    .setName("channel")
                    .setDescription(
                        "The channel where violations will be logged."
                    )
                    .addChannelTypes(
                        ChannelType.GuildText
                    )
                    .setRequired(true)
            )
    )

    /*
     * -----------------------------------------------------
     * STATUS
     * -----------------------------------------------------
     */

    .addSubcommand(subcommand =>
        subcommand
            .setName("status")
            .setDescription(
                "View Gatekeeper's configuration."
            )
    )

    /*
     * -----------------------------------------------------
     * ENABLE / DISABLE
     * -----------------------------------------------------
     */

    .addSubcommand(subcommand =>
        subcommand
            .setName("enable")
            .setDescription(
                "Enable Gatekeeper enforcement."
            )
    )

    .addSubcommand(subcommand =>
        subcommand
            .setName("disable")
            .setDescription(
                "Disable Gatekeeper enforcement."
            )
    )

    /*
     * -----------------------------------------------------
     * BYPASS ADD
     * -----------------------------------------------------
     */

    .addSubcommand(subcommand =>
        subcommand
            .setName("bypass-add")
            .setDescription(
                "Add a user to the Gatekeeper bypass list."
            )
            .addUserOption(option =>
                option
                    .setName("user")
                    .setDescription(
                        "The user to bypass."
                    )
                    .setRequired(true)
            )
    )

    /*
     * -----------------------------------------------------
     * BYPASS REMOVE
     * -----------------------------------------------------
     */

    .addSubcommand(subcommand =>
        subcommand
            .setName("bypass-remove")
            .setDescription(
                "Remove a user from the Gatekeeper bypass list."
            )
            .addUserOption(option =>
                option
                    .setName("user")
                    .setDescription(
                        "The user to remove from the bypass."
                    )
                    .setRequired(true)
            )
    )

    /*
     * -----------------------------------------------------
     * BYPASS LIST
     * -----------------------------------------------------
     */

    .addSubcommand(subcommand =>
        subcommand
            .setName("bypass-list")
            .setDescription(
                "View users currently bypassed by Gatekeeper."
            )
    );

/*
 * =========================================================
 * READY
 * =========================================================
 */

client.once("ready", async () => {
    ensureDataFile();

    try {
        await client.application.commands.set([
            setupCommand
        ]);

        client.user.setPresence({
            activities: [
                {
                    name: BOT_STATUS,
                    type: ActivityType.Watching
                }
            ],
            status: "online"
        });

        const guilds = loadGuilds();

        console.log("========================================");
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
            `${EMOJIS.check} Slash commands registered.`
        );
        console.log("========================================");
    } catch (error) {
        console.error(
            `${EMOJIS.alert} Failed to register slash commands:`,
            error
        );
    }
});

/*
 * =========================================================
 * SETUP COMMAND HANDLER
 * =========================================================
 */

client.on("interactionCreate", async interaction => {
    try {
        if (!interaction.isChatInputCommand()) {
            return;
        }

        if (interaction.commandName !== "setup") {
            return;
        }

        /*
         * -----------------------------------------------------
         * SERVER CHECK
         * -----------------------------------------------------
         */

        if (!interaction.guild) {
            await interaction.reply({
                content:
                    `${EMOJIS.alert} **Gatekeeper Setup**\nThis command can only be used inside a server.`,
                ephemeral: true
            });

            return;
        }

        /*
         * -----------------------------------------------------
         * OWNER CHECK
         * -----------------------------------------------------
         */

        if (
            interaction.user.id !==
            interaction.guild.ownerId
        ) {
            await interaction.reply({
                content:
                    `${EMOJIS.alert} **Permission Denied**\nOnly the server owner can configure Gatekeeper.`,
                ephemeral: true
            });

            return;
        }

        /*
         * -----------------------------------------------------
         * CREATE CONFIG
         * -----------------------------------------------------
         */

        const guildConfig =
            createGuildConfig(
                interaction.guild.id
            );

        const subcommand =
            interaction.options.getSubcommand();

        /*
         * =====================================================
         * /setup onboarding
         * =====================================================
         */

        if (subcommand === "onboarding") {
            const channel =
                interaction.options.getChannel(
                    "channel"
                );

            const guilds = loadGuilds();

            guilds[interaction.guild.id] = {
                ...guildConfig,
                onboardingChannels: [
                    channel.id
                ]
            };

            const saved =
                saveGuilds(guilds);

            if (!saved) {
                await interaction.reply({
                    content:
                        `${EMOJIS.alert} **Configuration Error**\nI couldn't save the onboarding configuration.`,
                    ephemeral: true
                });

                return;
            }

            await interaction.reply({
                content:
                    `${EMOJIS.check} **Onboarding Monitoring Updated**\nGatekeeper will now monitor ${channel}.\n\n${developmentNotice()}`,
                ephemeral: true
            });

            return;
        }

        /*
         * =====================================================
         * /setup onboarding-add
         * =====================================================
         */

        if (
            subcommand ===
            "onboarding-add"
        ) {
            const channel =
                interaction.options.getChannel(
                    "channel"
                );

            const guilds =
                loadGuilds();

            const channels =
                Array.isArray(
                    guildConfig.onboardingChannels
                )
                    ? guildConfig.onboardingChannels
                    : [];

            if (
                channels.includes(
                    channel.id
                )
            ) {
                await interaction.reply({
                    content:
                        `${EMOJIS.alert} **Already Monitored**\n${channel} is already being monitored by Gatekeeper.`,
                    ephemeral: true
                });

                return;
            }

            channels.push(
                channel.id
            );

            guilds[interaction.guild.id] = {
                ...guildConfig,
                onboardingChannels:
                    channels
            };

            const saved =
                saveGuilds(guilds);

            if (!saved) {
                await interaction.reply({
                    content:
                        `${EMOJIS.alert} **Configuration Error**\nI couldn't save the onboarding configuration.`,
                    ephemeral: true
                });

                return;
            }

            await interaction.reply({
                content:
                    `${EMOJIS.check} **Onboarding Channel Added**\nAdded ${channel} to the onboarding monitoring list.\n\n${developmentNotice()}`,
                ephemeral: true
            });

            return;
        }

        /*
         * =====================================================
         * /setup onboarding-remove
         * =====================================================
         */

        if (
            subcommand ===
            "onboarding-remove"
        ) {
            const channel =
                interaction.options.getChannel(
                    "channel"
                );

            const guilds =
                loadGuilds();

            const channels =
                Array.isArray(
                    guildConfig.onboardingChannels
                )
                    ? guildConfig.onboardingChannels
                    : [];

            if (
                !channels.includes(
                    channel.id
                )
            ) {
                await interaction.reply({
                    content:
                        `${EMOJIS.alert} **Not Monitored**\n${channel} is not currently being monitored.`,
                    ephemeral: true
                });

                return;
            }

            const updatedChannels =
                channels.filter(
                    id =>
                        id !==
                        channel.id
                );

            guilds[interaction.guild.id] = {
                ...guildConfig,
                onboardingChannels:
                    updatedChannels
            };

            const saved =
                saveGuilds(guilds);

            if (!saved) {
                await interaction.reply({
                    content:
                        `${EMOJIS.alert} **Configuration Error**\nI couldn't save the onboarding configuration.`,
                    ephemeral: true
                });

                return;
            }

            await interaction.reply({
                content:
                    `${EMOJIS.check} **Onboarding Channel Removed**\nRemoved ${channel} from the onboarding monitoring list.\n\n${developmentNotice()}`,
                ephemeral: true
            });

            return;
        }

        /*
         * =====================================================
         * /setup log
         * =====================================================
         */

        if (subcommand === "log") {
            const channel =
                interaction.options.getChannel(
                    "channel"
                );

            const guilds =
                loadGuilds();

            guilds[interaction.guild.id] = {
                ...guildConfig,
                logChannel:
                    channel.id
            };

            const saved =
                saveGuilds(guilds);

            if (!saved) {
                await interaction.reply({
                    content:
                        `${EMOJIS.alert} **Configuration Error**\nI couldn't save the logging configuration.`,
                    ephemeral: true
                });

                return;
            }

            await interaction.reply({
                content:
                    `${EMOJIS.check} **Logging Updated**\nViolation logs will now be sent to ${channel}.\n\n${developmentNotice()}`,
                ephemeral: true
            });

            return;
        }

        /*
         * =====================================================
         * /setup status
         * =====================================================
         */

        if (subcommand === "status") {
            const channels =
                Array.isArray(
                    guildConfig.onboardingChannels
                )
                    ? guildConfig.onboardingChannels
                    : [];

            const channelList =
                channels.length > 0
                    ? channels
                        .map(
                            id =>
                                `<#${id}>`
                        )
                        .join("\n")
                    : "None configured";

            const logChannel =
                guildConfig.logChannel
                    ? `<#${guildConfig.logChannel}>`
                    : "Not configured";

            const bypassUsers =
                Array.isArray(
                    guildConfig.bypassUsers
                )
                    ? guildConfig.bypassUsers
                    : [];

            const statusEmbed =
                new EmbedBuilder()
                    .setTitle(
                        `${EMOJIS.shield} Gatekeeper Configuration`
                    )
                    .setDescription(
                        `Current configuration for **${interaction.guild.name}**`
                    )
                    .addFields(
                        {
                            name:
                                `${EMOJIS.alert} Development Status`,
                            value:
                                `🟡 **${BOT_STATUS}**\nVersion: \`${BOT_VERSION}\``
                        },
                        {
                            name:
                                `${EMOJIS.shield} Enforcement`,
                            value:
                                guildConfig.enabled
                                    ? `${EMOJIS.check} Enabled`
                                    : `${EMOJIS.alert} Disabled`
                        },
                        {
                            name:
                                `${EMOJIS.alert} Onboarding Channels`,
                            value:
                                channelList
                        },
                        {
                            name:
                                `${EMOJIS.shield} Log Channel`,
                            value:
                                logChannel
                        },
                        {
                            name:
                                `${EMOJIS.user} Bypass Users`,
                            value:
                                `${bypassUsers.length} configured`
                        }
                    )
                    .setFooter({
                        text:
                            `${BOT_NAME} • v${BOT_VERSION} • ${BOT_STATUS}`
                    })
                    .setTimestamp();

            await interaction.reply({
                embeds: [
                    statusEmbed
                ],
                ephemeral: true
            });

            return;
        }

        /*
         * =====================================================
         * /setup enable
         * =====================================================
         */

        if (subcommand === "enable") {
            const guilds =
                loadGuilds();

            guilds[interaction.guild.id] = {
                ...guildConfig,
                enabled: true
            };

            const saved =
                saveGuilds(guilds);

            if (!saved) {
                await interaction.reply({
                    content:
                        `${EMOJIS.alert} **Configuration Error**\nI couldn't save the configuration.`,
                    ephemeral: true
                });

                return;
            }

            await interaction.reply({
                content:
                    `${EMOJIS.check} **Gatekeeper Enabled**\nGatekeeper enforcement has been **enabled** for this server.\n\n${developmentNotice()}`,
                ephemeral: true
            });

            return;
        }

        /*
         * =====================================================
         * /setup disable
         * =====================================================
         */

        if (subcommand === "disable") {
            const guilds =
                loadGuilds();

            guilds[interaction.guild.id] = {
                ...guildConfig,
                enabled: false
            };

            const saved =
                saveGuilds(guilds);

            if (!saved) {
                await interaction.reply({
                    content:
                        `${EMOJIS.alert} **Configuration Error**\nI couldn't save the configuration.`,
                    ephemeral: true
                });

                return;
            }

            await interaction.reply({
                content:
                    `${EMOJIS.alert} **Gatekeeper Disabled**\nGatekeeper enforcement has been **disabled** for this server.\n\n${developmentNotice()}`,
                ephemeral: true
            });

            return;
        }

        /*
         * =====================================================
         * /setup bypass-add
         * =====================================================
         */

        if (
            subcommand ===
            "bypass-add"
        ) {
            const user =
                interaction.options.getUser(
                    "user"
                );

            if (user.bot) {
                await interaction.reply({
                    content:
                        `${EMOJIS.alert} **Invalid User**\nBots cannot be added to the bypass list.`,
                    ephemeral: true
                });

                return;
            }

            if (
                user.id ===
                interaction.guild.ownerId
            ) {
                await interaction.reply({
                    content:
                        `${EMOJIS.alert} **Already Bypassed**\nThe server owner is automatically bypassed by Gatekeeper.`,
                    ephemeral: true
                });

                return;
            }

            const guilds =
                loadGuilds();

            const bypassUsers =
                Array.isArray(
                    guildConfig.bypassUsers
                )
                    ? guildConfig.bypassUsers
                    : [];

            if (
                bypassUsers.includes(
                    user.id
                )
            ) {
                await interaction.reply({
                    content:
                        `${EMOJIS.alert} **Already Bypassed**\n${user} is already bypassed.`,
                    ephemeral: true
                });

                return;
            }

            bypassUsers.push(
                user.id
            );

            guilds[interaction.guild.id] = {
                ...guildConfig,
                bypassUsers
            };

            const saved =
                saveGuilds(guilds);

            if (!saved) {
                await interaction.reply({
                    content:
                        `${EMOJIS.alert} **Configuration Error**\nI couldn't save the bypass configuration.`,
                    ephemeral: true
                });

                return;
            }

            await interaction.reply({
                content:
                    `${EMOJIS.check} **Bypass Added**\n${user} has been added to the Gatekeeper bypass list.\n\n${developmentNotice()}`,
                ephemeral: true
            });

            return;
        }

        /*
         * =====================================================
         * /setup bypass-remove
         * =====================================================
         */

        if (
            subcommand ===
            "bypass-remove"
        ) {
            const user =
                interaction.options.getUser(
                    "user"
                );

            if (
                user.id ===
                interaction.guild.ownerId
            ) {
                await interaction.reply({
                    content:
                        `${EMOJIS.alert} **Owner Bypass**\nThe server owner is automatically bypassed and cannot be removed from the owner bypass.`,
                    ephemeral: true
                });

                return;
            }

            const guilds =
                loadGuilds();

            const bypassUsers =
                Array.isArray(
                    guildConfig.bypassUsers
                )
                    ? guildConfig.bypassUsers
                    : [];

            if (
                !bypassUsers.includes(
                    user.id
                )
            ) {
                await interaction.reply({
                    content:
                        `${EMOJIS.alert} **Not Bypassed**\n${user} is not currently bypassed.`,
                    ephemeral: true
                });

                return;
            }

            const updated =
                bypassUsers.filter(
                    id =>
                        id !==
                        user.id
                );

            guilds[interaction.guild.id] = {
                ...guildConfig,
                bypassUsers:
                    updated
            };

            const saved =
                saveGuilds(guilds);

            if (!saved) {
                await interaction.reply({
                    content:
                        `${EMOJIS.alert} **Configuration Error**\nI couldn't save the bypass configuration.`,
                    ephemeral: true
                });

                return;
            }

            await interaction.reply({
                content:
                    `${EMOJIS.check} **Bypass Removed**\n${user} has been removed from the Gatekeeper bypass list.\n\n${developmentNotice()}`,
                ephemeral: true
            });

            return;
        }

        /*
         * =====================================================
         * /setup bypass-list
         * =====================================================
         */

        if (
            subcommand ===
            "bypass-list"
        ) {
            const bypassUsers =
                Array.isArray(
                    guildConfig.bypassUsers
                )
                    ? guildConfig.bypassUsers
                    : [];

            let bypassList =
                `${EMOJIS.shield} **Server Owner**\n` +
                `<@${interaction.guild.ownerId}> — Automatically bypassed`;

            if (
                bypassUsers.length > 0
            ) {
                bypassList +=
                    `\n\n${EMOJIS.user} **Additional Bypasses**\n`;

                bypassList +=
                    bypassUsers
                        .map(
                            id =>
                                `<@${id}>`
                        )
                        .join("\n");
            } else {
                bypassList +=
                    `\n\n${EMOJIS.user} **Additional Bypasses**\nNone configured.`;
            }

            const bypassEmbed =
                new EmbedBuilder()
                    .setTitle(
                        `${EMOJIS.shield} Gatekeeper Bypass List`
                    )
                    .setDescription(
                        bypassList
                    )
                    .setFooter({
                        text:
                            `${interaction.guild.name} • ${BOT_NAME} v${BOT_VERSION}`
                    })
                    .setTimestamp();

            await interaction.reply({
                embeds: [
                    bypassEmbed
                ],
                ephemeral: true
            });

            return;
        }

    } catch (error) {
        console.error(
            `${EMOJIS.alert} [SETUP ERROR]`,
            error
        );

        if (
            !interaction.replied &&
            !interaction.deferred
        ) {
            try {
                await interaction.reply({
                    content:
                        `${EMOJIS.alert} **Gatekeeper Error**\nSomething went wrong while processing that setup command.`,
                    ephemeral: true
                });
            } catch {}
        }
    }
});

/*
 * =========================================================
 * MESSAGE MONITOR
 * =========================================================
 */

client.on("messageCreate", async message => {
    try {
        /*
         * -----------------------------------------------------
         * BASIC SAFETY
         * -----------------------------------------------------
         */

        if (!message.guild) return;

        if (message.author.bot) return;

        if (message.webhookId) return;

        const guild =
            message.guild;

        /*
         * -----------------------------------------------------
         * SERVER CONFIG
         * -----------------------------------------------------
         */

        const guildConfig =
            getGuildConfig(
                guild.id
            );

        if (!guildConfig) {
            return;
        }

        if (
            guildConfig.enabled ===
            false
        ) {
            return;
        }

        /*
         * -----------------------------------------------------
         * SERVER OWNER BYPASS
         * -----------------------------------------------------
         */

        if (
            message.author.id ===
            guild.ownerId
        ) {
            return;
        }

        /*
         * -----------------------------------------------------
         * ADDITIONAL BYPASS USERS
         * -----------------------------------------------------
         */

        const bypassUsers =
            Array.isArray(
                guildConfig.bypassUsers
            )
                ? guildConfig.bypassUsers
                : [];

        if (
            bypassUsers.includes(
                message.author.id
            )
        ) {
            return;
        }

        /*
         * -----------------------------------------------------
         * ONBOARDING CHANNEL CHECK
         * -----------------------------------------------------
         */

        const onboardingChannels =
            Array.isArray(
                guildConfig.onboardingChannels
            )
                ? guildConfig.onboardingChannels
                : [];

        if (
            !onboardingChannels.includes(
                message.channel.id
            )
        ) {
            return;
        }

        /*
         * -----------------------------------------------------
         * MEMBER CHECK
         * -----------------------------------------------------
         */

        if (!message.member) {
            return;
        }

        /*
         * -----------------------------------------------------
         * DUPLICATE PROTECTION
         * -----------------------------------------------------
         */

        if (
            processedMessages.has(
                message.id
            )
        ) {
            return;
        }

        processedMessages.add(
            message.id
        );

        setTimeout(() => {
            processedMessages.delete(
                message.id
            );
        }, MESSAGE_CACHE_TIME);

        const user =
            message.author;

        const member =
            message.member;

        const channel =
            message.channel;

        console.log(
            `${EMOJIS.alert} [VIOLATION] ` +
            `${user.tag} sent a message in #${channel.name} ` +
            `in ${guild.name}.`
        );

        /*
         * -----------------------------------------------------
         * ACTION STATUS
         * -----------------------------------------------------
         */

        let messageDeleted = false;
        let dmSent = false;
        let kickSuccessful = false;

        let deleteFailure = null;
        let dmFailure = null;
        let kickFailure = null;

        /*
         * =====================================================
         * DELETE MESSAGE
         * =====================================================
         */

        try {
            await message.delete();

            messageDeleted = true;

            console.log(
                `${EMOJIS.check} [DELETE] ` +
                `Deleted message from ${user.tag}.`
            );
        } catch (error) {
            deleteFailure =
                error.message ||
                "Unknown deletion error.";

            console.error(
                `${EMOJIS.alert} [DELETE ERROR]`,
                error
            );
        }

        /*
         * =====================================================
         * DM USER
         * =====================================================
         */

        const dmEmbed =
            new EmbedBuilder()
                .setTitle(
                    `${EMOJIS.shield} You Have Been Removed`
                )
                .setDescription(
                    `You have been removed from **${guild.name}** because you sent a message in an onboarding channel.`
                )
                .addFields(
                    {
                        name:
                            `${EMOJIS.alert} Why?`,
                        value:
                            "Onboarding channels are publicly accessible as part of the server's onboarding and access setup."
                    },
                    {
                        name:
                            `${EMOJIS.shield} Important`,
                        value:
                            "These channels are not for verification, support, staff requests, or general conversation."
                    },
                    {
                        name:
                            `${EMOJIS.check} What Can You Do?`,
                        value:
                            "Use the server's designated verification or support system if you need assistance."
                    },
                    {
                        name:
                            `${EMOJIS.alert} Reason`,
                        value:
                            "Sent a message in an onboarding channel."
                    }
                )
                .setFooter({
                    text:
                        `${BOT_NAME} • Automated Enforcement • v${BOT_VERSION}`
                })
                .setTimestamp();

        try {
            await user.send({
                embeds: [
                    dmEmbed
                ]
            });

            dmSent = true;

            console.log(
                `${EMOJIS.check} [DM] ` +
                `Successfully notified ${user.tag}.`
            );
        } catch (error) {
            dmFailure =
                "The user's DMs may be disabled or unavailable.";

            console.log(
                `${EMOJIS.alert} [DM] ` +
                `Unable to notify ${user.tag}.`
            );
        }

        /*
         * =====================================================
         * KICK USER
         * =====================================================
         */

        try {
            const botMember =
                guild.members.me;

            if (!botMember) {
                kickFailure =
                    "Could not find Gatekeeper's server member.";
            } else if (
                !botMember.permissions.has(
                    PermissionsBitField.Flags.KickMembers
                )
            ) {
                kickFailure =
                    "Gatekeeper does not have the Kick Members permission.";
            } else if (
                !member.kickable
            ) {
                kickFailure =
                    "Gatekeeper cannot kick this member. Check role hierarchy.";
            } else {
                await member.kick(
                    "Sent a message in an onboarding channel."
                );

                kickSuccessful =
                    true;

                console.log(
                    `${EMOJIS.check} [KICK] ` +
                    `${user.tag} was kicked from ${guild.name}.`
                );
            }
        } catch (error) {
            kickFailure =
                error.message ||
                "Unknown kick error.";

            console.error(
                `${EMOJIS.alert} [KICK ERROR]`,
                error
            );
        }

        /*
         * =====================================================
         * LOG VIOLATION
         * =====================================================
         */

        if (
            !guildConfig.logChannel
        ) {
            console.log(
                `${EMOJIS.alert} [LOG] ` +
                `No log channel configured for ${guild.name}.`
            );

            return;
        }

        try {
            const logChannel =
                await guild.channels.fetch(
                    guildConfig.logChannel
                );

            if (
                !logChannel ||
                !logChannel.isTextBased()
            ) {
                return;
            }

            const logEmbed =
                new EmbedBuilder()
                    .setTitle(
                        `${EMOJIS.alert} Onboarding Channel Violation`
                    )
                    .setDescription(
                        `${EMOJIS.user} **${user.tag}** sent a message in an onboarding channel.`
                    )
                    .addFields(
                        {
                            name:
                                `${EMOJIS.user} User`,
                            value:
                                `${user.tag}\n\`${user.id}\``
                        },
                        {
                            name:
                                `${EMOJIS.shield} Channel`,
                            value:
                                `${channel}\n\`${channel.id}\``
                        },
                        {
                            name:
                                `${EMOJIS.shield} Actions`,
                            value:
                                `${messageDeleted ? EMOJIS.check : EMOJIS.alert} Message deleted: **${messageDeleted ? "Yes" : "No"}**\n` +
                                `${dmSent ? EMOJIS.check : EMOJIS.alert} DM sent: **${dmSent ? "Yes" : "No"}**\n` +
                                `${kickSuccessful ? EMOJIS.check : EMOJIS.alert} Member kicked: **${kickSuccessful ? "Yes" : "No"}**`
                        },
                        {
                            name:
                                `${EMOJIS.alert} Reason`,
                            value:
                                "Sent a message in an onboarding channel."
                        }
                    )
                    .setFooter({
                        text:
                            `${guild.name} • ${BOT_NAME} v${BOT_VERSION}`
                    })
                    .setTimestamp();

            const failures = [];

            if (!messageDeleted) {
                failures.push(
                    `${EMOJIS.alert} Message deletion failed: ${deleteFailure || "Unknown error."}`
                );
            }

            if (!dmSent) {
                failures.push(
                    `${EMOJIS.alert} DM failed: ${dmFailure || "Unknown error."}`
                );
            }

            if (!kickSuccessful) {
                failures.push(
                    `${EMOJIS.alert} Kick failed: ${kickFailure || "Unknown error."}`
                );
            }

            if (failures.length > 0) {
                logEmbed.addFields({
                    name:
                        `${EMOJIS.alert} Action Failures`,
                    value:
                        failures.join("\n")
                });
            }

            await logChannel.send({
                embeds: [
                    logEmbed
                ]
            });

            console.log(
                `${EMOJIS.check} [LOG] ` +
                `Violation logged for ${user.tag}.`
            );

        } catch (error) {
            console.error(
                `${EMOJIS.alert} [LOG ERROR]`,
                error
            );
        }

    } catch (error) {
        console.error(
            `${EMOJIS.alert} [FATAL ERROR]`,
            error
        );
    }
});

/*
 * =========================================================
 * LOGIN
 * =========================================================
 */

client.login(config.TOKEN);