export function normalizarTexto(value: string): string {
  return value
    .normalize("NFD")
    .replaceAll(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase();
}

export function getEditorText(html: string): string {
  const parsed = new DOMParser().parseFromString(html, "text/html");
  parsed.body.querySelectorAll("br").forEach((element) => element.replaceWith("\n"));
  parsed.body.querySelectorAll("p, div, li").forEach((element) => element.append("\n"));
  return parsed.body.textContent?.replace(/\n{3,}/g, "\n\n").trim() ?? "";
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
