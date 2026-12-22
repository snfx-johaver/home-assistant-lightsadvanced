import { LitElement } from "lit";

export function defineSceneLibraryElement(name: string, element: CustomElementConstructor) {
  // An old dashboard resource and the current sidebar can share a page.
  if (!customElements.get(name)) customElements.define(name, element);
}

function buttonText(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? "";
  if (!(node instanceof Element) || node.matches('ha-icon, svg, [aria-hidden="true"]')) return "";
  return Array.from(node.childNodes, buttonText).join(" ");
}

export class SceneLibraryElement extends LitElement {
  private readonly generatedTitles = new WeakMap<HTMLElement, string>();

  constructor() {
    super();
    this.addController({hostUpdated: () => this.updateButtonTitles()});
  }

  private updateButtonTitles() {
    for (const button of this.renderRoot.querySelectorAll<HTMLElement>('button, [role="button"], summary')) {
      const current = button.getAttribute("title");
      if (current !== null && current !== this.generatedTitles.get(button)) continue;

      const title = button.getAttribute("aria-label")?.trim() || buttonText(button).replace(/\s+/g, " ").trim();
      if (title) {
        if (current !== title) button.title = title;
        this.generatedTitles.set(button, title);
      } else if (current !== null) {
        button.removeAttribute("title");
        this.generatedTitles.delete(button);
      }
    }
  }
}
