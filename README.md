# Stagehand Simple

Simple automation testing with Stagehand + Playwright using natural language prompts.

## Project Structure

```
stagehand-simple/
├── .env                    # API keys (copy from .env.example)
├── .env.example            # Environment template
├── package.json            # Dependencies
├── playwright.config.ts    # Playwright config
├── tsconfig.json           # TypeScript config
├── src/
│   └── stagehand-wrapper.ts  # Simple Stagehand wrapper
└── tests/
    └── orangehrm-login.spec.ts  # Test file
```

## Yêu cầu

- **Node.js** (v18 trở lên)
- **npm** (đi kèm với Node.js)
- **Google API Key (Gemini)** (lấy từ https://aistudio.google.com)

## Cài đặt và Chạy Project

### Bước 1: Cài đặt Dependencies

```bash
npm install
```

Lệnh này sẽ cài đặt:
- Playwright Test framework
- Stagehand (AI-powered browser automation)
- TypeScript và các dependencies khác

### Bước 2: Cài đặt Playwright Browsers

```bash
npx playwright install chromium
```

Hoặc cài tất cả browsers:
```bash
npx playwright install
```

### Bước 3: Cấu hình Environment Variables

Tạo file `.env` từ template:

```bash
# Windows
copy .env.example .env

# Linux/Mac
cp .env.example .env
```

Sau đó mở file `.env` và thêm OpenAI API key của bạn:

```env
GOOGLE_API_KEY=your-google-gemini-api-key-here
```

### Bước 4: Chạy Tests

**Chạy tất cả tests (chế độ headless):**
```bash
npm test
```

**Chạy tests với browser hiển thị:**
```bash
npm run test:headed
```

**Chạy tests với Playwright UI (chế độ tương tác):**
```bash
npm run test:ui
```

**Chạy file test cụ thể:**
```bash
npx playwright test tests/orangehrm-login.spec.ts
```

**Chạy với debug mode:**
```bash
npx playwright test --debug
```

**Xem báo cáo test:**
```bash
npx playwright show-report
```

## Các lệnh npm có sẵn

| Lệnh | Mô tả |
|------|-------|
| `npm test` | Chạy tất cả tests ở chế độ headless |
| `npm run test:headed` | Chạy tests với browser hiển thị |
| `npm run test:ui` | Mở Playwright UI để test tương tác |

## API

### StagehandWrapper

```typescript
import { createStagehand } from "./src/stagehand-wrapper";

const stagehand = createStagehand({
  model: "openai/gpt-4o",  // LLM model
  headless: false,          // Hiển thị browser (true = ẩn)
  verbose: 1,               // Log level (0: tắt, 1: bình thường, 2: chi tiết)
});

// Khởi tạo browser
await stagehand.init();

// Điều hướng đến URL
await stagehand.goto("https://example.com");

// Thực thi lệnh bằng ngôn ngữ tự nhiên
const result = await stagehand.prompt(
  "Click the login button and enter username 'admin'"
);

// Lấy URL hiện tại
const url = stagehand.getUrl();

// Đóng browser
await stagehand.close();
```

## Viết Tests

### Cấu trúc test cơ bản

```typescript
import { test, expect } from "@playwright/test";
import { createStagehand } from "../src/stagehand-wrapper";

test.setTimeout(180000); // 3 phút cho AI operations

test("my test", async () => {
  const stagehand = createStagehand({
    headless: false,
    verbose: 1,
  });
  
  await stagehand.init();

  try {
    // Bước 1: Điều hướng đến trang
    await stagehand.goto("https://my-app.com/login");

    // Bước 2: Sử dụng ngôn ngữ tự nhiên để tương tác
    await stagehand.prompt(
      "Login with username 'test' and password 'test123'"
    );

    // Bước 3: Kiểm tra kết quả
    expect(stagehand.getUrl()).toContain("/dashboard");
  } finally {
    await stagehand.close();
  }
});
```

### Test với Setup/Teardown

```typescript
import { test, expect } from "@playwright/test";
import { createStagehand, StagehandWrapper } from "../src/stagehand-wrapper";

test.setTimeout(180000);

test.describe("Test Suite", () => {
  let stagehand: StagehandWrapper;

  test.beforeEach(async () => {
    stagehand = createStagehand();
    await stagehand.init();
  });

  test.afterEach(async () => {
    await stagehand?.close();
  });

  test("should perform login", async () => {
    await stagehand.goto("https://example.com");
    await stagehand.prompt("Login with credentials");
    expect(stagehand.getUrl()).toContain("dashboard");
  });
});
```

## Ví dụ: Test OrangeHRM Login

Xem file [tests/orangehrm-login.spec.ts](tests/orangehrm-login.spec.ts) để biết ví dụ đầy đủ:

```typescript
// Điều hướng đến trang login
await stagehand.goto("https://opensource-demo.orangehrmlive.com");

// Sử dụng ngôn ngữ tự nhiên để login
await stagehand.prompt(
  "Login with username 'Admin' and password 'admin123', then click the Login button"
);

// Kiểm tra login thành công
expect(stagehand.getUrl()).toContain("dashboard");
```

## Xử lý lỗi thường gặp

### Lỗi: "GOOGLE_API_KEY not found"
Đảm bảo bạn đã tạo file `.env` với Google Gemini API key:
```env
GOOGLE_API_KEY=your-google-gemini-api-key-here
```

### Lỗi: "Browser not found"
Cài đặt Playwright browsers:
```bash
npx playwright install chromium
```

### Tests bị timeout
Tăng timeout trong test:
```typescript
test.setTimeout(300000); // 5 phút
```

### Browser không hiển thị ở chế độ headed
Đảm bảo `headless: false`:
```typescript
const stagehand = createStagehand({
  headless: false,
  verbose: 1,
});
```

## Lưu ý

- **Chạy với headed mode** (`headless: false`) để xem AI đang làm gì
- **Sử dụng verbose logging** (`verbose: 2`) để debug
- **Giữ prompts rõ ràng và cụ thể** để AI hoạt động tốt hơn
- **Đặt timeout phù hợp** - AI operations có thể mất 30-60 giây
- **Test từng bước nhỏ** - chia luồng phức tạp thành nhiều prompts
