import { Telegraf } from 'telegraf';

const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN);

const usernameToChatId = new Map();

bot.start((ctx) => {
  const username = ctx.from.username;
  if (username) {
    usernameToChatId.set(username.toLowerCase(), ctx.chat.id);
  }
  ctx.reply('Welcome! Your account is now linked for OTP delivery.');
});

bot.command('link', (ctx) => {
  const username = ctx.from.username;
  if (username) {
    usernameToChatId.set(username.toLowerCase(), ctx.chat.id);
    ctx.reply('✅ Account linked successfully for OTP delivery!');
  } else {
    ctx.reply('❌ Please set a username in your Telegram settings first.');
  }
});

export async function sendOTPTelegram(username, otp) {
  try {
    const chatId = usernameToChatId.get(username.toLowerCase().replace('@', ''));
    
    if (!chatId) {
      console.log(`Telegram chat ID not found for username: ${username}`);
      return false;
    }

    await bot.telegram.sendMessage(chatId, 
      `🔐 *Your Login Code*\n\n` +
      `Code: \`${otp}\`\n\n` +
      `⏰ Expires in 5 minutes\n` +
      `🔒 Keep this code secure`,
      { parse_mode: 'Markdown' }
    );
    
    return true;
  } catch (error) {
    console.error('Telegram OTP send error:', error);
    return false;
  }
}

if (process.env.TELEGRAM_BOT_TOKEN) {
  bot.launch();
  console.log('Telegram bot started for OTP delivery');
}

export { bot };