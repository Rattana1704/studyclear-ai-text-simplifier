# Simple StudyClear video script

This script takes about 5 to 6 minutes. Speak slowly and clearly. Everything you say in the video should be in English.

Live website: https://di9593qzqxd23.cloudfront.net

## Before you record

1. Open the live website in your browser.
2. Open the `ai-textforenklare` project in VS Code.
3. In VS Code, have these files ready:
   - `app/page.tsx`
   - `public/ai.worker.js`
   - `infra/app.ts`
   - `README.md`
4. Make the browser and VS Code text large enough to read.
5. Close private tabs and turn off notifications.
6. Do not show passwords, API keys, or AWS account information.
7. Start recording your screen and microphone.

## Step 1 - Introduce the project (0:00-0:30)

### What to show

Show the top of the live StudyClear website.

### What to say

"Hello. My project is called StudyClear. It is an AI tool for students. It helps students understand difficult text. A user can paste a text and choose Simplify or Summarize. The app then creates a simpler or shorter version."

## Step 2 - Explain the purpose (0:30-1:00)

### What to show

Slowly move down the website. Show the text box, the two choices, and the button.

### What to say

"The purpose of this project is to make studying easier. Some school texts use difficult words or have too much information. StudyClear can explain the text with easier words. It can also make a short summary with the main information."

## Step 3 - Explain your research (1:00-1:40)

### What to show

Show the cards that say Real generative AI, Private by design, and Hosted on AWS.

### What to say

"First, I researched different AI tools and different ways to host a website. At first, the app needed a paid AI API and an API key. I wanted a solution that did not need a paid AI service. I chose an open-source model called LaMini-FLAN-T5. It runs in the user's browser. The user's text is not sent to a paid AI company. I also chose AWS to put the website online."

## Step 4 - Show how you built it (1:40-2:40)

### What to show

Switch to VS Code.

1. Open `app/page.tsx` and point to the code.
2. Open `public/ai.worker.js` and point to the code.
3. Open `infra/app.ts` and point to the code.

Do not read the code line by line.

### What to say

"I built the user interface in this page file. It has the text box, the Simplify and Summarize choices, the button, the result area, and error messages.

This worker file runs the AI model. It sends instructions to the model and creates the result. It also keeps the page working while the model is loading.

This infrastructure file is for AWS. It creates private storage in Amazon S3 in the Stockholm region. It also uses CloudFront to give the website a public and secure HTTPS link."

## Step 5 - Explain problems and solutions (2:40-3:40)

### What to show

Keep VS Code open. Point to `public/ai.worker.js`, then point to `infra/app.ts`.

### What to say

"I had three main problems.

The first problem was the message that the AI service was not configured. The old version needed an API key. I fixed this by using a real open-source AI model in the browser. Now the app does not need an API key.

The second problem was that the AI model can take time to load the first time. I fixed this by showing the download progress. The browser also saves the model, so it is faster the next time.

The third problem happened during the AWS deployment. The Stockholm region was not ready for the deployment tool. I set up the AWS CDK resources in Stockholm and deployed the app again. After that, the deployment worked."

## Step 6 - Demonstrate Simplify (3:40-4:20)

### What to show

Return to the live website.

Paste this text into the text box:

`Photosynthesis is the process by which green plants convert light energy into chemical energy stored in glucose.`

Choose **Simplify** and click **Simplify the text**. Wait for the result and show it on the screen.

### What to say

"Now I will test the live website. I will paste a sentence about photosynthesis. I choose Simplify and click the button. The AI creates a new version with easier words. The main meaning is still the same, but the result is easier to understand."

## Step 7 - Demonstrate Summarize (4:20-5:00)

### What to show

Replace the first text with this text:

`The water cycle is the continuous movement of water on, above, and below the Earth's surface. Water evaporates, condenses into clouds, falls as precipitation, and returns to rivers and oceans. This cycle distributes fresh water and affects weather patterns.`

Choose **Summarize** and click **Summarize the text**. Wait for the result and show it.

### What to say

"Next, I will test Summarize. I paste a longer text about the water cycle. I choose Summarize and click the button. The AI gives me a shorter text with the most important information. A student can copy this result and use it in study notes."

## Step 8 - Show the error message and AWS hosting (5:00-5:25)

### What to show

Delete all text from the text box and click the button. Show the empty-text error. Then move to the card that says Hosted on AWS and Europe Stockholm.

### What to say

"The app also checks for mistakes. If the text box is empty, it shows a clear error message. The final website is hosted on AWS. The website files are stored in the Europe Stockholm region, and CloudFront gives the app a secure public link."

## Step 9 - Conclusion (5:25-6:00)

### What to show

Show the finished website and one generated result.

### What to say

"In conclusion, I created a working generative AI web application for students. It can simplify and summarize text. It works online, it is hosted on AWS, and it does not need a paid AI API.

I learned how to build a web interface, use an AI model, solve errors, test the final app, and deploy a project to AWS. In the future, I could add more languages and different reading levels. Thank you for watching."

## Final check before submitting

- The video is in English.
- The video is at least 4 minutes long.
- Your voice is clear.
- The screen is easy to read.
- You explain the purpose, research, implementation, problems, solutions, and conclusion.
- You show the code and the live result.
- You test both Simplify and Summarize.
- You do not show passwords, keys, or private information.
