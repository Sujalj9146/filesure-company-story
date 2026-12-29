Got the text file, Sujal.
This is FileSure’s take-home assignment. AI steering alone carries 35/100 marks, so we should build it together and document real decisions and corrections. The deadline is January 1, 11:59 PM IST. Do you have the sample company filings JSON as well?
Yes, let's start buildingHelp me plan the project firstFind where the sample data is
Let's build it properly, bro. First we need to inspect the original filings JSON so we can identify real data issues instead of guessing.
I’d use React + TypeScript, with a separate data-validation layer and a responsive dashboard. No backend is necessary unless the dataset requires one. That gives us a simple architecture you can comfortably explain in the interview.

Our build order:
1. Inspect the JSON and identify actual anomalies.
2. Normalize records and calculate financial trends.
3. Build the year-by-year story, charts and data-quality report.
4. Test edge cases and mobile layout.
5. Deploy and prepare the repository.
Please upload the file from Download the filings (JSON) on your FileSure project page. Then we can start with step 1.
filings.json
Perfect, let me inspect this dataset first.
The dataset has 19 records (18 unique filing IDs). I found several intentional traps already:
- S1081 is duplicated, with two date formats.
- FY 2020–21 is missing.
- FY 2021–22 has original and revised accounts. Use S1171 for the financial chart, retain both in the history.
- Revenue/profit use rupees, lakhs and crores. Normalize to INR first.
- The loan repayment (June 2019) predates the registration (January 2020).
- FY 2023–24 reports just ₹8.91 lakh revenue between ₹6.38 crore and ₹11.246 crore. Flag this as a possible unit error, but don't silently change it.
- Filing dates aren't in chronological order.
I recommend an audit-friendly approach: keep the original JSON untouched, visibly flag uncertainties, and never invent missing financial figures.
ok do it and complete the things needed
now we need to finish all the things
On it. The core data-processing tests already pass, including the duplicate, revised accounts, missing year, unit conversion and loan-date conflict. I’m moving on to the dashboard and deployment package.
where can i see what u are doing
Open Activity → Build FileSure take-home project, the same activity you just replied to. The React dashboard is built, and all six data-processing tests pass. I’m checking the production build and getting the code and live page ready. You’ll be able to review the actual files and page once I share them.
The first complete version is now live and public: FileSure Company Story (https://tarangini-company-story.basicdace32768.chatgpt.site)

It includes the financial dashboard, chronological filing history, eight documented data findings, search/filter, JSON upload/download, and a responsive layout. The source package is attached. All six model tests and the production build passed.

Next: get the source onto your public GitHub repository, then the genuine chat exports and your own walkthrough video.
Company Story — Tarangini Packaging
Site
FileSure-Company-Story.zip
BrowserGitHub sign-in required
The public page is verified: it opens without signing in, and the JSON file returns all 19 records.

One GitHub step needs you: open Create a repository (https://github.com/new), name it filesure-company-story, select Public, and tick Add a README file. Send me the repository link after creating it. I can then push the source through your connected GitHub account.

We'll still need your real AI chat export and your own screen-and-camera video, as FileSure explicitly requires those.
GitHub - Sujalj9146/filesure-company-story
github.com
Great, I’ll add the project to that repository and verify what’s publicly visible.
Done, bro. I pushed all 14 project files to GitHub and verified the repository is public.

✅ Live page (https://tarangini-company-story.basicdace32768.chatgpt.site)
✅ GitHub repository (https://github.com/Sujalj9146/filesure-company-story)
⬜ Genuine AI chat export (.md)
⬜ Your 5-minute screen-and-camera walkthrough
⬜ Final submission

Before recording, open the page yourself and test the charts, filters and JSON upload. Tell me anything you want changed. FileSure puts 35 marks on AI steering, so your actual feedback and understanding matter.
For the chat requirement, export the original FileSure project conversation as Markdown using the browser extension requested in the brief. Upload the resulting .md here and I can add it to ai-chats/ after checking it contains your prompts in full and no unrelated private information.