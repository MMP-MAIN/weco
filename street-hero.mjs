// Keep the original cover for data saver and unsupported browsers.
if (!navigator.connection?.saveData && window.PointerEvent) {
  import('./street-scene.mjs?v=2')
    .then(({ mountStreet }) => mountStreet())
    .catch(error => console.warn('WECO street unavailable. Using the static homepage.', error))
}
