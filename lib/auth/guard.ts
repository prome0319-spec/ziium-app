import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export type AppProfile = {
  id: string
  name: string
  role: 'user' | 'pm_leader' | 'admin'
  onboarding_completed: boolean
  member_type: 'soldier' | 'youth' | null
  birth_date: string | null
  enlist_date: string | null
  discharge_date: string | null
  unit_name: string | null
  avatar_url: string | null
  pm_group_id: string | null
}

export async function getCurrentUserProfile() {
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return { user: null, profile: null }
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select(
      `
      id,
      name,
      role,
      onboarding_completed,
      member_type,
      birth_date,
      enlist_date,
      discharge_date,
      unit_name,
      avatar_url,
      pm_group_id
      `
    )
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    return { user, profile: null }
  }

  return {
    user,
    profile: profile as AppProfile,
  }
}

export async function requireAppUser() {
  const { user, profile } = await getCurrentUserProfile()

  if (!user || !profile) {
    redirect('/login')
  }

  if (!profile.onboarding_completed) {
    redirect('/onboarding')
  }

  return { user, profile }
}

export async function requireAdminUser() {
  const { user, profile } = await requireAppUser()

  if (profile.role !== 'admin') {
    redirect('/dashboard')
  }

  return { user, profile }
}

export async function requireOnboardingUser() {
  const { user, profile } = await getCurrentUserProfile()

  if (!user || !profile) {
    redirect('/login')
  }

  if (profile.onboarding_completed) {
    redirect('/dashboard')
  }

  return { user, profile }
}