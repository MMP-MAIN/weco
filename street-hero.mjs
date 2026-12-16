// Keep the original homepage and its consultation links on phones and touch devices.
const desktop = matchMedia('(min-width: 981px) and (hover: hover) and (pointer: fine)')
let loading = false
async function prepareStreet() {
  if (loading || !desktop.matches || navigator.connection?.saveData) return
  loading = true
  try {
    const { mountStreet } = await import('./street-scene.mjs?v=1')
    mountStreet(desktop)
    desktop.removeEventListener('change', prepareStreet)
  } catch (error) {
    loading = false
    console.warn('WECO street unavailable. Using the static homepage.', error)
  }
}
desktop.addEventListener('change', prepareStreet)
prepareStreet()
