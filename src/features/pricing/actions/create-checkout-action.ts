'use server';

import { redirect } from 'next/navigation';
import Stripe from 'stripe';

import { stripeAdmin } from '@/libs/stripe/stripe-admin';
import { getAuthUser } from '@/features/account/controllers/get-auth-user';
import { getEnvVar } from '@/utils/get-env-var';

export async function createCheckoutAction(priceId: string) {
  console.log('=== CHECKOUT ACTION START ===');
  console.log('Received priceId:', priceId);

  const user = await getAuthUser();

  if (!user) {
    console.error('No authenticated user found');
    redirect('/login');
  }

  console.log('User ID:', user.id);

  const successUrl = getEnvVar(process.env.NEXT_PUBLIC_SITE_URL, 'NEXT_PUBLIC_SITE_URL') + '/pricing?success=true';
  const cancelUrl = getEnvVar(process.env.NEXT_PUBLIC_SITE_URL, 'NEXT_PUBLIC_SITE_URL') + '/pricing?canceled=true';

  const checkoutSession = await stripeAdmin.checkout.sessions.create({
    mode: 'subscription',
    customer_email: user.email,
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    success_url: successUrl,
    cancel_url: cancelUrl,
    client_reference_id: user.id,           // ← Important for customer mapping
    metadata: {
      userId: user.id,
    },
  });

  console.log('✅ Checkout session created:', checkoutSession.id);

  if (checkoutSession.url) {
    redirect(checkoutSession.url);
  }
}