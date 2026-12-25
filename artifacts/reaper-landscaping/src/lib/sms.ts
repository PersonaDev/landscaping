import { SMS_NUMBER } from "./site";

/** Opens a text to the business with these words already typed. */
export function smsHref(lines: string[]) {
  const separator =
    typeof navigator !== "undefined" && /iPad|iPhone|iPod/.test(navigator.userAgent) ? "&" : "?";
  return `sms:${SMS_NUMBER}${separator}body=${encodeURIComponent(lines.filter(Boolean).join(" "))}`;
}
