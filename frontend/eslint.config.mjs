import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
  {
    rules: {
      // Remote catalog images are rendered with <img> plus an onError fallback.
      "@next/next/no-img-element": "off",
      // Client pages intentionally load API data in effects; the loading state is
      // set before an async request, not as a synchronous render cascade.
      "react-hooks/set-state-in-effect": "off",
    },
  },
]);

export default eslintConfig;
