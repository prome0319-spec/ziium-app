import OnboardingForm from '@/components/onboarding/onboarding-form'
import { requireOnboardingUser } from '@/lib/auth/guard'

export default async function OnboardingGate() {
  await requireOnboardingUser()

  return <OnboardingForm />
}