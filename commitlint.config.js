export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "scope-empty": [2, "never"],
    "scope-enum": [
      2,
      "always",
      [
        "repo",
        "repo-internal",
        "types",
        "collections",
        "strings",
        "functions",
        "async",
        "result",
        "events",
        "errors",
        "http",
        "serialize",
      ],
    ],
    "subject-empty": [2, "never"],
  },
};
