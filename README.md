# Sleep diary – web

Next.js site for the sleep diary by KBB Medic AS, built like the endometriosis and COPD sites. Healthcare
providers open a patient's diary with the one-time code the patient makes in the app.

```bash
cp .env.example .env.local
npm install
npm run dev        # http://localhost:3000 – code 000000 opens a made-up diary
npm test
```

## The JSON format

`src/lib/sleepFormat.js` is the only file that knows the field names in the JSON from
`server.sleeplogbook.com`. **They are assumptions until checked.** Make a code with a test user and run:

```bash
npm run inspect -- 123456
```

It prints field names, types and number ranges. Then correct `FIELDS` in `sleepFormat.js`.

## Where things are

- `src/app/page.js` – landing page
- `src/lib/patientAccess.js` – looks the code up on `API_URL`
- `src/app/dashboard/page.js` – calendar, averages, sleep pattern and log
- `src/components/dashboard/data.js` – sleep calculations and the calendar's colour limits
- `/no/screening?code=…` and `/no/blinded?code=…` – full and blinded view from a link
- `src/locales/*.json` – 35 languages
