const {
    EmbedBuilder,
    PermissionsBitField
} = require("discord.js");

const EMOJIS = require("../utils/emojis");

const {
    BOT_NAME,
    BOT_VERSION,
    MESSAGE_CACHE_TIME
} = require("../utils/constants");

const {
    getGuildConfig
} = require("../utils/data");

const processedMessages = new Set();

module.exports = async function messageCreate(message) {
    try {
        if (!message.guild) return;

        if (message.author.bot) return;

        if (message.webhookId) return;

        const guild = message.guild;

        const guildConfig =
            getGuildConfig(guild.id);

        if (!guildConfig) {
            return;
        }

        if (guildConfig.enabled === false) {
            return;
        }

        if (
            message.author.id ===
            guild.ownerId
        ) {
            return;
        }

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

        if (!message.member) {
            return;
        }

        if (
            processedMessages.has(
                message.id
            )
        ) {
            return;
        }

        processedMessages.add(message.id);

        setTimeout(() => {
            processedMessages.delete(message.id);
        }, MESSAGE_CACHE_TIME);

        const user = message.author;
        const member = message.member;
        const channel = message.channel;

        console.log(
            `${EMOJIS.alert} [VIOLATION] ` +
            `${user.tag} sent a message in #${channel.name} ` +
            `in ${guild.name}.`
        );

        let messageDeleted = false;
        let dmSent = false;
        let kickSuccessful = false;

        let deleteFailure = null;
        let dmFailure = null;
        let kickFailure = null;

        /*
         * DELETE MESSAGE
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
         * DM USER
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
                embeds: [dmEmbed]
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
         * KICK USER
         */

        try {
            const botMember = guild.members.me;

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

            } else if (!member.kickable) {
                kickFailure =
                    "Gatekeeper cannot kick this member. Check role hierarchy.";

            } else {
                await member.kick(
                    "Sent a message in an onboarding channel."
                );

                kickSuccessful = true;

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
         * LOG VIOLATION
         */

        if (!guildConfig.logChannel) {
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
                embeds: [logEmbed]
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
};