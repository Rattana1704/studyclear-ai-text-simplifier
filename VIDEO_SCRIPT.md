# StudyClear video script

Target length: 5-6 minutes

Language: English

Live application: https://di9593qzqxd23.cloudfront.net

## Before recording

- Record the screen and your voice with OBS Studio, Loom, or PowerPoint.
- Use a quiet room and speak slowly and clearly.
- Set the browser and VS Code zoom high enough for the text to be readable.
- Close private tabs, notifications, terminals containing credentials, and unrelated applications.
- Open the live application and this project in VS Code before starting.
- Do not show the AWS account number or any credentials.

## 0:00-0:30 - Introduction and purpose

### Show

Open the live StudyClear homepage in the browser. Keep the title and main text visible.

### Say

Hello. This is StudyClear, my generative AI web application for students. The purpose of the project is to help students understand difficult study texts. A user can paste a text, choose either Simplify or Summarize, and receive a newly generated version. The interface is in English, the application is publicly available online, and it is hosted on AWS in the Europe Stockholm region.

## 0:30-1:15 - Research phase

### Show

Slowly scroll through the top section and point out the cards for generative AI, privacy, and AWS hosting.

### Say

During the research phase, I compared different ways to add generative AI. A paid cloud AI API would require an API key and could create usage costs. I wanted the project to work without a paid AI service, so I selected the open-source LaMini-FLAN-T5 model and the Transformers.js library. The model runs inside the user's browser. This means the study text is not sent to an external AI provider, and no API key is needed. I also researched AWS hosting and chose a private Amazon S3 bucket in eu-north-1, with Amazon CloudFront providing a secure public HTTPS address.

## 1:15-2:15 - Beginning and implementation

### Show

Switch to VS Code. Briefly show these files in the Explorer:

1. `app/page.tsx`
2. `public/ai.worker.js`
3. `scripts/copy-ai-runtime.mjs`
4. `infra/app.ts`

Open each file briefly without scrolling through every line.

### Say

I started by building the user interface in the main page component. It contains the text area, the two modes, the action button, loading progress, the result area, and clear error messages. Next, I moved the AI work into a Web Worker. This prevents the page from freezing while the model downloads or generates text. The worker creates different prompts for simplifying and summarizing, splits long input into manageable sections, and sends progress updates back to the interface. A preparation script copies the Transformers.js runtime into the public folder during development and production builds. Finally, the AWS infrastructure is defined as code with AWS CDK. It creates private S3 storage, a CloudFront distribution, HTTPS security headers, and uploads the finished website.

## 2:15-3:15 - Problems and solutions

### Show

Keep VS Code visible. Point to `public/ai.worker.js`, then `infra/app.ts`. You can also briefly show the loading-progress interface in the browser.

### Say

I encountered several important problems. First, the original version expected a configured paid AI service, so it displayed an error saying that the AI service was not configured. I solved this by replacing that dependency with a real open-source generative model that runs locally in the browser. Second, loading a language model can take time and make an application appear unresponsive. I solved this with a Web Worker, a visible download percentage, browser caching, and clear status messages. The model is downloaded once and then reused from the browser cache. Third, the first AWS deployment failed because the Stockholm region had not been bootstrapped for AWS CDK. I initialized the standard CDK deployment resources in eu-north-1 and deployed again. The final CloudFormation stack completed successfully.

## 3:15-4:30 - Demonstration and testing

### Show

Return to the live website.

1. Paste this text:

   `Photosynthesis is the process by which green plants convert light energy into chemical energy stored in glucose.`

2. Select Simplify and click **Simplify the text**.
3. Show the generated result.
4. Replace it with this text:

   `The water cycle is the continuous movement of water on, above, and below the Earth's surface. Water evaporates, condenses into clouds, falls as precipitation, and returns to rivers and oceans. This cycle distributes fresh water and affects weather patterns.`

5. Select Summarize and click **Summarize the text**.
6. Show the summary.
7. Clear the text and click the button once to show the empty-input error.

### Say

Now I will demonstrate the final application in its real AWS environment. First, I enter a scientific sentence and use Simplify. The model creates an easier explanation while keeping the main meaning. Next, I enter a longer paragraph and use Summarize. The result focuses on the central information and is shorter than the original. The result can also be copied for use in study notes. I tested both modes in the deployed version, not only on my local computer. I also added input validation. If the text field is empty, the user receives a clear error instead of sending an invalid request.

## 4:30-5:15 - Final solution and AWS

### Show

Point to the **Hosted on AWS - Europe Stockholm - eu-north-1** card. Then briefly show `README.md` in VS Code and its architecture or deployment section.

### Say

The completed solution is a responsive English web application hosted on AWS. The website files are stored in a private S3 bucket in Stockholm. CloudFront makes the application publicly accessible over HTTPS and adds security headers. The generative AI model runs in the browser, so the app does not require a paid AI API, an environment file, or a server-side API key. The source code also contains repeatable AWS deployment commands and project documentation.

## 5:15-5:45 - Conclusion

### Show

Return to the finished result in the browser.

### Say

In conclusion, I achieved the goal of creating an accessible AI study tool that can simplify and summarize text. I learned how to integrate a generative language model, keep heavy processing away from the main interface, validate user input, test a production deployment, and publish infrastructure on AWS. If I continued the project, I would add more languages, adjustable reading levels, and automated browser tests. Thank you for watching.

## Final checklist

- The recording is in English.
- The recording is at least four minutes long.
- The purpose is explained.
- Research, implementation, and completion phases are explained.
- Problems and their solutions are included.
- Code, design, or results are shown as concrete examples.
- Both Simplify and Summarize are demonstrated on the live AWS website.
- Audio is clear and the screen is readable.
- No AWS credentials or private information are visible.
