const CURSO_ARCHIVO_MAX_BYTES = 20 * 1024 * 1024;
const CURSO_ARCHIVO_EXTENSIONS = [
  "pdf", "doc", "docx", "odt", "rtf", "txt",
  "xls", "xlsx", "ods", "csv",
  "ppt", "pptx", "odp",
  "jpg", "jpeg", "png", "gif", "webp",
  "mp3", "mp4", "zip", "7z",
];

export const CURSO_ARCHIVO_ACCEPT = CURSO_ARCHIVO_EXTENSIONS.map((extension) => `.${extension}`).join(",");

export function validateCourseFile(file: File): string | null {
  if (file.size > CURSO_ARCHIVO_MAX_BYTES) {
    return "El archivo no puede pesar más de 20 MB, límite actual del servidor.";
  }
  const extensionIndex = file.name.lastIndexOf(".");
  const extension = extensionIndex > 0 ? file.name.slice(extensionIndex + 1).toLowerCase() : "";
  if (!CURSO_ARCHIVO_EXTENSIONS.includes(extension)) {
    return `Tipo de archivo no permitido. Se aceptan: ${CURSO_ARCHIVO_EXTENSIONS.join(", ")}.`;
  }
  return null;
}
