// Requirement callback route: /cancel (alias of /payment/cancel).
// Re-exporting the page keeps the query string (e.g. ?session_id=...&order=...)
// intact and returns 200 directly instead of a redirect hop.
export { default } from "../payment/cancel/page";
