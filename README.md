# Madhusuthanan Gunasekaran, portfolio

A fast, colourful 3D portfolio with a built-in editor. No framework, no plugins, nothing to install except Node.

- `/` is the site.
- `/admin` is the editor. Add, edit, hide, reorder, copy or delete anything, then press **Publish**.

**Contents:** [What is on the site](#what-is-on-the-site) · [Run it](#1-run-it-on-your-computer) · [Put it on GitHub](#2-put-it-on-github) · [Deploy](#3-deploy-on-vercel) · [Edit it](#4-edit-it-later) · [GitHub profile page](#5-your-github-profile-page) · [Problems](#if-something-goes-wrong) · [Files](#files)

## What is on the site

| Section | What moves | Where to edit it |
|---|---|---|
| Home | Your name in 3D balls. Move the mouse to push them, click to burst them. | Profile |
| Journey | Experience that opens and closes, then education | Experience, Education |
| Stack | Keywords with their logos, a globe you can spin, and a terminal that types a demo for each project | Skills |
| Projects | A 3D carousel: drag, swipe or use the arrow keys | Projects |
| Wins | Awards and certificates, which can open from Google Drive | Awards & certificates |
| Quotes | A black hole that bends light, movie quotes, and the Miller's planet clock | Quotes |
| More | Your own sections, with sub-headings shown as containers or rows | Custom sections |
| Contact | A spinning ring ship. Tap it to match the docking spin. | Profile |

The round button in the top bar switches between six colour themes: Gargantua, Nebula, Miller, Aurora, Mars and Mono. The 3D name, globe, black hole, ship and stars all follow it.

Behind it all is a star field that turns into a warp when you scroll. Animations run only while you can see them. Devices set to "reduce motion" get a still version, and browsers without WebGL get plain text in place of the 3D name.

## 1. Run it on your computer

You need [Node](https://nodejs.org) 20 or newer. In PowerShell, inside this folder:

```powershell
node dev.mjs
```

Open http://localhost:3000 for the site and http://localhost:3000/admin for the editor. No password is needed here, and **Publish** saves straight to `content/content.json`. Press **Ctrl + C** to stop.

## 2. Put it on GitHub

Create an empty **private** repository named `portfolio` at https://github.com/new. Don't add a README, .gitignore or license. Then run these one by one, with the email of your GitHub account:

```powershell
git init -b main
git config user.name "maddy0001"
git config user.email "YOUR_GITHUB_EMAIL"
git add .
git commit -m "My portfolio"
git remote add origin https://github.com/maddy0001/portfolio.git
git push -u origin main
```

Keep it private: hidden entries, such as your school marks, are in `content/content.json`, and anyone can read a public repository.

## 3. Deploy on Vercel

**Make a token so the editor can save**

1. Open https://github.com/settings/personal-access-tokens/new.
2. Repository access: **Only select repositories**, then `portfolio`.
3. Permissions: add **Contents** and set it to **Read and write**. Nothing else is needed.
4. Pick an expiry date, generate the token and copy it. GitHub shows it only once.

**Deploy**

1. Open https://vercel.com/new, sign in with GitHub and import `portfolio`. Leave the build settings as they are.
2. Under **Environment Variables**, add:

   | Name | Value |
   |---|---|
   | `ADMIN_PASSWORD` | a password you choose, 10 characters or more |
   | `GITHUB_TOKEN` | the token |

3. Press **Deploy**. The editor is at your new link with `/admin` at the end.

Never put the password or token in a file in this folder.

## 4. Edit it later

Open `/admin` on a computer or phone, sign in, make changes and watch the live preview.

| To do this | Press |
|---|---|
| Add an entry | **Add project**, **Add certificate** and so on. New entries go to the top. |
| Change an entry | Its name, to open it |
| Take it off the site but keep it | The eye |
| Change the order | The arrows |
| Delete it | The bin. **Undo** shows for a few seconds. |
| Hide or reorder whole sections | **Page & menu** |
| Add, rename, move or remove a keyword | **Skills**. Type it and press Enter, click it to rename, use the left and right arrow keys to move it, or the cross to remove it. Known tools get their logo by themselves. |
| Change what the terminal types | **Skills**, then **Terminal demos** |
| Pick the main theme, or remove the theme button | **Colours** |
| Make a section with sub-headings | **Custom sections**, **Add section**, then **Add sub-heading**. Choose **Containers** or **Rows**. |
| Turn off the spacecraft or the Miller's planet clock | The tick box in **Profile** or **Quotes** |

**Publish** saves one commit to GitHub, and Vercel rebuilds the site in about a minute. Unpublished text is kept in your browser.

Writing tips: `**words**` makes text bright, and `*words*` in a heading draws it as an outline.

**What keeps edits safe**

- Content and animation are in separate files. The editor can only change `content/content.json` and add files to `public/uploads/`.
- Before saving, the server checks the content and does a trial draw of the page. Anything that would break it is refused.
- Every publish is in the repository's history. To go back, open your project on Vercel, then **Deployments**, choose an older one and promote it. To make that permanent, also restore `content/content.json` from its history on GitHub.
- An empty list removes its block from the page. Each animation starts on its own, so one failing can't stop the others.

**Editing files on your computer?** Run `git pull` first, because publishing from `/admin` changes the copy on GitHub. Afterwards run `git add .`, `git commit -m "Update"` and `git push`.

### Open certificates and the résumé from Google Drive

1. In Drive, right-click the file, choose **Share**, set it to **Anyone with the link** as **Viewer**, then **Copy link**.
2. For a certificate, open **Awards & certificates**, click the certificate and paste it in **Link to the certificate**.
3. For the résumé, open **Profile** and paste it in **Résumé link (Google Drive)**.
4. Press **Publish**.

When your résumé changes, right-click the file in Drive and choose **Manage versions**, then upload the new PDF there. The link stays the same, so the site needs no change. Deleting the file and uploading another makes a new link. Anyone can open these files, and see any phone number in them.

### Change the code

1. In this folder, run `git pull`.
2. Change the files, then check them with `node dev.mjs`.
3. Run `git add .`, `git commit -m "What changed"` and `git push`. Vercel deploys it in about a minute.

To add a colour theme, copy a line in `src/themes.js` and change its colours.

## 5. Your GitHub profile page

GitHub shows the README of a **public** repository named exactly like your username at the top of https://github.com/maddy0001. This command writes that README from the same content as the site:

```powershell
node profile.mjs https://YOUR-SITE.vercel.app
```

It saves the page, a timeline and a tools chart to the `maddy0001` folder next to this one. That repository also has a GitHub Action that redraws your contributions, languages and repository counts every day. Hidden entries are left out. After you add something in `/admin`, run `git pull`, then `node profile.mjs`, then commit and push the `maddy0001` folder.

## If something goes wrong

| Message | What to do |
|---|---|
| "One step left" | A setting is missing in Vercel. Add it, then redeploy. |
| It asks for `GITHUB_REPO` | In Vercel's environment variable settings, turn on access to System Environment Variables, or add `GITHUB_REPO` = `maddy0001/portfolio`. Redeploy. |
| "GitHub refused the token" | The token expired. Make a new one, update `GITHUB_TOKEN` in Vercel, then redeploy. |
| Vercel says the commit author has no access | Run `git config user.email "YOUR_GITHUB_EMAIL"`, then `git commit --amend --reset-author --no-edit`, then `git push --force-with-lease`. |
| `git push` is rejected | Run `git pull --rebase`, then `git push`. |
| `remote origin already exists` | Run `git remote set-url origin https://github.com/maddy0001/portfolio.git`. |
| "This content was changed somewhere else" | You published from another tab or device. Reload the editor. |
| Port 3000 is busy | Run `$env:PORT=3001; node dev.mjs`, then open http://localhost:3001. |
| Forgot the password | Change `ADMIN_PASSWORD` in Vercel, then redeploy. This also signs out every device. |

## Files

| Path | What it is |
|---|---|
| `content/content.json` | All the text on the site |
| `public/uploads/` | Résumé and pictures |
| `public/og-image.png` | The picture shown when the link is shared. Replace it if your name or title changes. |
| `src/render.js`, `src/site.css`, `src/main.js` | The page, its look and its animation |
| `src/themes.js` | Every colour, for the site, the editor's theme list and the GitHub page |
| `src/logos.js` | Tool logos from [Simple Icons](https://simpleicons.org) (CC0) and the names they answer to |
| `src/admin.*` | The editor |
| `api/`, `lib/` | Sign-in, checks and saving |
| `build.mjs`, `dev.mjs`, `profile.mjs` | Build the site, run it locally, write the GitHub profile page |
| `upgrade.mjs` | Adds new sections to older content without touching what you wrote |

## Credits

The design and parts of the code come from [Shri Harsan M's portfolio](https://github.com/ShriHarsan64K/ShriHarsan64K.github.io), under the MIT license. Keep `LICENSE` in the repository. Quotes belong to the films they are credited to.
