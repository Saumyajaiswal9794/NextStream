// Root ESLint config re-exports the frontend config so `eslint frontend`
// works from the workspace root without "Plugin '' not found" errors.
export { default } from "./frontend/eslint.config.mjs";
