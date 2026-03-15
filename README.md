# QCreate

A QuillBot-style **Instagram ad image creator** that uses guided prompts and **Cloudflare Workers AI** (Phoenix 1.0) to generate Photo Ads, Carousel Ads, and Story Ads.

## What it does

- **Dropdown flow**: Create → Social Media Post → Instagram → **Ads** (Photo Ad | Carousel Ad | Story Ad).
- **Prefilled context**: Each ad type adds the right format description and **exact dimensions** (1080×1080 for feed/carousel, 1080×1920 for stories).
- **Guided questions**: Up to 5 short questions (company, product, audience, message, style) so you don’t have to write prompts from scratch.
- **One or more images**: Photo Ad and Story Ad = 1 image; Carousel Ad = 3 images.

## Setup

1. **Open the project**
   ```bash
   cd qcreate
   npm install
   cd client && npm install
   ```

2. **Cloudflare Workers AI credentials**
   - Copy `.env.example` to `.env` in the **qcreate** folder (same level as `client/`).
   - Add your **Account ID** and **API Token** (see below).

3. **Run the app**
   ```bash
   npm run dev
   ```
   Then open **http://localhost:5173** in your browser.

---

## How to get Cloudflare Workers AI credentials

You need **two values**: **Account ID** and **API Token**. Both are free.

### 1. Create a Cloudflare account (if needed)

- Sign up at [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up) (free).

### 2. Get your Account ID and API Token

1. Go to the **Workers AI** page in the dashboard:  
   [**https://dash.cloudflare.com/?to=/:account/ai/workers-ai**](https://dash.cloudflare.com/?to=/:account/ai/workers-ai)  
   (or: Dashboard → **Workers & Pages** → **AI** in the left sidebar).

2. **Copy your Account ID**  
   It’s shown on that page (e.g. a 32-character hex string). Save it.

3. **Create a Workers AI API Token**
   - Click **“Create a Workers AI API Token”** (or similar).
   - Review the permissions (the template should include **Workers AI - Read** and **Workers AI - Edit**).
   - Click **Create API Token**.
   - **Copy the token immediately** and store it somewhere safe (it’s only shown once).

4. Put both in your **qcreate/.env** file:
   ```env
   CLOUDFLARE_ACCOUNT_ID=your_32_char_account_id
   CLOUDFLARE_API_TOKEN=your_api_token_here
   ```

### 3. Pricing

Workers AI has a [free tier](https://developers.cloudflare.com/workers-ai/platform/pricing/). Image generation (e.g. Phoenix 1.0) is billed per use after free limits; check the dashboard for current limits and pricing.

---

## Publish to GitHub (live link for others to try)

This section walks you through getting a public link like **`https://yourusername.github.io/qcreate/`** so anyone can try the app. You will:

1. Deploy the image API as a Cloudflare Worker (so it has a public URL).
2. Create a GitHub repo and push your code.
3. Add two secrets so the site can find your API.
4. Turn on GitHub Pages and run the deploy.

**Before you start:** You need a [GitHub account](https://github.com/signup), a [Cloudflare account](https://dash.cloudflare.com/sign-up), and the project working locally (including a `.env` with `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`).

---

### Step 1: Deploy the API Worker (Cloudflare)

The `worker/` folder is the image-generation API. Deploy it once so GitHub Pages can call it.

1. **Install Wrangler** (Cloudflare’s CLI) on your machine:
   ```bash
   npm install -g wrangler
   ```
   If you get a permission error, use `npx wrangler` in the next steps instead of `wrangler`.

2. **Open a terminal** and go into the **qcreate** project folder (the one that contains `client/` and `worker/`):
   ```bash
   cd /path/to/qcreate
   ```

3. **Go into the worker folder:**
   ```bash
   cd worker
   ```

4. **Log in to Cloudflare** (a browser window will open):
   ```bash
   wrangler login
   ```
   Sign in or sign up in the browser when prompted.

5. **Store your Account ID as a secret.** Run:
   ```bash
   wrangler secret put CLOUDFLARE_ACCOUNT_ID
   ```
   When it says “Enter a secret value”, paste your **Cloudflare Account ID** (the same value as in your `.env` file), then press Enter. You won’t see it as you paste.

6. **Store your API Token as a secret.** Run:
   ```bash
   wrangler secret put CLOUDFLARE_API_TOKEN
   ```
   When prompted, paste your **Cloudflare API Token** (same as in `.env`), then press Enter.

7. **Deploy the Worker:**
   ```bash
   wrangler deploy
   ```
   Wait until it finishes. You should see a line like:
   ```text
   Published qcreate-api (1.23 sec)
   https://qcreate-api.<your-subdomain>.workers.dev
   ```

8. **Copy that URL** (e.g. `https://qcreate-api.abc123.workers.dev`). Do **not** add a trailing slash. You’ll use it in Step 3. You can leave the terminal open or close it.

---

### Step 2: Push the project to GitHub

Do this from the **qcreate** project folder (the one that contains `client/`, `worker/`, and `package.json`).

1. **Open a terminal** in the qcreate folder:
   ```bash
   cd /path/to/qcreate
   ```

2. **Check if Git is already set up:**
   ```bash
   git status
   ```
   - If you see “not a git repository”, go to step 3.
   - If you see a list of files or “nothing to commit”, Git is set up; go to step 4.

3. **If this is not a git repo yet, create one and make a first commit:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: QCreate app and Worker"
   ```
   (Your `.env` is in `.gitignore`, so it will not be committed.)

4. **Create the repository on GitHub:**
   - Go to [github.com/new](https://github.com/new).
   - **Repository name:** type **`qcreate`** (or another name; if you use another name, you’ll use it in the URL and in `VITE_BASE_PATH` later).
   - Leave “Public” selected.
   - Do **not** check “Add a README” or “Add .gitignore” (you already have them).
   - Click **Create repository**.

5. **Connect your local project to GitHub and push.** On the new repo page, GitHub shows “push an existing repository from the command line”. Use those commands, or the ones below (replace `YOUR_USERNAME` with your GitHub username):
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/qcreate.git
   git branch -M main
   git push -u origin main
   ```
   - If Git asks for a password, use a **Personal Access Token** (GitHub no longer accepts account passwords). Create one at: GitHub → **Settings** → **Developer settings** → **Personal access tokens** → **Tokens (classic)** → **Generate new token**. Give it “repo” scope and use the token as the password.
   - After this, your code is on GitHub.

---

### Step 3: Add GitHub repository secrets

The build needs your Worker URL and the site’s base path. You store these as **secrets** (they are not visible in the code).

1. On GitHub, open **your qcreate repository** (e.g. `https://github.com/YOUR_USERNAME/qcreate`).

2. Click **Settings** (top menu of the repo).

3. In the left sidebar, under **Security**, click **Secrets and variables** → **Actions**.

4. Click **New repository secret**. Add the first secret:
   - **Name:** `VITE_API_URL`
   - **Value:** the Worker URL from Step 1 (e.g. `https://qcreate-api.abc123.workers.dev`). No space, no trailing slash.
   - Click **Add secret**.

5. Click **New repository secret** again. Add the second secret:
   - **Name:** `VITE_BASE_PATH`
   - **Value:**  
     - If your repo is named **qcreate**, use: **`/qcreate/`**  
     - If your repo has another name (e.g. `my-qcreate`), use: **`/my-qcreate/`** (same as repo name, with slashes).
   - Click **Add secret**.

You should now see **VITE_API_URL** and **VITE_BASE_PATH** under Repository secrets.

---

### Step 4: Enable GitHub Pages

1. In the same repo, stay in **Settings**.

2. In the left sidebar, click **Pages** (under **Code and automation**).

3. Under **Build and deployment**:
   - **Source:** choose **GitHub Actions** (not “Deploy from a branch”).
   - You don’t need to pick a branch or folder; the workflow will run when you push.

4. You don’t need to click Save; the choice is saved automatically. The first deployment will start after the next push (or when you run the workflow in Step 5).

---

### Step 5: Run the deploy and get your link

1. **Trigger the workflow** in one of these ways:
   - **Option A – Push a commit:** From your qcreate folder run:
     ```bash
     git add .
     git commit -m "Deploy to GitHub Pages"
     git push origin main
     ```
   - **Option B – Run manually:** On GitHub, open your repo → click **Actions** → select **“Deploy to GitHub Pages”** in the left sidebar → click **Run workflow** (right side) → **Run workflow** on the dropdown. Use the default branch (usually `main`).

2. **Wait for the workflow to finish:**
   - Go to the **Actions** tab and click the latest run (e.g. “Deploy to GitHub Pages”).
   - Wait until the **deploy** job is green (about 1–2 minutes). If the **build** job fails, check that **VITE_API_URL** and **VITE_BASE_PATH** are set correctly in **Settings → Secrets and variables → Actions**.

3. **Open your site:**
   - In the repo, go to **Settings → Pages**.
   - At the top you’ll see: **“Your site is live at …”** with a URL like:
     **`https://YOUR_USERNAME.github.io/qcreate/`**
   - Open that URL in your browser. You should see QCreate; generating an image will use your Cloudflare Worker.

4. **Share the link** with others so they can try the app. All image generation runs through your Cloudflare account (your quota and billing).

---

### If the site is blank or assets don’t load

- Confirm **VITE_BASE_PATH** matches your repo name: **`/qcreate/`** for a repo named `qcreate`, **`/your-repo-name/`** for another name.
- Confirm **VITE_API_URL** has no trailing slash and is the same URL you got from `wrangler deploy`.
- Re-run the workflow (**Actions** → **Deploy to GitHub Pages** → **Run workflow**) after changing secrets.

---

## Tech

- **Local dev**: Vite dev server serves the React UI and the `/api/generate` route (Node) from the `client/` folder.
- **Production**: Static frontend on GitHub Pages; API runs as a Cloudflare Worker (`worker/`). Frontend calls `VITE_API_URL` for image generation.
- **Image generation**: Cloudflare Workers AI, model **Lucid Origin** (`@cf/leonardo/lucid-origin`).
- **Frontend**: React (Vite), QuillBot-inspired layout.

## Ad types and dimensions

| Type         | Use case                          | Dimensions   | Images |
|-------------|------------------------------------|-------------|--------|
| Photo Ad    | Single feed image                  | 1080 × 1080 | 1      |
| Carousel Ad | Multiple swipeable feed images     | 1080 × 1080 | 3      |
| Story Ad    | Full-screen vertical story image   | 1080 × 1920 | 1      |
