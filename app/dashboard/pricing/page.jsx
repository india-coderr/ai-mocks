"use client";
import React, { useState } from 'react';
import Script from 'next/script';
import { useUser } from '@clerk/nextjs';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Check, Sparkles, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function PricingPage() {
  const { user } = useUser();
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (planType) => {
    if (!user) {
      toast.error("Please sign in to upgrade your plan.");
      return;
    }

    setLoading(true);
    try {
      // 1. Create order on server
      const orderRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: planType }),
      });
      const order = await orderRes.json();

      if (!orderRes.ok) {
        throw new Error(order?.error || 'Order creation failed');
      }

      // Check if Razorpay script is loaded
      if (typeof window === 'undefined' || !window.Razorpay) {
        toast.error("Razorpay SDK is loading. Please check your internet connection and try again.");
        return;
      }

      // 2. Open official Razorpay Standard Checkout modal
      const razorpayKey = order.key_id || order.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      if (!razorpayKey) {
        throw new Error("Razorpay Key ID is missing. Please configure NEXT_PUBLIC_RAZORPAY_KEY_ID.");
      }

      const options = {
        key: razorpayKey,
        amount: order.amount,
        currency: order.currency || 'INR',
        name: 'AI Mock-Birds',
        description: `${planType.toUpperCase()} Subscription Plan`,
        order_id: order.order_id || order.id,
        prefill: {
          name: user?.fullName || '',
          email: user?.primaryEmailAddress?.emailAddress || '',
        },
        theme: {
          color: '#4845d2',
        },
        modal: {
          ondismiss: () => {
            toast.info("Payment cancelled.");
          },
        },
        handler: async (response) => {
          try {
            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                plan: planType,
                userEmail: user?.primaryEmailAddress?.emailAddress,
              }),
            });

            const verifyData = await verifyRes.json();
            if (verifyRes.ok && verifyData.success) {
              toast.success(`Upgraded to ${planType.toUpperCase()} plan successfully!`);
              setTimeout(() => {
                window.location.href = '/dashboard';
              }, 1200);
            } else {
              toast.error(verifyData?.error || "Payment verification failed.");
            }
          } catch (verr) {
            console.error(verr);
            toast.error("Network error during payment verification. Please contact support.");
          }
        },
      };

      const rzp = new window.Razorpay(options);

      rzp.on('payment.failed', function (response) {
        console.error('Payment failed:', response.error);
        toast.error(response?.error?.description || "Payment failed. Please try again.");
      });

      rzp.open();
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Checkout error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-12 px-6 max-w-5xl mx-auto text-zinc-900 dark:text-zinc-100">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      {/* Header */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        {/* <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Simple, Transparent Pricing</span>
        </div> */}
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
          Invest in Your Next Tech Interview
        </h1>
        <p className="text-sm md:text-base text-zinc-500 dark:text-zinc-400">
          Start for free, or upgrade to access unlimited mock interviews, customized questions, and advanced AI feedback.
        </p>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 items-stretch">
        {/* Free Plan */}
        <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 bg-white dark:bg-zinc-900 flex flex-col justify-between shadow-xs">
          <div>
            <h3 className="text-lg font-bold">Free Starter</h3>
            <p className="text-xs text-zinc-500 mt-1">Ideal for testing out the interview simulator.</p>
            <div className="my-5">
              <span className="text-3xl font-extrabold">₹0</span>
              <span className="text-xs text-zinc-400"> / forever</span>
            </div>
            <ul className="space-y-3 text-xs md:text-sm text-zinc-600 dark:text-zinc-300">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Up to <strong>3 Mock Interviews</strong></span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Webcam & Microphone preview</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Real-time Speech-to-Text</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Basic AI Rating & Suggestions</span>
              </li>
            </ul>
          </div>
          <Link href="/dashboard" className="w-full mt-6">
            <Button variant="outline" className="w-full h-11 border-zinc-300 dark:border-zinc-700 cursor-pointer">
              Current Plan
            </Button>
          </Link>
        </div>

        {/* Basic Plan */}
        <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 bg-white dark:bg-zinc-900 flex flex-col justify-between shadow-xs hover:shadow-md transition">
          <div>
            <h3 className="text-lg font-bold text-primary">Basic Plan</h3>
            <p className="text-xs text-zinc-500 mt-1">For active job seekers preparing for interviews.</p>
            <div className="my-5">
              <span className="text-3xl font-extrabold">₹199</span>
              <span className="text-xs text-zinc-400"> / month</span>
            </div>
            <ul className="space-y-3 text-xs md:text-sm text-zinc-600 dark:text-zinc-300">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary shrink-0" />
                <span>Up to <strong>15 Mock Interviews</strong></span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary shrink-0" />
                <span>Custom Tech Stack & Experience Level</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary shrink-0" />
                <span>Text-to-Speech audio questions</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary shrink-0" />
                <span>Permanent Session History</span>
              </li>
            </ul>
          </div>
          <Button
            disabled={loading}
            onClick={() => handleSubscribe('basic')}
            className="w-full h-11 mt-6 border border-primary text-primary hover:bg-primary hover:text-white cursor-pointer transition font-medium"
            variant="outline"
          >
            Upgrade to Basic
          </Button>
        </div>

        {/* Pro Plan */}
        <div className="border-2 border-primary rounded-2xl p-6 bg-indigo-50/30 dark:bg-zinc-900 flex flex-col justify-between shadow-md relative">
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-xs font-bold bg-primary text-white shadow-xs">
            RECOMMENDED
          </span>
          <div>
            <h3 className="text-lg font-bold text-primary">Pro Unlimited</h3>
            <p className="text-xs text-zinc-500 mt-1">For comprehensive prep with zero limitations.</p>
            <div className="my-5">
              <span className="text-3xl font-extrabold text-primary">₹499</span>
              <span className="text-xs text-zinc-400"> / month</span>
            </div>
            <ul className="space-y-3 text-xs md:text-sm text-zinc-600 dark:text-zinc-300">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary shrink-0" />
                <span><strong>Unlimited Mock Interviews</strong></span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary shrink-0" />
                <span>Priority Google Gemini AI generation</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary shrink-0" />
                <span>Deep question-by-question scoring</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary shrink-0" />
                <span>Voice transcription + Audio synthesis</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary shrink-0" />
                <span>Continuous lifetime analytics</span>
              </li>
            </ul>
          </div>
          <Button
            disabled={loading}
            onClick={() => handleSubscribe('pro')}
            className="w-full h-11 mt-6 bg-primary hover:bg-primary/90 text-white font-semibold cursor-pointer shadow-sm transition"
          >
            Upgrade to Pro
          </Button>
        </div>
      </div>

      <div className="mt-12 text-center flex items-center justify-center gap-2 text-xs text-zinc-400">
        <ShieldCheck className="h-4 w-4 text-emerald-600" />
        <span>Secure 256-bit encrypted payments powered by Razorpay. Cancel anytime.</span>
      </div>
    </div>
  );
}
