// Requirement callback route: /fail (alias of /payment/fail).
// Re-exporting the page keeps the query string intact and returns 200
// directly instead of a redirect hop.
export { default } from "../payment/fail/page";
