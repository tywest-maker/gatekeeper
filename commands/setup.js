const {
    SlashCommandBuilder,
    EmbedBuilder,
    ChannelType
} = require("discord.js");

const EMOJIS = require("../utils/emojis");

const {
    BOT_NAME,
    BOT_VERSION,
    BOT_STATUS
} = require("../utils/constants");

const {
    getGuildConfig,
    createGuildConfig,
    updateGuildConfig
} = require("../utils/guildConfig");

const {
    isGuildOwner
} = require("../utils/permissions");

const setupCommand =
    new SlashCommandBuilder()
        .setName("setup")
        .setDescription(
            "Configure Gatekeeper for this server."
        )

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

        .addSubcommand(subcommand =>
            subcommand
                .setName("status")
                .setDescription(
                    "View Gatekeeper's configuration."
                )
        )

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

        .addSubcommand(subcommand =>
            subcommand
                .setName("bypass-list")
                .setDescription(
                    "View users currently bypassed by Gatekeeper."
                )
        );

function developmentNotice() {
    return `${EMOJIS.shield} **Gatekeeper is currently under active development.**\nSome features and behavior may change as development continues.`;
}

async function execute(interaction) {
    if (!interaction.guild) {
        return interaction.reply({
            content:
                `${EMOJIS.alert} **Gatekeeper Setup**\nThis command can only be used inside a server.`,
            ephemeral: true
        });
    }

    if (!isGuildOwner(interaction)) {
        return interaction.reply({
            content:
                `${EMOJIS.alert} **Permission Denied**\nOnly the server owner can configure Gatekeeper.`,
            ephemeral: true
        });
    }

    const guildId =
        interaction.guild.id;

    const guildConfig =
        createGuildConfig(
            guildId
        );

    const subcommand =
        interaction.options.getSubcommand();

    if (subcommand === "onboarding") {
        const channel =
            interaction.options.getChannel(
                "channel"
            );

        const saved =
            updateGuildConfig(
                guildId,
                {
                    onboardingChannels: [
                        channel.id
                    ]
                }
            );

        if (!saved) {
            return interaction.reply({
                content:
                    `${EMOJIS.alert} **Configuration Error**\nI couldn't save the onboarding configuration.`,
                ephemeral: true
            });
        }

        return interaction.reply({
            content:
                `${EMOJIS.check} **Onboarding Monitoring Updated**\nGatekeeper will now monitor ${channel}.\n\n${developmentNotice()}`,
            ephemeral: true
        });
    }

    if (
        subcommand ===
        "onboarding-add"
    ) {
        const channel =
            interaction.options.getChannel(
                "channel"
            );

        const channels =
            Array.isArray(
                guildConfig.onboardingChannels
            )
                ? [
                    ...guildConfig.onboardingChannels
                ]
                : [];

        if (
            channels.includes(
                channel.id
            )
        ) {
            return interaction.reply({
                content:
                    `${EMOJIS.alert} **Already Monitored**\n${channel} is already being monitored by Gatekeeper.`,
                ephemeral: true
            });
        }

        channels.push(
            channel.id
        );

        const saved =
            updateGuildConfig(
                guildId,
                {
                    onboardingChannels:
                        channels
                }
            );

        if (!saved) {
            return interaction.reply({
                content:
                    `${EMOJIS.alert} **Configuration Error**\nI couldn't save the onboarding configuration.`,
                ephemeral: true
            });
        }

        return interaction.reply({
            content:
                `${EMOJIS.check} **Onboarding Channel Added**\nAdded ${channel} to the onboarding monitoring list.\n\n${developmentNotice()}`,
            ephemeral: true
        });
    }

    if (
        subcommand ===
        "onboarding-remove"
    ) {
        const channel =
            interaction.options.getChannel(
                "channel"
            );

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
            return interaction.reply({
                content:
                    `${EMOJIS.alert} **Not Monitored**\n${channel} is not currently being monitored.`,
                ephemeral: true
            });
        }

        const updatedChannels =
            channels.filter(
                id =>
                    id !==
                    channel.id
            );

        const saved =
            updateGuildConfig(
                guildId,
                {
                    onboardingChannels:
                        updatedChannels
                }
            );

        if (!saved) {
            return interaction.reply({
                content:
                    `${EMOJIS.alert} **Configuration Error**\nI couldn't save the onboarding configuration.`,
                ephemeral: true
            });
        }

        return interaction.reply({
            content:
                `${EMOJIS.check} **Onboarding Channel Removed**\nRemoved ${channel} from the onboarding monitoring list.\n\n${developmentNotice()}`,
            ephemeral: true
        });
    }

    if (subcommand === "log") {
        const channel =
            interaction.options.getChannel(
                "channel"
            );

        const saved =
            updateGuildConfig(
                guildId,
                {
                    logChannel:
                        channel.id
                }
            );

        if (!saved) {
            return interaction.reply({
                content:
                    `${EMOJIS.alert} **Configuration Error**\nI couldn't save the logging configuration.`,
                ephemeral: true
            });
        }

        return interaction.reply({
            content:
                `${EMOJIS.check} **Logging Updated**\nViolation logs will now be sent to ${channel}.\n\n${developmentNotice()}`,
            ephemeral: true
        });
    }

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

        return interaction.reply({
            embeds: [
                statusEmbed
            ],
            ephemeral: true
        });
    }

    if (subcommand === "enable") {
        const saved =
            updateGuildConfig(
                guildId,
                {
                    enabled: true
                }
            );

        if (!saved) {
            return interaction.reply({
                content:
                    `${EMOJIS.alert} **Configuration Error**\nI couldn't save the configuration.`,
                ephemeral: true
            });
        }

        return interaction.reply({
            content:
                `${EMOJIS.check} **Gatekeeper Enabled**\nGatekeeper enforcement has been **enabled** for this server.\n\n${developmentNotice()}`,
            ephemeral: true
        });
    }

    if (subcommand === "disable") {
        const saved =
            updateGuildConfig(
                guildId,
                {
                    enabled: false
                }
            );

        if (!saved) {
            return interaction.reply({
                content:
                    `${EMOJIS.alert} **Configuration Error**\nI couldn't save the configuration.`,
                ephemeral: true
            });
        }

        return interaction.reply({
            content:
                `${EMOJIS.alert} **Gatekeeper Disabled**\nGatekeeper enforcement has been **disabled** for this server.\n\n${developmentNotice()}`,
            ephemeral: true
        });
    }

    if (
        subcommand ===
        "bypass-add"
    ) {
        const user =
            interaction.options.getUser(
                "user"
            );

        if (user.bot) {
            return interaction.reply({
                content:
                    `${EMOJIS.alert} **Invalid User**\nBots cannot be added to the bypass list.`,
                ephemeral: true
            });
        }

        if (
            user.id ===
            interaction.guild.ownerId
        ) {
            return interaction.reply({
                content:
                    `${EMOJIS.alert} **Already Bypassed**\nThe server owner is automatically bypassed by Gatekeeper.`,
                ephemeral: true
            });
        }

        const bypassUsers =
            Array.isArray(
                guildConfig.bypassUsers
            )
                ? [
                    ...guildConfig.bypassUsers
                ]
                : [];

        if (
            bypassUsers.includes(
                user.id
            )
        ) {
            return interaction.reply({
                content:
                    `${EMOJIS.alert} **Already Bypassed**\n${user} is already bypassed.`,
                ephemeral: true
            });
        }

        bypassUsers.push(
            user.id
        );

        const saved =
            updateGuildConfig(
                guildId,
                {
                    bypassUsers
                }
            );

        if (!saved) {
            return interaction.reply({
                content:
                    `${EMOJIS.alert} **Configuration Error**\nI couldn't save the bypass configuration.`,
                ephemeral: true
            });
        }

        return interaction.reply({
            content:
                `${EMOJIS.check} **Bypass Added**\n${user} has been added to the Gatekeeper bypass list.\n\n${developmentNotice()}`,
            ephemeral: true
        });
    }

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
            return interaction.reply({
                content:
                    `${EMOJIS.alert} **Owner Bypass**\nThe server owner is automatically bypassed and cannot be removed from the owner bypass.`,
                ephemeral: true
            });
        }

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
            return interaction.reply({
                content:
                    `${EMOJIS.alert} **Not Bypassed**\n${user} is not currently bypassed.`,
                ephemeral: true
            });
        }

        const updated =
            bypassUsers.filter(
                id =>
                    id !==
                    user.id
            );

        const saved =
            updateGuildConfig(
                guildId,
                {
                    bypassUsers:
                        updated
                }
            );

        if (!saved) {
            return interaction.reply({
                content:
                    `${EMOJIS.alert} **Configuration Error**\nI couldn't save the bypass configuration.`,
                ephemeral: true
            });
        }

        return interaction.reply({
            content:
                `${EMOJIS.check} **Bypass Removed**\n${user} has been removed from the Gatekeeper bypass list.\n\n${developmentNotice()}`,
            ephemeral: true
        });
    }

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

        return interaction.reply({
            embeds: [
                bypassEmbed
            ],
            ephemeral: true
        });
    }
}

module.exports = {
    data: setupCommand,
    execute
};