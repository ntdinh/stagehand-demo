import { test, expect } from "@playwright/test";
import { createStagehand, StagehandWrapper } from "../src/stagehand-wrapper";

// Extended timeout for complex AI agent tests (5 minutes)
test.setTimeout(300000);

test.describe("OrangeHRM Update Profile - Single Prompt", () => {
  let stagehand: StagehandWrapper;

  test.beforeEach(async () => {
    stagehand = createStagehand({
      model: "openai/gpt-4o",
      headless: false,
      verbose: 1,
    });
    await stagehand.init();
  });

  test.afterEach(async () => {
    await stagehand?.close();
  });

  test("should login and update personal details with single prompt", async () => {
    // Navigate to OrangeHRM login page
    await stagehand.goto("https://opensource-demo.orangehrmlive.com");

    // Wait for login form to be fully loaded
    await stagehand.waitForSelector("input[name='username']", 15000);
    console.log("Login page loaded successfully");

    // Execute entire flow with a single comprehensive prompt
    const result = await stagehand.prompt(
      `Complete the following steps in order:
      1. Enter 'Admin' in the Username field
      2. Enter 'admin123' in the Password field
      3. Click the Login button and wait for the dashboard to load
      4. Click on 'My Info' in the left sidebar menu
      5. In the Personal Details section, clear the First Name field and type 'dinhnt'
      6. Click the Save button in the Personal Details section
      7. Wait for the save operation to complete`,
            20 // Increase maxSteps for complex flow
    );

    console.log("Flow execution result:", result);

    // Verify the flow completed successfully
    expect(result.success).toBe(true);

    // Additional verification - check we're on the correct page
    const currentUrl = stagehand.getUrl();
    console.log("Final URL:", currentUrl);
    expect(currentUrl).toContain("/pim/viewPersonalDetails");
  });
});
