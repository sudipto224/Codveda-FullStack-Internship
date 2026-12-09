# CODVEDA GITHUB SETUP REPORT (বাংলা)

**প্রকল্প:** Codveda Full-Stack Development Internship  
**প্রকল্পের মূল ডিরেক্টরি (Project Root):** `C:\Users\HI\OneDrive\Documents\Codveda-FullStack-Internship`  
**রিপোর্ট তারিখ:** ২০২৬-১২-০৯  
**প্রস্তুতকারী:** Kilo (সিনিয়ার ফুল-স্ট্যাক ডেভেলপার / সফটওয়ার কিউএ ইঞ্জিনীয়ার)  
**স্ট্যাটাস:** লোকাল গিট রিপোজিটরি সেটআপ সম্পূর্ণ। গITHUB পুশ করা হয়নি।

---

## ১. প্রকল্পের মূল ডিরেক্টরি যাচাই

মূল ডিরেক্টরি নিশ্চিত করা হয়েছে:

`C:\Users\HI\OneDrive\Documents\Codveda-FullStack-Internship`

এই ডিরেক্টরিতে তিনটি লেভেল ফোল্ডার রয়েছে:

| লেভেল | ডিরেক্টরি | বিষয়বস্তু |
|-------|-----------|------------|
| লেভেল-১ | `Level-1-Basic/` | Task-2-REST-API, Task-3-Frontend |
| লেভেল-২ | `Level-2-Intermediate/` | Task-1-React-Frontend, Task-3-Database-Integration |
| লেভেল-৩ | `Level-3-Advanced/Full-Stack-Real-Time-Platform/` | ব্যাকএন্ড, ফ্রন্টএন্ড, ডকুমেন্টেশন |

তিনों লেভেল অপরিবর্তিত রाखানো হয়েছে। কোনো ফাইল মুছে ফেলা হয়নি এবং কাজের লজিক পরিবর্তন করা হয়নি।

---

## ২. গিট রিপোজিটরি অবস্থা

| যাচাই | ফলাফল |
|-------|--------|
| রূপে গিট রিপোজিটরি বিদ্যমান ছিল | না |
| রুটে গিট ইনিশিয়ালাইজ করা হয়েছে | হ্যাঁ (`git init`) |
| গিট রেপো পথ | `C:\Users\Hi\OneDrive\Documents\Codveda-FullStack-Internship\.git` |
| শাখা | `master` (রুট কমিট) |
| গITHUB রিমোট | নそういえば (পুশ করা হয়নি) |
| গিট আইডেন্টিটি | কনফিগারড: `Sudipto Das <sudiptodas8900@gmail.com>` |

---

## ৩. `.gitignore` যাচাই

রুট লেভেলে একটি `.gitignore` ফাইল তৈরি করা হয়েছে যাতে নিচের বিষয়গুলো বাদ দেওয়া হয়:

- `node_modules/`
- `npm-debug.log*`, `yarn-debug.log*`, `yarn-error.log*`
- `.env`, `.env.local`
- `*.pem`, `*.key`, `*.crt`, `*.pfx`, `*.secret`
- `dist/`, `dist-ssr/`, `build/`
- `coverage/`, `.nyc_output/`
- `.idea/`, `.vscode/`
- `.DS_Store`, `Thumbs.db`, `.DS_Thumbs`
- `*.sql`, `*.bak`, `*.backup`

অতিরিক্ত লেভেল-ভিত্তিক `.gitignore` ফাইল들도 বিদ্যমান:

- `Level-1-Basic/Task-2-REST-API/.gitignore`
- `Level-2-Intermediate/Task-1-React-Frontend/.gitignore`
- `Level-2-Intermediate/Task-3-Database-Integration/.gitignore`
- `Level-3-Advanced/Full-Stack-Real-Time-Platform/backend/.gitignore`
- `Level-3-Advanced/Full-Stack-Real-Time-Platform/frontend/.gitignore`

---

## ৪. রহস্য/সিক্রেট বাদ দেওয়া যাচাই

নিম্নলিখিত অসমpta ফাইলগুলো গিট থেকে বাদ দেওয়া হয়েছে (স্টেজ করা হয়নি):

- `Level-1-Basic/Task-2-REST-API/.env`
- `Level-2-Intermediate/Task-1-React-Frontend/.env`
- `Level-2-Intermediate/Task-3-Database-Integration/.env`
- `Level-3-Advanced/Full-Stack-Real-Time-Platform/backend/.env`
- `Level-3-Advanced/Full-Stack-Real-Time-Platform/frontend/.env`

কোনো ডাটাবেস ব্যাকআপ ফাইল (`*.sql`, `*.bak`, `*.backup`) অ্যাপ লেভেলে পাওয়ায় নাই।
কোনো নোড মডিউল, বিল্ড ফোল্ডার (`dist/`, `build/`), বা ব্যক্তিগত ব্যবহারকারীর ডাটা স্টেজ করা হয়নি।

স্টেজ করা ফাইলের ওপর রহস্য স্ক্যান (grep-ভিত্তিক) চালানো হয়েছে। পাওয়ায় নাই কোনো হার্ডকোডেড সিক্রেট, এপি কী, পাসওয়ার্ড বা টোকেন। retrouvé প্যাটার্নগুলো হলো জанглিট কোড রেফারেন্স (`process.env.JWT_SECRET`, বক্রিপ্ট পাসওয়ার্ড ফিল্ড, জ voltou টোকেন হ্যান্ডলিং) যা নিরাপদ।

---

## ৫. স্টেজ করা ফাইলের তালিকা (কমিট c12c840)

মোট ১৩৮ ফাইল স্টেজ করা হয়েছে এবং কমিট করা হয়েছে:

**লেভেল-১:**
- `Level-1-Basic/Task-2-REST-API/` — `.env.example`, `.gitignore`, `README.md`, `config/db.js`, `controllers/productController.js`, `middleware/errorHandler.js`, `package.json`, `routes/productRoutes.js`, `server.js`
- `Level-1-Basic/Task-3-Frontend/` — `README.md`, `app.js`, `index.html`, `style.css`

**লেভেল-২:**
- `Level-2-Intermediate/Task-1-React-Frontend/` — `.env.example`, `.gitignore`, `index.html`, `package-lock.json`, `package.json`, `vite.config.js`, `src/` (React কম্পোনেন্ট, হুক, সার্ভিস)
- `Level-2-Intermediate/Task-3-Database-Integration/` — `.env.example`, `.gitignore`, `README.md`, `config/db.js`, কন্ট্রোলার, ডাটাবেস, মিডলওয়্যার, মডেল, রুট, `package.json`, `server.js`

**লেভেল-৩:**
- `Level-3-Advanced/Full-Stack-Real-Time-Platform/` — `README.md`, `FINAL_REPORT.md`
- `backend/` — `.env.example`, `.gitignore`, কন্ট্রোলার, ডাটাবেস, মিডলওয়্যার, মডেল, রুট, সকেট, টেস্ট, `package.json`, `package-lock.json`, `server.js`
- `frontend/` — `.env.example`, `.gitignore`, `index.html`, `package-lock.json`, `package.json`, `vite.config.js`, `playwright.config.js`, `src/` (React পৃষ্ঠা, কনটেক্সট, সার্ভিস), `tests/`
- `docs/` — ১৭টি ডকুমেন্টেশন ফাইল

কমিট: `c12c840 Codveda Full-Stack Internship: Level 1, 2, and 3 complete submission`

---

## ৬. রিস্ক মূল্যায়ন

| রিস্ক | স্ট্যাটাস | নোট |
|------|---------|------|
| `.env` ফাইল কমিট করা | নেই | সব `.env` `.gitignore`-তে বাদ দেওয়া |
| নোড মডিউল কমিট করা | নেই | `node_modules/` বাদ দেওয়া |
| বিল্ড আর্টিফাক্ট কমিট করা | নেই | `dist/`, `build/` বাদ দেওয়া |
| ডাটাবেস ব্যাকআপ কমিট করা | নেই | কোনো `.sql`/`.bak` পাওয়ায় নাই |
| হার্ডকোডেড সিক্রেট | নেই | রহস্য স্ক্যানে কোনো সিক্রেট পাওয়ায় নাই |
| গITHUB পুশ | করা হয়নি | ব্যবহারকারীর অনুমতির অপেক্ষায় |
| কাজের লজিক পরিবর্তন | হয়নি | কোনো সোর্স কোড বা ডাটাবেস পরিবর্তন করা হয়নি |

---

## ৭. গITHUB রিমোট সংযোগের জন্য পরবর্তী পদক্ষেপ

গITHUB রিমোট যোগ এবং পুশ করতে নিচের কমান্ডগুলো ব্যবহার করুন। **পুশ করতে হবে ব্যবহারকারীর স্পষ্ট অনুমতি Späterে।**

```bash
# ১. রিপোট Root ডিরেক্টরিতে যান
cd "C:\Users\HI\OneDrive\Documents\Codveda-FullStack-Internship"

# ২. গITHUB রিমোট যোগ করুন (আপনার গITHUB রিপো URL দিয়ে প্রতিস্থাপন করুন)
git remote add origin https://github.com/<আপনার-ইউজারনেম>/<রিপো-নাম>.git

# ৩. রিমোট যাচাই করুন
git remote -v

# ৪. ব্রাঞ্চ নাম পुष্টি করুন (প্রয়োজন হলে main-এ রিনেম করুন)
git branch -M main

# ৫. গITHUB-এ পুশ করুন (ব্যবহারকারীর স্পষ্ট অনুমতির পরেই)
git push -u origin main
```

**গুরুত্বপূর্ণ:**
- কোনো কিছু গITHUB-এ আপলোড করা হয়নি।
- পুশ করার আগে গITHUB-এ একটি ব্যক্তিগত রিপোজিটরি তৈরি করে তার URL প্রতিস্থাপন করুন।
- `.env` ফাইলের প্রকৃত মান গITHUB-এ পাঠাবেন না।

---

**অ্যাকশন প্ল্যান ফাইল:** `docs/CODVEDA_GITHUB_SETUP_REPORT_BN.md`
