# Video Viewer: setup

The viewer is a web page that plays your recordings straight from Google Drive. It needs no computer
running. Each person signs in with their own Google account; their watch history is a small file in their
own Google Drive ("Video Viewer watch history.json"), so every device they sign in on knows it.

Two things to set up once: (1) a free Google "sign-in key" so the page may open Drive, and (2) the page's
web address.

## 1. The page's web address (GitHub Pages)

The page is put on GitHub in its own repository, **video-viewer**, and GitHub shows it at
`https://<your GitHub name>.github.io/video-viewer/`. That repository holds only the page's code: no videos,
no history, no passwords. GitHub serves pages for free only from a **public** repository, so anyone could read
that code, but there's nothing private in it.

## 2. The Google sign-in key (about 10 minutes, free)

1. Go to **console.cloud.google.com** and sign in with your Google account (the one whose Drive has the
   recordings). Accept the terms if asked. No billing is needed.
2. At the top, click the project picker → **New project** → name it **Video Viewer** → **Create**. Make sure
   it's the selected project.
3. Menu (☰) → **APIs & Services → Library** → search **Google Drive API** → **Enable**.
4. Menu → **APIs & Services → OAuth consent screen** (also called **Google Auth Platform**) → **Get started**:
   - App name: **Video Viewer**; User support email: yours → Next.
   - Audience: **External** → Next. Contact email: yours → Next → agree → **Create**.
5. **Audience** (left) → **Test users → Add users**: add **your Gmail address** (and later the second
   person's) → Save. Only test users can sign in, up to 100.
6. **Clients** (left) → **Create client**:
   - Application type: **Web application**; Name: **Video Viewer**.
   - **Authorized JavaScript origins → Add URI**: `https://<your GitHub name>.github.io`
     (just that: no `/video-viewer`, no slash at the end).
   - **Create**. Copy the **Client ID** (it ends in `.apps.googleusercontent.com`).
7. Send me the Client ID (it isn't a secret: Google only accepts it from the address in step 6), or paste it
   into `config.js` in place of `PASTE-YOUR-CLIENT-ID-HERE.apps.googleusercontent.com`.

## 3. The test, on your phone

1. Open the page address in your phone's browser (Chrome on Android, Safari on iPhone).
2. **Sign in with Google**. Google will show **"Google hasn't verified this app"**: that's expected for a
   private app in testing. Tap **Continue**, then allow it to **see your Google Drive files** and to
   **see and change only the files this app makes** (its history file).
3. The **Test checks** box fills in. Tap one of your real recordings (search for its name). Then:
   - let it play for a few seconds, **drag the bar ahead**, let it play again, then pause;
   - go back to **All videos**: the video should say **Stopped at …**;
   - open the page on another device (your computer, or the laptop), sign in, tap the same video: it should
     offer **Continue from …**.
4. Send me a screenshot of the Test checks box, especially any ✗ line.

What this test shows: whether your phone plays the recordings straight from Drive, whether jumping ahead is
quick enough, and whether the history follows you between devices. The real viewer (your collections, titles,
verified videos only, the second person's access) comes after.

## 4. Sharing the recordings (each person uses their own Google account)

The recordings stay in the Google Drive of the account that records them. Each viewer signs in with their own
Google account, so each has their own watch history (in their own Drive), on any device.

1. On the computer, in Google Drive (drive.google.com, signed in as the recording account), find
   **My Drive → Video Manager → Recordings**.
2. Right-click **Recordings → Share → Share**. Add the viewer's Gmail address, set them to **Viewer**, untick
   **Notify people** if you like, **Send**. Leave **General access** on **Restricted**, never "Anyone with the link".
3. In Google Cloud (**Google Auth Platform → Audience → Test users**) add that Gmail address too.
4. The viewer opens the page, **Sign in with Google**, chooses their own account. The page finds the shared
   folder named "Recordings" by itself.

To stop someone's access: remove them from the Recordings folder's sharing.

## Adding someone

1. Share the **Recordings** folder with their Gmail (step 4 above) and add them as a **test user** (step 2.5).
2. Send them **START-HERE.md** (how to sign in, add it to the home screen, and watch).

## When something doesn't work

A problem shows in plain words at the top of the page. For the step-by-step checks, open the address with
`?test` at the end: **https://tmglobalinc2-art.github.io/video-viewer/?test**

## Sign out / remove access

**Sign out** on the page. To take the page's access away completely: **myaccount.google.com → Security →
Your connections to third-party apps → Video Viewer → Delete all connections**.
