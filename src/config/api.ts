/** Base URL of browersfc-rest-api, without a trailing slash. */
export const API_BASE_URL = (process.env.API_URL || "http://localhost:5050/api").replace(
  /\/+$/,
  "",
);
