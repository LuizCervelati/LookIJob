import type Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'

// Uses service role — only call from server/webhook handlers
function adminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )
}

type Plan = 'free' | 'plus' | 'pro'

function planFromPriceId(priceId: string): Plan {
  if (priceId === process.env.STRIPE_PRICE_PLUS) return 'plus'
  if (priceId === process.env.STRIPE_PRICE_PRO) return 'pro'
  return 'free'
}

export async function syncSubscription(
  customerId: string,
  subscription: Stripe.Subscription,
) {
  const supabase = adminClient()

  const priceId = subscription.items.data[0]?.price.id ?? ''
  const plan = planFromPriceId(priceId)
  const status = subscription.status

  const isActive = status === 'active' || status === 'trialing'
  const periodEnd = subscription.items.data[0]?.current_period_end
  const expiresAt = isActive && periodEnd
    ? new Date(periodEnd * 1000).toISOString()
    : null

  const { error } = await supabase
    .from('profiles')
    .update({
      plan: isActive ? plan : 'free',
      plan_expires_at: expiresAt,
      stripe_subscription_id: subscription.id,
    })
    .eq('stripe_customer_id', customerId)

  return error
}

export async function setStripeCustomer(userId: string, customerId: string) {
  const supabase = adminClient()
  const { error } = await supabase
    .from('profiles')
    .update({ stripe_customer_id: customerId })
    .eq('id', userId)
  return error
}

export async function getProfileByCustomerId(customerId: string) {
  const supabase = adminClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('id, stripe_customer_id')
    .eq('stripe_customer_id', customerId)
    .single()
  return { data, error }
}
