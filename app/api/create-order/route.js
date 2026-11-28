import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { currentUser } from '@clerk/nextjs/server';

export async function POST(request) {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: 'Razorpay credentials not configured in environment variables.' },
        { status: 500 }
      );
    }

    const body = await request.json().catch(() => ({}));
    let { amount, currency, receipt, plan } = body;

    // 1. Determine amount: either from direct amount (in paise) or from selected plan
    if (!amount) {
      if (plan === 'basic') amount = 19900; // ₹199
      else if (plan === 'pro') amount = 49900; // ₹499
      else amount = 19900;
    }

    // 2. Minimum amount validation (must be at least 100 paise = ₹1)
    amount = Number(amount);
    if (!amount || isNaN(amount) || amount < 100) {
      return NextResponse.json(
        { error: 'Invalid amount. Minimum amount is 100 paise (₹1).' },
        { status: 400 }
      );
    }

    currency = currency || 'INR';
    receipt = receipt || `rcpt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    // 3. User identification if signed in
    let userEmail = body.userEmail || null;
    try {
      const authUser = await currentUser();
      if (authUser?.primaryEmailAddress?.emailAddress) {
        userEmail = authUser.primaryEmailAddress.emailAddress;
      }
    } catch {
      // Session parsing fallback
    }

    // 4. Call Razorpay API to create order
    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const order = await razorpay.orders.create({
      amount,
      currency,
      receipt,
      notes: {
        plan: plan || 'custom',
        userEmail: userEmail || 'guest',
      },
    });

    // 5. Return order details
    return NextResponse.json(
      {
        order_id: order.id,
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        key_id: keyId,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Razorpay order creation error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to create Razorpay order' },
      { status: 500 }
    );
  }
}
