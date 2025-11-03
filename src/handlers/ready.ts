import { Client, REST, Routes, ApplicationCommandType } from 'discord.js';
import { config } from '../config';

export async function handleReady(client: Client) {
  console.log(`✅ Bot is ready! Logged in as ${client.user?.tag}`);
  
  if (!client.user || !client.application) {
    console.error('❌ Client user or application not available');
    return;
  }

  // Register slash commands
  const commands = [
    {
      name: 'template',
      description: 'Create the marketplace template with buttons',
      type: ApplicationCommandType.ChatInput,
    },
  ];

  try {
    const rest = new REST().setToken(config.discord.token);

    // Register commands globally
    console.log('🔄 Registering slash commands globally...');
    await rest.put(
      Routes.applicationCommands(client.user.id),
      { body: commands }
    );
    console.log('✅ Slash commands registered globally!');

    // Also register in all guilds for immediate availability
    const guilds = await client.guilds.fetch();
    console.log(`🔄 Registering commands in ${guilds.size} guild(s)...`);
    
    for (const [guildId] of guilds) {
      try {
        await rest.put(
          Routes.applicationGuildCommands(client.user.id, guildId),
          { body: commands }
        );
        console.log(`✅ Commands registered in guild ${guildId}`);
      } catch (guildError) {
        console.error(`❌ Error registering in guild ${guildId}:`, guildError);
      }
    }
    
    console.log('✅ All slash commands registered successfully!');
    console.log('💡 Note: If commands don\'t appear, try restarting Discord or wait a few minutes.');
  } catch (error) {
    console.error('❌ Error registering commands:', error);
    if (error instanceof Error) {
      console.error('Error details:', error.message);
    }
  }
}

