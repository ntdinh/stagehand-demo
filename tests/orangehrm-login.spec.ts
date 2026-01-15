import { test, expect } from "@playwright/test";
import { createStagehand, StagehandWrapper } from "../src/stagehand-wrapper";

// Timeout cho AI agent tests (3 phút)
test.setTimeout(180000);

test.describe("OrangeHRM Login Test", () => {
  let stagehand: StagehandWrapper;

  test.beforeEach(async () => {
    // Khởi tạo Stagehand với cấu hình
    stagehand = createStagehand({
      model: "openai/gpt-4o",
      headless: false, // Hiển thị browser để xem quá trình
      verbose: 1, // Log level
    });
    await stagehand.init();
  });

  test.afterEach(async () => {
    // Đóng browser sau mỗi test
    await stagehand?.close();
  });

  test("should login successfully with valid credentials", async () => {
    // BƯỚC 1: Điều hướng đến trang login
    await stagehand.goto("https://opensource-demo.orangehrmlive.com");

    // BƯỚC 2: Sử dụng prompt (ngôn ngữ tự nhiên) để thực hiện login
    // Stagehand sẽ tự động tìm và điền form login
    const result = await stagehand.prompt(
      "Đăng nhập với tên người dùng 'Admin' và mật khẩu 'admin123', sau đó nhấn nút Login. Đợi hệ thống chuyển đến trang dashboard."
    );

    console.log("Kết quả prompt:", result);

    // BƯỚC 3: Kiểm tra kết quả - xác minh đã đăng nhập thành công
    const currentUrl = stagehand.getUrl();
    console.log("URL hiện tại:", currentUrl);

    // Kiểm tra URL có chứa dashboard (dấu hiệu đăng nhập thành công)
    expect(currentUrl).toContain("/dashboard");
  });
});
