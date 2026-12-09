# কোডভেদা লেভেল-৩ টেস্ট ডাটাবেস কনফিগারেশন পরিকল্পনা (বাংলা)

**প্রকল্পের মূল ডিরেক্টরি:** `C:\Users\HI\OneDrive\Documents\Codveda-FullStack-Internship\Level-3-Advanced\Full-Stack-Real-Time-Platform`  
**অডিটর:** কিলো (সিনিয়র ফুল-স্ট্যাক ডেভেলপার / কিউএ অটোমেশন ইঞ্জিনিয়ার)  
**অনুসন্ধানের তারিখ:** ২০২৬-১২-০৯  
**অনুসন্ধানের ধরন:** শুধুমাত্র রিড-অনলি তদন্ত — কোনো ডাটাবেস সৃষ্টি নেই, কোনো টেস্ট চালানো নেই, কোনো সোর্স কোড বা এনভায়রনমেন্ট ফাইল পরিবর্তন নেই  

---

## ১. ব্যাকএন্ড ডাটাবেস কনফিগারেশন পর্যালোচনা (Backend Database Configuration Review)

### ডাটাবেস কনফিগারেশন লোডিং ফ্লো

তিনটি ফাইল `dotenv` ব্যবহার করে `.env` ফাইল থেকে এনভায়রনমেন্ট ভেরিয়েবল লোড করে:

| ফাইল | পথ | ডটএনভি লোড লাইন | ডাটাবেস নাম রিড করে |
|---|---|---|---|
| `backend/config/index.js` | লাইন ২ | `require("dotenv").config({ path: path.resolve(__dirname, "../.env") });` | লাইন ১৩: `process.env.DB_NAME \|\| "codveda_level3"` |
| `backend/models/index.js` | লাইন ৬ | `require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });` | লাইন ৯: `process.env.DB_NAME \|\| "codveda_level3"` |
| `backend/database/init.js` | লাইন ২ | `require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });` | লাইন ২০: `process.env.DB_NAME \|\| "codveda_level3"` |

### সিক্যুয়েলাইজ ইনিশিয়ালাইজেশন (Sequelize Initialization)

`backend/models/index.js` লাইন ৮-২৮:

```js
const sequelize = new Sequelize(
  process.env.DB_NAME || "codveda_level3",
  process.env.DB_USER || "root",
  process.env.DB_PASSWORD || "",
  {
    host: process.env.DB_HOST || "127.0.0.1",
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    dialect: "mysql",
    ...
  }
);
```

`connectDb()` ফাংশন (লাইন ৫৯-৬৭) শুধুমাত্র `sequelize.authenticate()` কল করে — এটি ডাটাবেস সার্ভারের সাথে সংযোগ যাচাই করে, ডাটাবেস সৃষ্টি করে না।

### বর্তমান রিয়াল ডাটাবেস

- ডাটাবেস নাম: `codveda_level3` (`backend/.env:14`)
- হোস্ট: `127.0.0.1` (`backend/.env:10`)
- পোর্ট: `3306` (`backend/.env:11`)
- ব্যবহারকারী: `root` (`backend/.env:12`)

---

## ২. ডটএনভি ওভർഡাইশ আচরণ (Dotenv Override Behavior)

`dotenv.config()` ডিফল্টভাবে **প্র არს Environmental ভেরিয়েবলকে ওভাররাইড করে না**। শুধুমাত্র সেই ভেরিয়েবলগুলো সেট করে যা প্র aroseস এনভায়রনমেন্টে ইতিমধ্যে সెట్ নেই।

অতএব:

```bash
DB_NAME=codveda_level3_test npx jest
```

এই কমান্ডে `process.env.DB_NAME` ইতিমধ্যে `codveda_level3_test` হিসেবে সেট থাকবে, এবং ডটএনভি লোড হওয়ার পরেও এই মান অপরিবর্তিত থাকবে। তিনটি কনফিগারেশন ফাইলেই `process.env.DB_NAME` পড়া হয়, তাই সকলেই টেস্ট ডাটাবেসের দিকে নির্দেশ করবে।

**নিষ্কৃতি:** ডটএনভি ফাইলটি পরিবর্তন না করেই, প্র aroseস-লেভেল এনভায়রনমেন্ট ভেরিয়েবলের মাধ্যমে `DB_NAME` ওভাররাইড করা প্রযুক্তিগতভাবে সম্ভব।

---

## ৩. জেস্ট টেস্ট রানের সম্ভাব্যতা (Jest Test Execution Feasibility)

### টেস্ট স্ক্রিপ্টগুলো কীভাবে ডাটাবেস ব্যবহার করে

#### `backend/tests/auth.test.js`

| লাইন | কোড | প্রভাব |
|---|---|---|
| 7 | `const { connectDb, sequelize } = require("../models");` | মডেলস মডিউল ইমপোর্ট করে, যা সিক্যুয়েলাইজ ইনস্ট্যান্স তৈরি করে |
| 37 | `await connectDb();` | সিক্যুয়েলাইজ `.authenticate()` কল করে — ডাটাবেস সার্ভারে সংযুক্ত |
| 38 | `await sequelize.sync({ alter: false, force: false });` | সিক্যুয়েলাইজ মডেল সিঙ্ক করে নির্দিষ্ট ডাটাবেসে (নন-ডিস্ট্রাক্টিভ) |
| 40-53 | `User.create(...)` অথবা `existing.save()` | **ডাটাবেসে রেকrafen তৈরি/পরিবর্তন** |
| 58 | `await User.destroy({ where: { email: TEST_USER_EMAIL } });` | **ডাটাবেস থেকে রেকrafen ডিলিট** |

#### `backend/tests/socket.test.js`

| লাইন | কোড | প্রভাব |
|---|---|---|
| 6 | `const { connectDb, sequelize } = require("../models");` | মডেলস মডিউল ইমপোর্ট করে |
| 18 | `await connectDb();` | সিক্যুয়েলাইজ `.authenticate()` কল করে |
| 19 | `await sequelize.sync({ alter: false, force: false });` | সিক্যুয়েলাইজ মডেল সিঙ্ক করে নির্দিষ্ট ডাটাবেসে |
| 21-23 | `http.createServer(app)` এবং `initSocket(server)` | সার্ভার ও সকেট.আইও ইনিশিয়ালাইজ করে |
| 31-32 | `server.close(); await sequelize.close();` | সংযোগ বন্ধ করে |

### izolেটেড ডাটাবেসে টেস্ট চালানোর জন্য শর্ত

১. `codveda_level3_test` ডাটাবেসটি আগে থেকেই থাকতে হবে — টেস্ট স্ক্রিপ্টগুলি ডাটাবেস সৃষ্টি করে না, শুধুমাত্র সংযুক্ত হয় এবং সিঙ্ক করে।
২. টেস্ট চালানোর সময় `DB_NAME=codveda_level3_test` এনভায়রনমেন্ট ভেরিয়েবল সেট করতে হবে।
৩. কোনো সোর্স কোড বা `.env` ফাইল পরিবর্তনের প্রয়োজন নেই।

---

## ৪. অস্থায়ী এনভায়রনমেন্ট ভেরিয়েবল পদ্ধতি (Temporary Environment Variable Approach)

### এক্সিকিউশন কমান্ড (চালানো হবে না, শুধুমাত্র ডকুমেন্টেশন)

```bash
# ব্যাকএন্ড ডিরেক্টরি থেকে
DB_NAME=codveda_level3_test npx jest --detectOpenHandles --forceExit
```

অথবা]:

```bash
# অথবা
set DB_NAME=codveda_level3_test && npx jest --detectOpenHandles --forceExit
```

এই পদ্ধতিতে:
- `DB_NAME` শুধুমাত্র টেস্ট প্র aroseসে সেট করা হবে, বাকি সিস্টেমে প্রভাব পড়বে না
- `.env` ফাইলের `DB_NAME=codveda_level3` অপরিবর্তিত থাকবে
- টেস্টের পর এনভায়রনমেন্ট ভেরিয়েবল স্বয়ংক্রিয়ভাবে ব protrusion করবে (শুধুমাত্র সেই প্র aroseসের জন্য)

---

## ৫. ডাটাবেস সৃষ্টি কমান্ড (নिष্পাদন নেই)

যদি `codveda_level3_test` ডাটাবেস সৃষ্টির প্রয়োজন হয় (ডাটাবেস এডমিনিস্ট্রেটর দ্বারা):

```sql
CREATE DATABASE IF NOT EXISTS `codveda_level3_test`;
```

**গুরুত্বপূর্ণ:** এই কমান্ডটি **এক্সিকিউট করা হবে না**। বর্তমান টাস্ক শুধুমাত্র তদন্তের জন্য। ডাটাবেস সৃষ্টির আগে স্পষ্ট অনুমতি প্রয়োজন।

---

## ৬. রিয়াল ডাটাবেসে অপরিচিত সংযোগ রোধ করার উপায় (Guarantee Against Accidental Connection to codveda_level3)

### কেন রিয়াল ডাটাবেসে সংযোগ হবে না

১. **ডটএনভি ওভাররাইড নেই:** `dotenv.config()` প্র aroseস এনভায়রনমেন্ট ভেরিয়েবল ওভাররাইড করে না। `DB_NAME=codveda_level3_test` প্র aroseস-লেভেলে সেট করলে, `.env`-এর `DB_NAME=codveda_level3` উপেক্ষা করা হবে।

২. **একক রফারেন্স পয়েন্ট:** সকল কনফিগারেশন ফাইল (`config/index.js`, `models/index.js`, `database/init.js`) একই `process.env.DB_NAME` পড়ে। এক জায়গা에서 ওভাররাইড করলে সকলেই টেস্ট ডাটাবেসের দিকে যাবে।

৩. **প্র aroseস-স্কোপড:** এনভায়রনমেন্ট ভেরিয়েবলটি শুধুমাত্র টেস্ট কমান্ডের প্র aroseসে সেট হবে, অন্যান্য প্র aroseসের ওপর প্রভাব পড়বে না।

### অতিরিক্ত নিরাপত্তা জরিপ

টেস্ট চালানোর আগে নিম্নলিখিত যাচাই করা উচিত:

```bash
# টেস্ট চালানোর আগে নিশ্চিত করা যে DB_NAME সঠিকভাবে সেট করা আছে
echo $DB_NAME
# আশা করা ফলাফল: codveda_level3_test (কিংবা অনির্ধারিত, যদি সেট না করা থাকে)
```

যদি `DB_NAME` সেট না থাকে, তাহলে ডিফল্ট `codveda_level3` ব্যবহার হবে — তাই টেস্ট চালানোর সময় অবশ্যই `DB_NAME=codveda_level3_test` সেট করতে হবে।

---

## ৭. ডাটাবেস সিঙ্ক ও 마이গ্রেশন নিরাপত্তা (Database Sync and Migration Safety)

টেস্ট স্ক্রিপ্টে `sequelize.sync({ alter: false, force: false })` ব্যবহার করা হয়েছে:

- `alter: false` — টেবিল স್ಕিমা পরিবর্তন করে না
- `force: false` — টেবিল ড্রপ বা রি-create করে না

এটি নন-ডিস্ট্রাক্টিভ। তবে এটি শুধুমাত্র টেস্ট ডাটাবেসে (`codveda_level3_test`) কার্যকর হবে যদি `DB_NAME` ওভাররাইড করা হয়।

রিয়াল ডাটাবেস `codveda_level3`-এ কোনো zerstörer_CMD ব্যবহার করা হবে না।

---

## ৮. অবশিষ্ট বাধা (Remaining Blockers)

| বাধা | বিবরণ | সমাধান |
|---|---|---|
| `codveda_level3_test` ডাটাবেস বিদ্যমান নেই | টেস্ট স্ক্রিপ্ট ডাটাবেস সৃষ্টি করে না, শুধুমাত্র সংযুক্ত হয় | ডাটাবেস এডমিনিস্ট্রেটর দ্বারা ডাটাবেস সৃষ্টি করতে হবে |
| টেস্ট চালানোর অনুমতি | বর্তমানে টেস্ট এক্সিকিউশন নিষিদ্ধ | স্পষ্ট অনুমতির পরে টেস্ট চালানো যেতে পারে |
| রিয়াল ডাটাবেসে আকস্মিক সংযোগ | `DB_NAME` ওভাররাইড ছাড়া টেস্ট রিয়াল ডাটাবেসে চলে যাবে | টেস্ট চালানোর সময় অবশ্যই `DB_NAME=codveda_level3_test` সেট করতে হবে |

---

## ৯. ফাইনাল সিদ্ধান্ত (Final Conclusion)

### A. izolেটেড টেস্টিং ত persons স technischenভাবে সম্ভব কিনা?

**হ্যাঁ, সম্ভব।** ডটএনভি প্র aroseস এনভায়রনমেন্ট ভেরিয়েবল ওভাররাইড করে না, এবং সকল কনফিগারেশন ফাইল `process.env.DB_NAME` পড়ে। তাই `.env` বা সোর্স কোড পরিবর্তন না করেই `DB_NAME=codveda_level3_test` প্র aroseস-লেভেলে সেট করে টেস্ট আইসোলেটেড ডাটাবেসে চালানো যেতে পারে।

### B. অস্থায়ী এনভায়রনমেন্ট ভেরিয়েবল পদ্ধতি

```bash
DB_NAME=codveda_level3_test npx jest --detectOpenHandles --forceExit
```

এই কমান্ডটি ব্যাকএন্ড ডিরেক্টরি থেকে চালানো উচিত।

### C. ডাটাবেস সৃষ্টি কমান্ড (এক্সিকিউশন নেই)

```sql
CREATE DATABASE IF NOT EXISTS `codveda_level3_test`;
```

এই কমান্ডটি **এক্সিকিউট করা হবে না**। বর্তমান টাস্ক শুধুমাত্র তদন্তের জন্য।

### D. রিয়াল ডাটাবেসে অপরিচিত সংযোগ রোধ

ডটএনভি ওভাররাইড নেই, একক রফারেন্স পয়েন্ট, এবং প্র aroseস-স্কোপড এনভায়রনমেন্ট ভেরিয়েবলের মাধ্যমে গ্যারান্টি করা যেতে পারে যে টেস্টগুলি `codveda_level3`-এ সংযুক্ত হবে না — শুধুমাত্র `DB_NAME=codveda_level3_test` সেট করলেই।

### E. অবশিষ্ট বাধা

১. `codveda_level3_test` ডাটাবেস সৃষ্টি করতে হবে (বর্তমান টাস্কের পরিধি ব extérieur)
২. টেস্ট এক্সিকিউশনের স্পষ্ট অনুমতি প্রয়োজন
৩. টেস্ট চালানোর সময় `DB_NAME` ওভাররাইড অবশ্যই সেট করতে হবে

---

**অনুসন্ধান শেষ। কোনো ডাটাবেস সৃষ্টি করা হয়নি, কোনো টেস্ট চালানো হয়নি, কোনো সোর্স কোড বা এনভায়রনমেন্ট ফাইল পরিবর্তন করা হয়নি। টেস্ট ডাটাবেস সৃষ্টি ও টেস্ট এক্সিকিউশনের আগে স্পষ্ট অনুমতির অপেক্ষায়।**

**রিপোর্ট ফাইল:** `docs/CODVEDA_TEST_DATABASE_CONFIGURATION_PLAN_BN.md`
