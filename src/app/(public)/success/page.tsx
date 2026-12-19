// Requirement callback route: /success (alias of /payment/success).
// Re-exporting the page keeps the query string (e.g. ?session_id=...) intact
// and returns 200 directly instead of a redirect hop.
export { default } from "../payment/success/page";
