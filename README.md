# 🪪 ID Card Studio — Mobile-First School ID Card Builder

A clean, fast, mobile-first web application for designing, managing, and exporting print-ready **CR80 School ID Cards** directly from a smartphone or desktop browser — no backend or installation required.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla%20ES6-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Mobile First](https://img.shields.io/badge/UI-Mobile--First-4338CA?style=flat)
![Offline Ready](https://img.shields.io/badge/Storage-LocalStorage-15803D?style=flat)

---

## ✨ Key Features

### 🎨 Live CR80 Card Designer
- **Horizontal (`856 × 540`) & Vertical (`540 × 856`) Layouts** — instant orientation switch right below the live preview.
- **Front & Back Side SVG Templates** — complete print-ready back side featuring school rules, timings, return notice, emergency contact, and office address.
- **Real Scannable Vector QR Code** — dynamically encodes student & school details onto both Front and Back cards as crisp SVG paths.
- **Auto-Scaling Detail Rows** — automatically adjusts row spacing and font size when multiple student fields are filled so text never clips or overlaps.
- **High-Resolution PNG Export** — one-tap **Front PNG**, **Back PNG**, or **Both** export at **2× resolution** (`1712 × 1080` / `1080 × 1712`).

### 📱 Clean 3-Tab Mobile App UI
1. **Create** — collapsible live preview, tap-to-upload auto-compressed student photo, and a clean sectioned form (*Basic Details*, *Parents & Contact*, and collapsible *Extra Details*).
2. **Students** — saved student directory with instant search (name, roll no., admission no., mobile), class filter, bottom-sheet profile modal, and one-tap Edit/Delete.
3. **School** — customize school name, session, board tagline, address, logo, principal signature, class list, and **ON/OFF toggles** for every card/form field.

### 💳 Built-in Monetization & Licensing (`billing.js`)
- **Watermark Protection** — free previews and sample exports include a demo watermark until unlocked.
- **Dynamic UPI QR Payments** — supports credit packs (*Mini*, *Standard*, *Bulk*) and a *1-Year Unlimited Season Pass*, complete with **Save QR Image**, **Copy UPI ID**, and **WhatsApp Proof** sharing.
- **Device-Locked Unlock Codes** — each browser receives a unique Device ID; single-use unlock codes verify against that Device ID before crediting cards or activating the Season Pass.

---

## 📂 Project Structure

```text
├── index.html      # 3-tab mobile UI & Front/Back CR80 SVG card templates
├── style.css       # Clean Indigo-White mobile-first styling & bottom-sheet modals
├── script.js       # Live card engine, vector QR renderer, student CRUD & PNG export
├── billing.js      # Watermark lock, dynamic UPI QR modal & device-bound licensing
└── README.md       # Project documentation
```

---

## 🚀 Quick Start & Deployment

No build tools or server setup needed:

1. **Clone or download** this repository.
2. Open `index.html` in any modern browser (Chrome, Edge, Safari, Firefox).
3. To host live for free, push the files to GitHub and enable **GitHub Pages** (`Settings → Pages → Deploy from branch`).

### Configuration
Update your UPI ID, WhatsApp number, and license secret inside `billing.js`:

```javascript
const BILLING_CONFIG = {
  UPI_ID: "your-upi@bank",
  UPI_NAME: "ID Card Studio",
  WHATSAPP_NUMBER: "91XXXXXXXXXX",
  LICENSE_SECRET: "YOUR_PRIVATE_SECRET_KEY"
};
```

---

## 🛠️ Tech Stack

- **Frontend:** HTML5, CSS3 (Flexbox & Grid), Vanilla JavaScript (ES6+)
- **Card & Export Engine:** Inline SVG + HTML5 Canvas API (`toDataURL`)
- **QR Generation:** [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator)
- **Persistence:** Browser `localStorage` with automatic client-side image compression

---

## 👨‍💻 Author

**Shubham Singh**

- 📸 Instagram: [@i_am_shubham_singh_0001](https://www.instagram.com/i_am_shubham_singh_0001?jplx=MWduMDRnY2RlZm1ldQ==)
- 💻 GitHub: [@shubhamsinghmzp1122-hub](https://github.com/shubhamsinghmzp1122-hub)

---

⭐ *If you find this project useful, consider giving the repository a star!*
