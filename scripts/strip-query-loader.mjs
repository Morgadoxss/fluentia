/**
 * Loader local: permite importar no Node os módulos do site, que usam
 * cache-bust (?v=...) nos imports relativos para o navegador.
 */
export async function resolve(specifier, context, nextResolve) {
  if (specifier.includes('?v=')) {
    return nextResolve(specifier.split('?v=')[0], context);
  }
  return nextResolve(specifier, context);
}
