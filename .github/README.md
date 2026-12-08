# GitHub automation

**Status:** Planned. No workflow is active yet.

## Planned files

- workflows/ci.yml: Run on pull requests and pushes to main. Use a supported Node LTS version selected at implementation. Install dependencies separately in frontend and backend using npm ci, then run lint, build and tests. Start an isolated MongoDB test service for integration tests when required.
- pull_request_template.md: Describe the change, linked task, tests actually run, screenshots for UI changes and security implications.

## Development workflow

Create a feature branch for each implementation slice; keep commits small and descriptive. Run local checks before pushing. Open a pull request, inspect the diff and verify CI before merging. Never commit secrets, real patient data or generated dependency directories.

Initial documentation is committed directly to main; application work will use feature branches.
