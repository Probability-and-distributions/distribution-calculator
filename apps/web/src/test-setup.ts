import { configure } from "@testing-library/react";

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

// Las pantallas se cargan con lazy. Transformar Recharts tarda más de 1 s la primera vez,
// así que se precargan para que las esperas de las pruebas no venzan.
await import("./screens/PdfScreen.tsx");
await import("./screens/CdfScreen.tsx");

// Las pruebas de App montan toda la pantalla. Con la suite en paralelo, 1 s se queda corto.
configure({ asyncUtilTimeout: 3000 });
