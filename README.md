# ECRP Discord Bot

A Discord roleplay bot with scene management and character actions.

## Commands

- `/me action:<text>` — perform an action
- `/say text:<text>` — say something in character
- `/scene set description:<text>` — set a channel scene
- `/scene show` — display the channel scene

## Railway setup

Add these Railway variables:

```dotenv
BOT_TOKEN=<new bot token>
CLIENT_ID=<Discord application ID>
GUILD_ID=<Discord server ID>
```

The start command is `npm start`.
