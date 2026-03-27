export function calculateServiceStatus(
  enlistDate?: string | null,
  dischargeDate?: string | null
) {
  if (!enlistDate || !dischargeDate) {
    return null
  }

  const enlist = new Date(enlistDate)
  const discharge = new Date(dischargeDate)
  const today = new Date()

  const msPerDay = 1000 * 60 * 60 * 24

  const totalDays = Math.max(
    1,
    Math.ceil((discharge.getTime() - enlist.getTime()) / msPerDay)
  )

  const elapsedDays = Math.min(
    totalDays,
    Math.max(0, Math.ceil((today.getTime() - enlist.getTime()) / msPerDay))
  )

  const remainingDays = Math.max(
    0,
    Math.ceil((discharge.getTime() - today.getTime()) / msPerDay)
  )

  const progress = Math.min(
    100,
    Math.max(0, Math.round((elapsedDays / totalDays) * 100))
  )

  return {
    totalDays,
    elapsedDays,
    remainingDays,
    progress,
  }
}