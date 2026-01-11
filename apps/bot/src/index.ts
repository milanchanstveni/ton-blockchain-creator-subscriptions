import { Bot, Context } from 'grammy';
import axios from 'axios';

const bot = new Bot(process.env.TELEGRAM_BOT_TOKEN || '');
const backendUrl = process.env.BACKEND_URL || 'http://localhost:3000';
const miniAppUrl = process.env.MINI_APP_URL || 'http://localhost:5173';

// Helper to call backend
async function callBackend(endpoint: string, data: any) {
  try {
    const response = await axios.post(`${backendUrl}${endpoint}`, data);
    return response.data;
  } catch (error: any) {
    console.error(`Backend error: ${error.message}`);
    throw error;
  }
}

bot.command('start', async (ctx: Context) => {
  await ctx.reply('Welcome to TON Creator Subscriptions!', {
    reply_markup: {
      inline_keyboard: [
        [{ text: 'Open Mini App', web_app: { url: miniAppUrl } }],
      ],
    },
  });
});

bot.command('creator_setup', async (ctx: Context) => {
  await ctx.reply(
    'Creator Setup:\n\n' +
      '1. Open the Mini App\n' +
      '2. Connect your wallet\n' +
      '3. Create a subscription plan\n' +
      '4. Select a channel to gate\n' +
      '5. I will verify admin access\n\n' +
      'Click the button below to open the Mini App:',
    {
      reply_markup: {
        inline_keyboard: [
          [{ text: 'Open Mini App', web_app: { url: miniAppUrl } }],
        ],
      },
    }
  );
});

// Handle channel verification
bot.on('message', async (ctx: Context) => {
  // This would handle channel verification logic
  // Implementation depends on specific flow
});

// Webhook for backend to trigger access management
bot.on('callback_query', async (ctx: Context) => {
  const data = ctx.callbackQuery?.data;
  if (data?.startsWith('grant_')) {
    // Handle grant access
  } else if (data?.startsWith('revoke_')) {
    // Handle revoke access
  }
});

// Start bot
bot.start().catch((error) => {
  console.error('Error starting bot:', error);
  process.exit(1);
});

console.log('Bot started');

// Graceful shutdown
process.once('SIGINT', () => bot.stop());
process.once('SIGTERM', () => bot.stop());
