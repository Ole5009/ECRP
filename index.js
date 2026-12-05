require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
} = require("discord.js");

const { BOT_TOKEN, CLIENT_ID, GUILD_ID } = process.env;

if (!BOT_TOKEN || !CLIENT_ID || !GUILD_ID) {
  throw new Error("Set BOT_TOKEN, CLIENT_ID, and GUILD_ID in the environment.");
}

const commands = [
  new SlashCommandBuilder()
    .setName("me")
    .setDescription("Describe your character's action.")
    .addStringOption((option) =>
      option
        .setName("action")
        .setDescription("What your character does")
        .setRequired(true)
        .setMaxLength(1000),
    ),

  new SlashCommandBuilder()
    .setName("say")
    .setDescription("Write dialogue as your character.")
    .addStringOption((option) =>
      option
        .setName("text")
        .setDescription("What your character says")
        .setRequired(true)
        .setMaxLength(1000),
    ),

  new SlashCommandBuilder()
    .setName("scene")
    .setDescription("Set or view this channel's roleplay scene.")
    .addSubcommand((subcommand) =>
      subcommand
        .setName("set")
        .setDescription("Set the scene for this channel.")
        .addStringOption((option) =>
          option
            .setName("description")
            .setDescription("Describe the location or situation")
            .setRequired(true)
            .setMaxLength(1000),
        ),
    )
    .addSubcommand((subcommand) =>
      subcommand.setName("show").setDescription("Show this channel's scene."),
    ),
].map((command) => command.toJSON());

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

// Scenes are kept while the process is running.
const scenes = new Map();

async function main() {
  const rest = new REST({ version: "10" }).setToken(BOT_TOKEN);

  await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), {
    body: commands,
  });

  console.log("Registered ECRP commands.");

  client.once("ready", () => {
    console.log(`Logged in as ${client.user.tag}`);
  });

  client.on("interactionCreate", async (interaction) => {
    if (!interaction.isChatInputCommand()) return;

    const character = interaction.member?.displayName ?? interaction.user.username;
    let response;

    if (interaction.commandName === "me") {
      const action = interaction.options.getString("action", true);
      response = `*${character} ${action}*`;
    } else if (interaction.commandName === "say") {
      const text = interaction.options.getString("text", true);
      response = `**${character}:** ${text}`;
    } else if (interaction.commandName === "scene") {
      const subcommand = interaction.options.getSubcommand();

      if (subcommand === "set") {
        const description = interaction.options.getString("description", true);
        scenes.set(interaction.channelId, description);
        response = `Scene set for this channel:\n${description}`;
      } else {
        const scene = scenes.get(interaction.channelId);
        response = scene
          ? `**Current scene:** ${scene}`
          : "No scene has been set in this channel yet.";
      }
    }

    if (response) {
      await interaction.reply({
        content: response,
        allowedMentions: { parse: [] },
      });
    }
  });

  await client.login(BOT_TOKEN);
}

main().catch((error) => {
  console.error("Could not start ECRP:", error);
  process.exitCode = 1;
});
