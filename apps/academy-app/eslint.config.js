// https://docs.expo.dev/guides/using-eslint/
const expoConfig = require("eslint-config-expo/flat");

module.exports = [
  ...expoConfig,
  {
    ignores: ["dist/*", ".expo/*", "web-build/*", "node_modules/*"],
  },
  {
    // The React Compiler is not enabled in this project (no `experiments.reactCompiler`
    // in app.json), so the compiler-only rules from eslint-plugin-react-hooks v7 are
    // not useful here: they fire on data-loading effects (setState in an effect),
    // on `Date.now()` during render, and on memoization they cannot verify. The
    // correctness rules (rules-of-hooks, exhaustive-deps, ...) stay on.
    rules: {
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/purity": "off",
      "react-hooks/immutability": "off",
      "react-hooks/preserve-manual-memoization": "off",
    },
  },
];
