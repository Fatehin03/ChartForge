# ChartForge - Ultimate Chart Generator



A professional, client-side chart generation tool built with pure HTML, CSS, and Vanilla JavaScript. Designed for developers and content creators to generate high-quality charts instantly without backend dependencies.

## 🚀 Features

* **10+ Chart Types:** Supports Bar, Line, Area, Pie, Donut, Radar, Polar, Scatter, Bubble, and Mixed charts.
* **Live Editing:** Update data via the interactive table or CSV upload and see results instantly.
* **Customization:** Full control over colors, backgrounds, grid lines, and themes.
* **Dark Mode:** Built-in semantic dark mode toggle.
* **Export Engine:** Download charts as High-Res PNG, JPG, PDF, or save configuration as JSON.
* **Offline Persistence:** Saves your chart configurations to LocalStorage so you never lose work.
* **Responsive:** Fully functional on mobile and desktop.

## 🛠️ Tech Stack

* **Core:** HTML5, CSS3, Vanilla JavaScript (ES6+)
* **Rendering:** [Chart.js](https://www.chartjs.org/) (Canvas Rendering)
* **Exporting:** `html2canvas`, `jspdf`
* **Icons:** FontAwesome

## 📖 How to Use

1.  **Clone the Repo** (or simply save the provided files).
2.  **Open `index.html`** in any modern browser.
3.  **Select Chart Type** from the sidebar.
4.  **Input Data**:
    * Edit the table manually.
    * OR click "Upload CSV" (Format: `Label,Value` per line).
5.  **Customize**: Change colors, title, and toggles.
6.  **Export**: Click the "Export" dropdown to save your creation.

## 🧩 Adding New Charts

To add a new chart type (e.g., Waterfall), update `app.js`:
1.  Add the option to `<select id="chartTypeSelector">`.
2.  In `initChart()`, handle the specific data structure required for that chart type.
3.  Include any specific Chart.js plugins if required.

## 📄 License

MIT License. Free for personal and commercial use.
