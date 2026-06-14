# NayePankh Foundation - AI-Powered Social Innovation Hub

A premium, highly responsive single-page web portal designed for the **NayePankh Foundation** (a registered NGO under the Uttar Pradesh government, India, with 12A & 80G tax exemptions). 

This portal features interactive, persona-adapted workspaces for Donors, Volunteers, and Support Seekers, powered by the **Google Gemini API** (with a robust local rule-based simulation fallback).

## 🚀 Live Demo
Once deployed to GitHub Pages, the site is live at:
**[https://my1220301.github.io/nayepankh-ai/](https://my1220301.github.io/nayepankh-ai/)**

---

## ✨ Features Built

1. **Persona Welcome Overlay**: Adapts the accent themes and visual style dynamically based on user role:
   * 💖 **Donors**: Sponsoring education, nutrition, or women skill centers.
   * 🤝 **Volunteers**: Seeking internships or content design roles.
   * 🌱 **Support Seekers**: Accessing local tuition centers or aid distribution.
2. **PankhAI Chatbot**: Conversational AI assistant with context-aware suggestion chips.
3. **AI Impact Calculator**: Input custom donation amounts to view quantitative translations (e.g. number of meals/kits) and auto-drafted letters from beneficiaries.
4. **AI Volunteer Action Scheduler**: Generates a 3-week task plan tailored to commitment hours (2-4h, 5-10h, 15-20h) and selected skill sets.
5. **Campaign Narrative Matcher**: Co-creates stories based on custom concepts and keywords.
6. **Live API Key Management**: Configuration panel (gear icon) to save a Google Gemini API key to local storage, switching from simulation mode to live generation.
7. **Social Impact Honor Certificate**: Generates official print-ready appreciation certificates with customizable name inputs.

---

## 💻 Local Setup & Execution

Since client-side browser requests to Google Gemini can hit CORS restrictions in local files, we provide a multi-threaded Python proxy server (`proxy.py`) to run and host the app locally on port 8000:

1. Clone the repository and navigate to the directory:
   ```bash
   git clone https://github.com/my1220301/nayepankh-ai.git
   cd nayepankh-ai
   ```
2. Start the multi-threaded proxy server:
   ```bash
   python proxy.py
   ```
3. Open your browser and navigate to:
   **[http://127.0.0.1:8000/](http://127.0.0.1:8000/)**

---

## 📦 How to Upload and Publish on GitHub Pages

1. **Create an empty repository** on GitHub named `nayepankh-ai`.
2. Link your local repository to GitHub and push:
   ```bash
   git remote add origin https://github.com/my1220301/nayepankh-ai.git
   git add README.md
   git commit -m "Add README.md documentation"
   git push -u origin main
   ```
3. **Enable GitHub Pages**:
   * Go to your repository on GitHub.
   * Click on **Settings** -> **Pages** (in the left sidebar).
   * Under **Build and deployment**, set **Source** to `Deploy from a branch`.
   * Under **Branch**, select `main` (and folder `/ (root)`), then click **Save**.
   * Wait 1–2 minutes, and your site will be live at the demo link above!
