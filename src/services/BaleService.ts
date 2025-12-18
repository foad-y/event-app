/* eslint-disable prettier/prettier */
// BaleService.js
// سرویس ارسال پیام از طریق Bale Bot API

const BALE_API_URL = 'https://tapi.bale.ai/bot';

class BaleService {
  botToken: any;
  baseUrl: string;
  constructor(botToken: any) {
    this.botToken = botToken;
    this.baseUrl = `${BALE_API_URL}${botToken}`;
  }

  /**
   * ارسال پیام متنی به کاربر
   * @param {string} chatId - شناسه چت یا شماره تلفن کاربر
   * @param {string} text - متن پیام
   * @returns {Promise}
   */
  async sendMessage(chatId: any, text: any) {
    try {
      const response = await fetch(`${this.baseUrl}/sendMessage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: text,
        }),
      });

      const data = await response.json();

      if (!data.ok) {
        throw new Error(data.description || 'خطا در ارسال پیام');
      }

      return data;
    } catch (error) {
      console.error('خطا در ارسال پیام Bale:', error);
      throw error;
    }
  }

  /**
   * ارسال پیام با دکمه‌های اینلاین
   * @param {string} chatId - شناسه چت
   * @param {string} text - متن پیام
   * @param {Array} buttons - آرایه دکمه‌ها
   */
  async sendMessageWithButtons(chatId: any, text: any, buttons: any) {
    try {
      const response = await fetch(`${this.baseUrl}/sendMessage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: text,
          reply_markup: {
            inline_keyboard: buttons,
          },
        }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('خطا در ارسال پیام با دکمه:', error);
      throw error;
    }
  }

  /**
   * دریافت اطلاعات ربات
   */
  async getMe() {
    try {
      const response = await fetch(`${this.baseUrl}/getMe`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('خطا در دریافت اطلاعات ربات:', error);
      throw error;
    }
  }
}

// export default BaleService;

const BOT_TOKEN = '1289052295:gI0BTlLyckz-O3d1Tz42rI_Lzyy36AXWs20';
const baleService = new BaleService(BOT_TOKEN);

export default baleService;


// مثال استفاده در کامپوننت React Native:
/*
import React, { useEffect } from 'react';
import { View, Text, Button, Alert } from 'react-native';
import BaleService from './BaleService';

// توکن ربات خود را از BotFather دریافت کنید

const App = () => {
  // تابع اضافه کردن کاربر جدید
  const addNewUser = async (userPhoneNumber, userName) => {
    try {
      // ارسال پیام خوش‌آمدگویی
      const message = `سلام ${userName} عزیز! 🎉\n\nشما با موفقیت به اپلیکیشن رویدادنگار اضافه شدید.\n\nاز همراهی شما خوشحالیم! 😊`;

      const result = await baleService.sendMessage(
        userPhoneNumber, // chat_id می‌تواند شماره تلفن باشد
        message
      );

      console.log('پیام با موفقیت ارسال شد:', result);
      Alert.alert('موفق', 'پیام خوش‌آمدگویی ارسال شد');

    } catch (error) {
      console.error('خطا در ارسال پیام:', error);
      Alert.alert('خطا', 'امکان ارسال پیام وجود ندارد');
    }
  };

  // مثال ارسال پیام با دکمه
  const sendWelcomeWithButtons = async (chatId, userName) => {
    const buttons = [
      [
        { text: '📋 مشاهده رویدادها', callback_data: 'view_events' },
        { text: '➕ افزودن رویداد', callback_data: 'add_event' }
      ],
      [
        { text: '⚙️ تنظیمات', callback_data: 'settings' }
      ]
    ];

    try {
      await baleService.sendMessageWithButtons(
        chatId,
        `سلام ${userName}!\n\nلطفاً یکی از گزینه‌های زیر را انتخاب کنید:`,
        buttons
      );
    } catch (error) {
      console.error('خطا:', error);
    }
  };

  // تست ارتباط با ربات
  const testBot = async () => {
    try {
      const botInfo = await baleService.getMe();
      console.log('اطلاعات ربات:', botInfo);
      Alert.alert('اطلاعات ربات', JSON.stringify(botInfo.result, null, 2));
    } catch (error) {
      Alert.alert('خطا', 'امکان اتصال به ربات وجود ندارد');
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
      <Text style={{ fontSize: 18, marginBottom: 20, textAlign: 'center' }}>
        مدیریت ارسال پیام Bale Bot
      </Text>

      <Button
        title="تست اتصال ربات"
        onPress={testBot}
      />

      <View style={{ marginTop: 20 }}>
        <Button
          title="ارسال پیام به کاربر نمونه"
          onPress={() => addNewUser('989123456789', 'علی محمدی')}
        />
      </View>
    </View>
  );
};

export default App;
*/
