const INDICATORS = {
  gdp: { code: "NY.GDP.MKTP.KD.ZG", label: "GDP growth", color: "#635bdb", short: "GDP growth (annual %)" },
  inflation: { code: "FP.CPI.TOTL.ZG", label: "Inflation", color: "#ed866e", short: "Inflation, consumer prices (annual %)" },
  unemployment: { code: "SL.UEM.TOTL.ZS", label: "Unemployment", color: "#21a89a", short: "Unemployment, total (% of labour force)" }
};
const state = { series: {}, active: "gdp", range: 10 };
const $ = (id) => document.getElementById(id);
const fmt = (value) => Number.isFinite(value) ? value.toFixed(1) + "%" : "—";

async function loadIndicator(key) {
  const item = INDICATORS[key];
  const url = "https://api.worldbank.org/v2/country/GBR/indicator/" + item.code + "?format=json&per_page=100&date=2012:2026";
  const response = await fetch(url, { headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error("World Bank request failed (" + response.status + ")");
  const payload = await response.json();
  if (!Array.isArray(payload) || !Array.isArray(payload[1])) throw new Error("Unexpected data response.");
  return payload[1].filter((row) => row.value !== null && Number.isFinite(Number(row.value)))
    .map((row) => ({ year: Number(row.date), value: Number(row.value) }))
    .sort((a, b) => a.year - b.year);
}

async function refreshData() {
  const button = $("refresh");
  button.disabled = true;
  button.innerHTML = "↻ <span>Loading</span>";
  $("updated").textContent = "Loading latest observations…";
  try {
    const results = await Promise.all(Object.keys(INDICATORS).map(async (key) => [key, await loadIndicator(key)]));
    state.series = Object.fromEntries(results);
    Object.keys(INDICATORS).forEach(renderCard);
    renderChart();
    renderTable();
    renderInsight();
    const years = Object.values(state.series).flat().map((row) => row.year);
    $("updated").textContent = "Latest data: " + Math.max.apply(null, years);
    showToast("Public data refreshed");
  } catch (error) {
    $("updated").textContent = "Data unavailable";
    $("data-rows").innerHTML = '<tr><td colspan="4" class="loading-row">Could not load public data. Check your connection and try again.</td></tr>';
    $("chart").innerHTML = '<div class="chart-empty">Data could not be loaded. Try refreshing.</div>';
    $("insight-copy").textContent = "The dashboard could not reach the World Bank API. Try again when you are online.";
    showToast("Could not reach the World Bank API");
  } finally {
    button.disabled = false;
    button.innerHTML = "↻ <span>Refresh</span>";
  }
}

function renderCard(key) {
  const data = state.series[key] || [];
  const latest = data[data.length - 1], previous = data[data.length - 2];
  if (!latest) return;
  $(key + "-value").textContent = fmt(latest.value);
  $(key + "-period").textContent = "annual · " + latest.year;
  const delta = previous ? latest.value - previous.value : NaN;
  const deltaEl = $(key + "-delta");
  deltaEl.textContent = Number.isFinite(delta) ? (delta >= 0 ? "+" : "") + delta.toFixed(1) + " pp vs " + previous.year : "No prior year";
  deltaEl.className = "delta " + (Number.isFinite(delta) ? (delta > 0 ? "up" : "down") : "");
  $(key + "-spark").innerHTML = sparkline(data.slice(-8), INDICATORS[key].color);
}

function sparkline(data, color) {
  if (data.length < 2) return "";
  const values = data.map((d) => d.value), min = Math.min.apply(null, values), max = Math.max.apply(null, values), spread = max - min || 1;
  const points = values.map((value, i) => (i * (82 / (values.length - 1))) + "," + (28 - ((value - min) / spread) * 23)).join(" ");
  return '<svg viewBox="0 0 82 32" aria-hidden="true"><polyline points="' + points + '" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}

function renderChart() {
  const key = state.active, item = INDICATORS[key];
  const data = (state.series[key] || []).slice(-state.range);
  $("chart-title").textContent = item.label;
  $("chart-unit").textContent = item.short;
  $("chart-source").innerHTML = 'Source: <a href="https://data.worldbank.org/indicator/' + item.code + '?locations=GB" target="_blank" rel="noopener">World Bank indicator page ↗</a>';
  if (data.length < 2) {
    $("chart").innerHTML = '<div class="chart-empty">Not enough observations to draw a trend.</div>';
    return;
  }
  const width = 680, height = 178, left = 38, right = 10, top = 12, bottom = 27;
  const vals = data.map((d) => d.value);
  let min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
  const padding = (max - min || 1) * .18; min -= padding; max += padding;
  const x = (i) => left + i * ((width - left - right) / (data.length - 1));
  const y = (v) => top + (max - v) * ((height - top - bottom) / (max - min));
  const points = data.map((d, i) => x(i) + "," + y(d.value)).join(" ");
  const grid = [0, 1, 2, 3].map((i) => {
    const yy = top + i * ((height - top - bottom) / 3), label = (max - i * ((max - min) / 3)).toFixed(1);
    return '<line x1="' + left + '" y1="' + yy + '" x2="' + (width - right) + '" y2="' + yy + '" stroke="#edf0f5" stroke-dasharray="3 4"/><text x="' + (left - 8) + '" y="' + (yy + 3) + '" text-anchor="end" fill="#a3aabb" font-size="9">' + label + '</text>';
  }).join("");
  const labels = data.map((d, i) => (i === 0 || i === data.length - 1 || i % Math.ceil(data.length / 5) === 0) ? '<text x="' + x(i) + '" y="' + (height - 5) + '" text-anchor="middle" fill="#a3aabb" font-size="9">' + d.year + '</text>' : "").join("");
  const circles = data.map((d, i) => '<circle cx="' + x(i) + '" cy="' + y(d.value) + '" r="3" fill="#fff" stroke="' + item.color + '" stroke-width="2"><title>' + d.year + ": " + fmt(d.value) + '</title></circle>').join("");
  const area = left + "," + (height - bottom) + " " + points + " " + (width - right) + "," + (height - bottom);
  $("chart").innerHTML = '<svg viewBox="0 0 ' + width + " " + height + '" preserveAspectRatio="none" role="img" aria-label="' + item.label + ", annual observations from " + data[0].year + " to " + data[data.length - 1].year + '"><defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + item.color + '" stop-opacity=".16"/><stop offset="1" stop-color="' + item.color + '" stop-opacity="0"/></linearGradient></defs>' + grid + '<polygon points="' + area + '" fill="url(#fill)"/><polyline points="' + points + '" fill="none" stroke="' + item.color + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' + circles + labels + "</svg>";
}

function renderTable() {
  const keys = Object.keys(INDICATORS);
  const years = [...new Set(keys.flatMap((key) => (state.series[key] || []).map((row) => row.year)))].sort((a, b) => b - a).slice(0, 8);
  $("data-rows").innerHTML = years.map((year) => {
    const cells = keys.map((key) => {
      const row = (state.series[key] || []).find((item) => item.year === year);
      return "<td>" + (row ? fmt(row.value) : "—") + "</td>";
    }).join("");
    return "<tr><td>" + year + "</td>" + cells + "</tr>";
  }).join("");
}

function renderInsight() {
  const key = state.active, data = state.series[key] || [], item = INDICATORS[key];
  const latest = data[data.length - 1], previous = data[data.length - 2];
  if (!latest || !previous) return;
  const diff = latest.value - previous.value, direction = diff > 0 ? "higher" : diff < 0 ? "lower" : "unchanged";
  $("insight-number").textContent = latest.year + ": " + fmt(latest.value);
  $("insight-copy").textContent = item.label + " was " + Math.abs(diff).toFixed(1) + " percentage points " + direction + " than in " + previous.year + " (" + fmt(previous.value) + "). The latest value is the most recent annual observation currently available from the source.";
}

function showToast(message) {
  const toast = $("toast"); toast.textContent = message; toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2200);
}

document.querySelectorAll(".metric-card").forEach((button) => button.addEventListener("click", () => {
  document.querySelectorAll(".metric-card").forEach((card) => card.classList.remove("selected"));
  button.classList.add("selected"); state.active = button.dataset.key; renderChart(); renderInsight();
}));
$("range").addEventListener("change", (event) => { state.range = Number(event.target.value); renderChart(); });
$("refresh").addEventListener("click", refreshData);
refreshData();
