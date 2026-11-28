import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { currentUser } from '@clerk/nextjs/server';
import { db } from '@/utils/db';
import { UserSubscription } from '@/utils/schema';
import { eq } from 'drizzle-orm';
import moment from 'moment';

export async function POST(request) {
  try {
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return NextResponse.json(
        { success: false, error: 'Razorpay secret key not configured on server' },
        { status: 500 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const order_id = body.razorpay_order_id || body.order_id;
    const payment_id = body.razorpay_payment_id || body.payment_id;
    const razorpay_signature = body.razorpay_signature || body.signature;
    const plan = body.plan || 'basic';

    // 1. Validate required fields
    if (!order_id || !payment_id || !razorpay_signature) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required payment verification fields (order_id, payment_id, signature).',
        },
        { status: 400 }
      );
    }

    // 2. Generate HMAC-SHA256 signature
    const generatedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${order_id}|${payment_id}`)
      .digest('hex');

    // 3. Compare generated signature with razorpay_signature (constant-time comparison)
    const isSignatureValid =
      generatedSignature.length === razorpay_signature.length &&
      crypto.timingSafeEqual(
        Buffer.from(generatedSignature, 'utf8'),
        Buffer.from(razorpay_signature, 'utf8')
      );

    // Signature mismatch: return 400, do NOT mark as paid
    if (!isSignatureValid) {
      return NextResponse.json(
        {
          success: false,
          error: 'Payment signature verification failed. Signatures do not match.',
        },
        { status: 400 }
      );
    }

    // 4. Identify user for subscription record
    let userEmail = body.userEmail || null;
    try {
      const authUser = await currentUser();
      if (authUser?.primaryEmailAddress?.emailAddress) {
        userEmail = authUser.primaryEmailAddress.emailAddress;
      }
    } catch {
      // Session parsing fallback
    }

    // 5. Anti-replay check & record subscription if database is configured
    if (db && userEmail) {
      const existing = await db
        .select()
        .from(UserSubscription)
        .where(eq(UserSubscription.paymentId, payment_id));

      if (!existing || existing.length === 0) {
        await db.insert(UserSubscription).values({
          userEmail,
          plan,
          orderId: order_id,
          paymentId: payment_id,
          status: 'active',
          createdAt: moment().format('DD-MM-YYYY'),
        });
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Payment verified successfully.',
        order_id,
        payment_id,
        plan,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Razorpay signature verification error:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Internal server error during verification' },
      { status: 500 }
    );
  }
}
