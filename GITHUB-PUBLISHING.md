# Publish TideLog to its existing GitHub Pages site

This package is configured for the existing repository `phillavery-code/TideLog`.

Expected site URL: https://phillavery-code.github.io/TideLog/

## Important
- The Vite base path is already set to `/TideLog/` in `vite.config.js`.
- `.github/workflows/deploy.yml` builds the project and deploys `dist` to GitHub Pages whenever code is pushed to `main`.
- Do not upload the `dist` folder manually. GitHub Actions builds it from source.
- Do not overwrite or delete the repository's `.git` folder when copying files.

## GitHub Pages setting
In the repository, open Settings > Pages. Under Build and deployment, set Source to **GitHub Actions**.

## Workflow
After committing the project to `main`, open Actions and select `Deploy TideLog to GitHub Pages`. Wait for the run to complete successfully. The site should be at https://phillavery-code.github.io/TideLog/.

## If the app already has a custom domain
Do not remove or change the existing `CNAME` file or custom-domain setting without checking first. The `/TideLog/` base is for the default GitHub Pages project URL. A custom domain or account-level `phillavery-code.github.io` site would instead require `base: '/'`.
