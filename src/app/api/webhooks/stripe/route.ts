import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe/client'
import { syncSubscription } from '@/lib/stripe/sync'
import type Stripe from 'stripe'

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')

  if (!sig) return NextResponse.json({ error: 'No signature' }, { status: 400 })

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        if (session.mode !== 'subscription') break

        const sub = await stripe.subscriptions.retrieve(session.subscription as string)
        const err = await syncSubscription(session.customer as string, sub)
        if (err) console.error('[webhook] syncSubscription error', err)
        break
      }

      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription
        const err = await syncSubscription(sub.customer as string, sub)
        if (err) console.error('[webhook] syncSubscription error', err)
        break
      }
    }
  } catch (err) {
    console.error('[webhook] handler error', err)
  }

  return NextResponse.json({ received: true })
}
