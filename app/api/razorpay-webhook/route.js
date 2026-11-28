import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { db } from '@/utils/db';
import { UserSubscription } from '@/utils/schema';
import { eq } from 'drizzle-orm';
import moment from 'moment';

/**
 * Official Razorpay Webhook Handler
 * Receives server-to-server notifications from Razorpay (e.g. payment.captured, order.paid)
 * Guarantees subscriptions are activated even if the user drops internet before returning to the UI.
 */
export async function POST(request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-razorpay-signature');

    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    // If webhook secret is configured, strictly verify signature
    if (webhookSecret) {
      if (!signature) {
        return NextResponse.json({ error: 'Missing webhook signature' }, { status: 400 });
      }

      const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(rawBody)
        .digest('hex');

      const isSignatureValid =
        expectedSignature.length === signature.length &&
        crypto.timingSafeEqual(
          Buffer.from(expectedSignature, 'utf8'),
          Buffer.from(signature, 'utf8')
        );

      if (!isSignatureValid) {
        return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 });
      }
    }

    const payload = JSON.parse(rawBody);
    const event = payload?.event;

    // Handle payment.captured or order.paid
    if (event === 'payment.captured' || event === 'order.paid') {
      const payment = payload?.payload?.payment?.entity;
      const paymentId = payment?.id;
      const orderId = payment?.order_id;
      const userEmail = payment?.notes?.userEmail;
      const plan = payment?.notes?.plan || (payment?.amount === 49900 ? 'pro' : 'basic');

      if (db && paymentId && userEmail) {
        // Check if already processed
        const existing = await db
          .select()
          .from(UserSubscription)
          .where(eq(UserSubscription.paymentId, paymentId));

        if (!existing || existing.length === 0) {
          await db.insert(UserSubscription).values({
            userEmail,
            plan,
            orderId: orderId || `order_${Date.now()}`,
            paymentId,
            status: 'active',
            createdAt: moment().format('DD-MM-YYYY'),
          });
          console.log(`[Webhook] Activated ${plan} plan for ${userEmail} (Payment: ${paymentId})`);
        }
      }
    }

    return NextResponse.json({ status: 'ok' }, { status: 200 });
  } catch (error) {
    console.error('Webhook processing error:', error);
    return NextResponse.json({ error: 'Webhook processing error' }, { status: 500 });
  }
}
