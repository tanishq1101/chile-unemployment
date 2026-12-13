# Chile Emplea IA

[Open the public preview](https://chile-emplea-ia-preview.vercel.app)

The public page starts in Chilean Spanish for first-time visitors. The **ES / EN** switch saves the last choice when browser storage is available. Original listings and previous messages stay in their original language. **Cómo funciona** opens a three-step guide. Copy its public link to share the instructions without any search or profile data. The Get on Board filters distinguish internships, junior jobs and jobs requiring no experience. The pair in the guide photo is an AI-generated illustration for the campaign.

The profile is local to this browser and optional. For official registration follow the [BNE applicant registration link](https://www.bne.cl/registro/postulante). The app never requests your ClaveÚnica.

Use **AI skill match** on the landing page to describe skills without personal details. The model can suggest up to three categories from the Get on Board feed. The browser supplies actual counts, titles and employers. Keyword results appear first. AI picks are added when available. The **AI coach** can also prepare a seven-day search plan for the selected role. Drag across Santiago to reposition the plane, or use the play and pause button.

## Hosted preview

The hosted functions in api/ use a Vercel runtime OIDC token. No permanent API key is embedded. Only the free NVIDIA Nemotron model is requested via Vercel AI Gateway. Its availability can change. Only use anonymised examples. Explicit AI requests send the relevant input, selected job or skills, category names and recent conversation as applicable to the gateway and its model provider. The application does not save prompts on the server. [NVIDIA may retain prompts for model improvement](https://vercel.com/changelog/nemotron-3-5-lightning-now-available-on-ai-gateway-for-free). Guided responses are labelled when generation fails.

This public prototype limits requests per function instance. It has no account system or shared quota across instances. Review privacy, provider pricing and rate limits before wider use. Public server routes use vercel.json with dist as the static directory, api as functions and feeds.mjs for data. Keep the local-only launcher and .local directory off the server.

## Open the app locally

On this Mac, double-click **Start Chile Emplea.command**. It opens http://127.0.0.1:4317/ or reuses the existing session. Keep the Terminal window open while working. Control-C stops a server you launched there.

For an offline copy without generative AI, live jobs or automatic exchange rates, open **dist/index.html** directly. It includes the styles, fonts, imagery, matching, training checklist, worksheets, research and simulator. Keep the dist files together.

The local AI service requires Node.js and a compatible Mac with Apple Intelligence available. The launcher compiles the Swift helper on first use if developer tools are present. If unavailable, guided responses and worksheets are labelled separately. The source archive excludes the machine-specific binary. No API key is needed.

## Try the workflows

- **Find jobs** searches title, skill, category, requirements and employer. Filter by location, experience, job type and published pay. The feed includes Chilean and remote roles from [Get on Board](https://www.getonbrd.com). It focuses on technology and business. Confirm eligibility, pay, location and listing status on the original posting. Other job boards open separately. Open a job title to read requirements, prepare with your coach or compare a published monthly USD salary.
- **My applications** stores saved roles, links, stages, notes and follow-up dates in this browser, without a login. Add listings from other sites using an HTTPS link. Edit the stage, download a follow-up as an ICS calendar file or export the list. Import the ICS file in your calendar to add the date. There are no scheduled messages or background reminders. The tracker does not apply to any job. Remove individual records with the trash button.
- **Tools → Salary & budget** compares two offers in CLP using [Frankfurter](https://frankfurter.dev/) reference rates. Compare hourly, monthly or annual amounts, then add monthly expenses and optional savings. Currency availability and quote dates can vary. The model assumes 52 paid weeks and excludes fees and deductions. It does not exchange funds or connect to a bank. A manual CLP per USD rate works offline.
- Choose **Career matches**, try the Valparaíso profile, then select **Find my matches**. Open a role and build a pathway. Check off steps or download the plan. Choose **Remember** only on a private browser.
- **AI coach** supports Spanish and English via the ES / EN switch. Choose a practice role or bring one from your matches. Practise an interview, focus on a missing skill, or create a CV draft. Paste only the role and requirements from a listing for an application draft. Verify every factual claim before using generated text. No application is submitted.
- **SME Copilot** turns selected business functions into a four-week plan. Pick a task, supply anonymised context, generate a draft, edit it and download it.
- **Research → Labour market** compares official INE unemployment estimates for 16 regions in the latest period and the same period a year earlier. Use the column controls, dropdown or table. **Research** contains the impact simulator, pilot plan, architecture, safeguards and source notes.

## Boundaries and data

Live vacancies come from the [Get on Board public feed](https://www.getonbrd.com/jobs/feed.xml), independently of the career catalogue. Job and exchange-rate requests go to two fixed public endpoints from the server. The app filters vacancies locally. Neither search terms nor pay, savings, notes or profile fields are sent to these providers. The server caches each response for 30 minutes and can return a labelled cached result under 23 hours old when a refresh fails. The tracker is a personal record and can retain a link after a job expires. Check the source before applying.

The original prototype in commit [3a690ed](https://github.com/tanishq1101/chile-unemployment/commit/3a690ed) is the source for the illustrative simulator assumptions, pilot and tool design. The labour market dashboard uses the official INE National Employment Survey (ENE). The app links to public services. It has no privileged access to BNE, SENCE, OMIL, AFC or ChileValora. No enrolments, verified vacancies, transactions, certifications or government decisions occur here.

The 13-role catalogue, sector tags and module estimates are illustrative reconstructions. All three sample profiles reproduce the top role and duration. Lower-ranked roles can differ. The weighted sum uses skill coverage (55%), a regional sector tag (20%), education fit (15%) and work constraints (10%). The score is for self-exploration only. A missing sector tag does not establish weak demand. The simulator applies displacement and deadweight sequentially and divides the remaining unemployed count by the fixed labour force. Productivity is reported separately.

The browser keeps unsaved profile data in memory. Saving is optional and uses unencrypted local storage on this origin. Clear profile removes the saved profile and progress. It does not remove tracker entries. These are saved independently in unencrypted browser storage. Avoid shared browsers for private records. Chat and business drafts are temporary. Language preference is stored separately. Downloads remain on disk. Do not paste confidential information. The loopback server sends text to a local Apple Foundation Models session and stores no chat history. It supports one generation at a time. The local launcher is for a single user. The hosted preview uses the separate server functions described above.

The Santiago visual is AI-generated. The map uses Natural Earth country geometry processed from world-atlas 50m with approximate regional points. The bundled Archivo typeface licence and third-party JavaScript notices are included.

## Development

Use Node 24 or newer. Install dependencies from the lockfile to generate the local build. For development, run the following in this directory.

```sh
npm ci
npm test
npm run build
npm start
```

To enable the optional Mac helper manually, run the commands below before starting the server.

```sh
mkdir -p .local
swiftc Coach.swift -o .local/coach
.local/coach --check
```

The app is built with React, TypeScript and esbuild. The static build is in dist. Source modules separate vacancy search, application tracking, pay comparison, career matching, coaching, business planning, labour-market data and research. The live connectors are in feeds.mjs. The server uses Node built-ins and binds to IPv4 loopback. Change PORT when running a second instance.


## Data files

| Data | Where it lives | Source |
| --- | --- | --- |
| Regional estimates and labour market series | `src/ine-release.json` | Latest verified release from Chile’s INE National Employment Survey. The dashboard shows the reporting period, publication date and links to the national bulletin and statistical note. |
| Chile outline | `src/chile.json` | Natural Earth geometry via world-atlas, simplified for the map. |
| Example profiles and occupations | `src/model.ts` | Illustrative role catalogue and training estimates. |
| Vacancies and currency rates | `feeds.mjs` | Public Get on Board and Frankfurter feeds fetched at runtime. |

## Vercel

The project uses the repository root. Vercel runs `npm run build`, serves `dist/` and deploys the functions in `api/`. The hosted coach uses the Vercel runtime OIDC token. Enable OIDC in the Vercel project settings. Do not commit tokens or local environment files.

Pushes to `claude/cool-ritchie-zpiuuu`, the existing production branch, update the [public preview](https://chile-emplea-ia-preview.vercel.app/) through Vercel. Other branches can be used for preview deployments before merging.

### Automatic INE updates

The **Refresh official INE data** GitHub Actions workflow checks the INE employment portal daily at 14:17 UTC. It discovers the national press release and reads the official statistical note. The updater checks dates, editions, the national table and all 16 regional tables. It commits the complete verified release to the default branch so Vercel can deploy it. A download or validation failure leaves the last verified release on the public site.

The statistical note publishes population estimates in thousands. The dashboard rounds the count shown to the nearest thousand and calculates annual changes for new releases from the published estimates. The chart keeps previously verified periods and shows gaps for periods it has not verified.

Run `python3 scripts/update_ine.py --check-only` with curl and Poppler's `pdftotext` to check the public source without editing the data. To retry the scheduled process, run **Refresh official INE data** in the repository’s Actions tab. Its logs show source or validation failures.
