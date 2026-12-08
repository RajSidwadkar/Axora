export const ALLOWED_EXTENSIONS = [
  "pdf",
  "docx",
  "txt",
  "xlsx",
  "png",
  "jpg",
  "jpeg",
] as const;

export const MAX_FILE_SIZE = 25 * 1024 * 1024;

export const ACCEPT_ATTRIBUTE = ALLOWED_EXTENSIONS.map(
  (ext) => `.${ext}`,
).join(",");

export function validateFile(file: File): string | null {
  const lastDotIndex = file.name.lastIndexOf(".");
  const extension =
    lastDotIndex > 0 ? file.name.slice(lastDotIndex + 1).toLowerCase() : "";

  if (!(ALLOWED_EXTENSIONS as readonly string[]).includes(extension)) {
    return `Unsupported file type: ${file.name}`;
  }

  if (file.size > MAX_FILE_SIZE) {
    return `${file.name} is larger than 25 MB`;
  }

  return null;
}
