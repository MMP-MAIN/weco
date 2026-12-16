// Load the drawing code with the page. The original cover remains if unsupported.
import { mountStreet } from './street-scene.mjs?v=4'

if (window.PointerEvent) {
  try { mountStreet() }
  catch (error) { console.warn('WECO street unavailable. Using the static homepage.', error) }
}
