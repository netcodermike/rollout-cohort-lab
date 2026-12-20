export async function operation({ flag, percent, subjects, overrides = {} }, cohorts) {
  if (!Number.isFinite(percent) || percent < 0 || percent > 100) throw new TypeError('Invalid rollout percent')
  if (!overrides || typeof overrides !== 'object' || Array.isArray(overrides) ||
      Object.values(overrides).some(value => typeof value !== 'boolean')) throw new TypeError('Invalid overrides')
  const { buckets } = await cohorts({ flag, subjects })
  const threshold = percent < 0.005 ? 0 : Math.round(Number(percent + 'e2'))
  const enabled = []
  const disabled = []
  for (const subject of Object.keys(buckets).sort()) {
    const active = Object.hasOwn(overrides, subject) ? overrides[subject] : buckets[subject] < threshold
    ;(active ? enabled : disabled).push(subject)
  }
  const overridden = Object.keys(buckets).filter(id => Object.hasOwn(overrides, id)).sort()
  return { overridden, threshold, enabled, disabled, buckets }
}
