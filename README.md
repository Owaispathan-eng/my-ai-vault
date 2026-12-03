# AI Vault — Personal Resource Library

A static React app for collecting prompts, agent skills, visual styles, project notes and files. It uses GitHub as the content store and GitHub Pages for the website. There is no website login and no conventional backend server.

## What is included

- Prompt Library — save, search, copy and download prompts.
- Skill Library — save `SKILL.md` content or attach ZIP / skill files.
- Style Library — save reusable visual directions and reference files.
- Clone Studio — select a saved style, add a topic/script and generate a structured clone prompt.
- Projects and Files — keep project notes and attached resources together.
- GitHub sync — read and write a `vault/catalog.json` file and attachments to a repository using the GitHub REST API.
- Git history — each resource change is a normal repository commit.

## Important privacy and hosting note

GitHub Pages serves a static website. The Pages website is reachable by anyone who knows or discovers its URL. For private resource storage, use a **separate private GitHub repository** for the content (for example, `my-ai-vault-data`). This app does not publish that private repository's content into the website build. It reads the content from the GitHub API only after you connect it in Settings.

There is no site login. To read a private content repository or write any changes, you enter a fine-grained GitHub token in Settings. The token is stored in `sessionStorage` for the current browser tab session only. It is not committed into the source code or stored in `localStorage`. Anyone with access to the browser session while the token is active may be able to use it, so disconnect the vault and close the tab on a shared computer. Do not use this setup for highly sensitive data.

If your GitHub Pages plan/repository configuration requires the Pages source repository to be public, keep that repository limited to app code. GitHub Pages availability by plan is documented at <https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages>.

## 1. Create two repositories

1. Create a repository named `my-ai-vault` for this app. For the simplest GitHub Pages setup, make this repository public; it contains the app source only.
2. Create a second repository named `my-ai-vault-data`, set it to **Private**, and initialise it with a `README.md` so it has a default branch. This repository stores your catalog and files.
3. You can choose different names; the app asks for the data repository owner, name and branch in Settings.

The app creates this content structure when you save your first resource:

```text
my-ai-vault-data/
└── vault/
    ├── catalog.json
    └── assets/
        ├── resource-...-skill.zip
        └── resource-...-reference.png
```

## 2. Create a fine-grained GitHub token

1. Visit <https://github.com/settings/personal-access-tokens/new>.
2. Choose **Fine-grained token**.
3. Set the resource owner to your account.
4. Under Repository access, select **Only select repositories** and choose `my-ai-vault-data`.
5. Grant **Contents: Read and write**. No administration, workflow or other permissions are needed.
6. Create the token and copy it. GitHub only shows the token at creation time.

This token is required to write resource changes. It is also used to read your private repository. The app does not need a token to read a public repository, but it still needs a token to save changes.

## 3. Run locally

Install Node.js 20 or newer, then:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`). Open **Settings → GitHub settings**, enter your GitHub username/organisation, content repository name, optional branch override (leave blank to auto-detect the default branch) and fine-grained token, then connect.

## 4. Deploy to GitHub Pages

1. Push this project to the `main` branch of `my-ai-vault`.
2. In the app repository, open **Settings → Pages**.
3. Under Build and deployment, choose **GitHub Actions** as the source.
4. The included `.github/workflows/deploy.yml` builds and deploys the app automatically on each push to `main`.
5. When the workflow succeeds, GitHub shows the Pages URL in the repository's Pages settings and workflow deployment.

The workflow configures the project path automatically for a normal project Pages URL (`https://OWNER.github.io/REPOSITORY/`). If you use a custom domain or the special `OWNER.github.io` repository, adjust the build `--base` option in `.github/workflows/deploy.yml` to `/`.

## 5. Using the app

- Add prompts, skills, styles, projects or files from the relevant library page.
- Paste text into Content / instructions for prompts, `SKILL.md` files and style instructions.
- Attach a ZIP, PDF, Markdown file, image or other resource. This initial version caps a single upload at 20 MB.
- Search across titles, descriptions, categories, tags and text content.
- Use Clone Studio to combine a saved style with a topic, script, voiceover choice and extra direction.
- Copy the generated prompt or save it into Prompt Library.
- Edit or remove resources from their cards. Removing a resource from the catalog does not delete its attachment from GitHub; this is intentional to avoid accidental data loss. You can clean unused attachments from the data repository manually.

## Storage considerations

GitHub is useful for small files, text resources, code, skill packages and version history. It is not an unlimited media drive. This version limits each browser upload to 20 MB; for larger videos or big archives, store them elsewhere and add the URL to the resource. GitHub's Contents API has a 100 MB hard limit for reading a file, and large files have API-specific constraints: <https://docs.github.com/en/rest/repos/contents>.

## Stack

- React 18
- Vite
- CSS (responsive dark interface)
- GitHub REST API — Contents endpoint
- GitHub Actions + GitHub Pages

## Notes

- Demo resources appear until a GitHub repository is connected. Demo resources are not written to your account.
- The app does not contain a website login or server-side secret store.
- Token is held in browser `sessionStorage`; it is cleared when you disconnect, or when the tab's session ends.
- If you rotate/revoke the token in GitHub, enter the replacement in Settings.
