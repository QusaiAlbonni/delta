import { FirebaseService } from '@/notifications/fcm/firebase/firebase.service';
import { ConfigService } from '@nestjs/config';
import { config } from 'dotenv';
import { Logger } from 'winston';
import * as admin from 'firebase-admin';

config();

const token = process.argv[2];

if (!token) {
  console.error('Error: Please provide the token as an argument.');
  process.exit(1);
} else {
  console.log('token is ', token);
}

const configService = new ConfigService();
const winston = new Logger();
winston.error = ((args: any) => {
  console.error(args);
  return this;
}).bind(winston);
winston.info = ((args: any) => {
  console.log(args);
  return this;
}).bind(winston);
const fcmService = new FirebaseService(configService, winston);

const message: admin.messaging.Message = {
  token: token,
  notification: {
    title: 'Test Notification',
    body: 'This is a test message sent to your device.',
  },
  android: {
    priority: 'high',
  },
  apns: {
    payload: {
      aps: {
        alert: {
          title: 'Test Notification',
          body: 'This is a test message sent to your device.',
        },
        sound: 'default',
      },
    },
  },
};

async function sendNotification() {
  try {
    const response = await fcmService.sendMessage(message);
    console.log('Message sent successfully:', response);
  } catch (error) {
    console.error('Failed to send message:', error);
  }
}

sendNotification();
