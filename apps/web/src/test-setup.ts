// jsdom no trae matchMedia. Las pruebas corren como con movimiento reducido, sin animaciones.
const reduced = "(prefers-reduced-motion: reduce)";
globalThis.matchMedia ??= (query: string) =>
  ({
    matches: query === reduced,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }) as MediaQueryList;
