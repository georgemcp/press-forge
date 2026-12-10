export function sanitizeUploadedSvg(rawBytes: Buffer): Buffer {
  const text = rawBytes.toString("utf8");
  if (!/<svg[\s>]/i.test(text)) {
    throw new Error("Invalid SVG markup.");
  }
  if (/<!ENTITY|<!DOCTYPE/i.test(text)) {
    throw new Error("SVG DTD/entity declarations are not allowed.");
  }
  if (/<script[\s>]|<foreignObject[\s>]|javascript:|data:text\/html/i.test(text)) {
    throw new Error("Active scripts or foreignObject elements are not permitted in SVG logos.");
  }
  if (/\bon[a-z]+\s*=/i.test(text)) {
    throw new Error("Inline event attributes are not permitted in SVG logos.");
  }
  if (/(?:href|xlink:href)\s*=\s*["']\s*(?:https?:|\/\/|file:)/i.test(text)) {
    throw new Error("External network references are not permitted in SVG logos.");
  }
  return Buffer.from(text, "utf8");
}
