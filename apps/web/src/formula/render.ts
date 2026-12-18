import katex from "katex";
import "katex/dist/katex.min.css";

export const renderTex = (tex: string, element: HTMLElement) =>
  katex.render(tex, element, { throwOnError: false });
