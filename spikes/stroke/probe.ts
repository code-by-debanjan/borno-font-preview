import "./stroke.css";

const samples = [
  { name: "Bold sans", family: "SpikeSans", text: "a e g B 8", weight: 700 },
  { name: "High contrast serif", family: "SpikeSerif", text: "a e g B 8", weight: 400 },
  { name: "Variable sans wght=850", family: "SpikeVariable", text: "a e g B 8", weight: 850 },
  { name: "Bengali conjuncts", family: "SpikeBengali", text: "আমি বাংলায় গান গাই। ক্ষ জ্ঞ শ্র", weight: 400 },
  { name: "Arabic joining", family: "SpikeArabic", text: "اللغة العربية نص لاختبار الحروف", weight: 400 },
  { name: "Wrapping", family: "SpikeSans", text: "a e g B 8 — Wrapped text keeps its stroke behind the fill across multiple lines.", weight: 700 },
];

const root = document.querySelector<HTMLDivElement>("#cases")!;
document.querySelector("#runtime")!.textContent = navigator.userAgent;
for (const sample of samples) {
  for (const opacity of [1, 0.5]) {
    const section = document.createElement("section");
    const heading = document.createElement("h2");
    heading.textContent = `${sample.name} · opacity ${opacity}`;
    section.append(heading);
    const row = document.createElement("div");
    row.className = "comparison";
    for (const option of ["single", "layered"]) {
      const box = document.createElement("div");
      box.className = `sample ${option}`;
      box.dir = "auto";
      box.style.fontFamily = sample.family;
      box.style.fontWeight = String(sample.weight);
      box.style.fontVariationSettings = `"wght" ${sample.weight}`;
      box.style.setProperty("--stroke", `rgba(193, 68, 59, ${opacity})`);
      if (option === "single") {
        box.textContent = sample.text;
      } else {
        const stroke = document.createElement("div");
        stroke.className = "stroke";
        stroke.textContent = sample.text;
        stroke.setAttribute("aria-hidden", "true");
        const fill = document.createElement("div");
        fill.className = "fill";
        fill.textContent = sample.text;
        box.append(stroke, fill);
      }
      row.append(box);
    }
    section.append(row);
    root.append(section);
  }
}
