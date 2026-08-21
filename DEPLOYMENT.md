# TAYA-STEPS deployment guide

## Public demonstration

1. Extract the repository.
2. Upload all files and folders to the site root or GitHub repository root.
3. If using GitHub Pages, enable GitHub Actions under Pages settings.
4. The included workflow publishes the static application.

The project uses relative paths and can be hosted below a project path such as `/TAYA-STEPS-V15/`.

## Local verification

```bash
npm test
python3 -m http.server 8080
```

Open `http://localhost:8080` and complete the full participant pathway.

## Live research deployment

Do not enable live mode until the approved empirical model, service scenario, participant pathway and secure research endpoint are configured. The public synthetic model is intentionally blocked from live mode.
