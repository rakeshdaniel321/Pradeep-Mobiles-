import { Queue, Worker } from 'bullmq';
import redisClient from './redis.js';
import emailService from '../services/emailService.js';
import { InternalServerError } from '../errors/customErrors.js';
const connection = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: process.env.REDIS_PORT || 6379,
};


export const emailQueue = new Queue('EmailQueue', { connection });


const emailWorker = new Worker('EmailQueue', async (job) => {
  const { email, otp, type, name } = job.data;
  
  if (type === 'OTP') {
    const result = await emailService.sendResendEmail({ email, otp });
    if (!result.success) throw new InternalServerError("Email sending failed in background worker");
  }
}, { connection });

emailWorker.on('failed', (job, err) => {
  console.error(`[BullMQ Job Failed] ${job.id}: ${err.message}`);
});
