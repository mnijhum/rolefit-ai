import { ApiError } from "@/lib/api";

/** Map usage-related API errors to friendly copy for the user flow. */
export function formatUsageError(err: unknown): string {
  if (!(err instanceof ApiError)) {
    return "Something went wrong. Please try again.";
  }
  if (err.status === 429) {
    if (err.message.toLowerCase().includes("pdf")) {
      return "You have reached your daily PDF export limit.";
    }
    return "You have reached your daily tailoring limit.";
  }
  if (err.status === 403) {
    if (err.message.toLowerCase().includes("suspend")) {
      return "Your account is suspended. Please contact support.";
    }
    return err.message;
  }
  if (err.status === 404 && err.message.toLowerCase().includes("pdf")) {
    return "PDF link expired or not found. Export again to generate a fresh download.";
  }
  return err.message;
}
