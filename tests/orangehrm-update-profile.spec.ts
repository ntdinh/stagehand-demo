import { test, expect } from "@playwright/test";
import { createStagehand, StagehandWrapper } from "../src/stagehand-wrapper";

// Extended timeout for complex AI agent tests (5 minutes)
test.setTimeout(300000);

test.describe("OrangeHRM Update Personal Details", () => {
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

  test("should login and update personal details with new first name", async () => {
    // STEP 1: Navigate to OrangeHRM login page
    await stagehand.goto("https://opensource-demo.orangehrmlive.com");

    // STEP 2: Login with valid credentials
    await stagehand.prompt(
      "Login with username 'Admin' and password 'admin123', then click the Login button. Wait for the dashboard page to load completely."
    );

    // Verify login success
    const dashboardUrl = stagehand.getUrl();
    console.log("After login URL:", dashboardUrl);
    expect(dashboardUrl).toContain("/dashboard");

    // STEP 3: Navigate to My Info page
    await stagehand.prompt(
      "Click on 'My Info' menu item in the left sidebar navigation. Wait for the Personal Details page to load completely."
    );

    // Verify navigation to My Info page
    const myInfoUrl = stagehand.getUrl();
    console.log("My Info URL:", myInfoUrl);
    expect(myInfoUrl).toContain("/pim/viewPersonalDetails");

    // STEP 4: Update the First Name field
    await stagehand.prompt(
      "In the Personal Details section, find the First Name input field. Clear the existing value and enter 'dinhnt' as the new first name."
    );

    // STEP 5: Save the changes
    const saveResult = await stagehand.prompt(
      "Click the 'Save' button in the Personal Details section to save the updated first name. Wait for the save operation to complete and verify the success message appears."
    );

    console.log("Save result:", saveResult);

    // STEP 6: Verify the update was successful
    const verifyResult = await stagehand.prompt(
      "Verify that the First Name field now contains 'dinhnt'. Return 'success' if the name is correctly updated."
    );

    console.log("Verification result:", verifyResult);
  });
});
