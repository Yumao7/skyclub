// Tab-local storage keeps adjacent tabs independent. Never write on every animation frame.
const key = 'skyclub:flight:v2'
export function rememberFlight(snapshot) {
  try {
    if (snapshot) sessionStorage.setItem(key, JSON.stringify(snapshot))
    else sessionStorage.removeItem(key)
  } catch {
    /* Browsing within the same document still works without storage. */
  }
}
export function readFlight(count) {
  try {
    const f = JSON.parse(sessionStorage.getItem(key))
    if (!f || !Array.isArray(f.xyz) || f.xyz.length !== 3) return
    if (
      ![...f.xyz, f.angle, f.yaw, f.tilt, f.dist, f.aspect, f.airTime, f.windTime, f.passage].every(
        Number.isFinite,
      )
    )
      return
    if (
      f.dist < 20 ||
      f.dist > 33 ||
      f.aspect <= 0 ||
      f.tilt < 0.03 ||
      f.tilt > 0.22 ||
      f.xyz.some((n) => Math.abs(n) > 500)
    )
      return
    if (f.dock !== null && !(Number.isInteger(f.dock) && f.dock >= 0 && f.dock < count)) return
    return f
  } catch {
    return
  }
}
