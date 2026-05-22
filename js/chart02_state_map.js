function buildStateMapSpec() {
  return {
    $schema: "https://vega.github.io/schema/vega-lite/v5.json",
    width: "container",
    height: 320,
    background: null,
    title: {
      text: "International Visitors Concentrate in Gateway States",
      subtitle: "Colour = state; percentage labels show visitor share",
      anchor: "start",
      fontSize: 18,
      subtitleFontSize: 12,
      fontWeight: "bold",
      color: "#1f2933",
      subtitleColor: "#4b5563"
    },
    projection: {
      type: "conicEqualArea",
      parallels: [-18, -36],
      rotate: [-132, 0, 0],
      center: [0, -28],
      scale: 580,
      translate: [280, 170]
    },
    layer: [
      {
        data: {
          url: "data/LGA_2025_AUST_GDA2020.json",
          format: { type: "topojson", feature: "LGA_2025_AUST_GDA2020" }
        },
        transform: [
          {
            lookup: "properties.STE_NAME21",
            from: {
              data: { url: "data/state_visitors_2025.csv" },
              key: "state_full",
              fields: ["state_code", "international_visitors", "visitor_share", "rank"]
            }
          }
        ],
        params: [
          {
            name: "stateHover",
            select: { type: "point", fields: ["state_code"], on: "pointerover", clear: "pointerout" }
          }
        ],
        mark: { type: "geoshape", stroke: "#fffdf8", strokeWidth: 0.4, cursor: "pointer" },
        encoding: {
          color: {
            field: "state_code",
            type: "nominal",
            title: "State / territory",
            scale: { domain: STATE_DOMAIN, range: STATE_RANGE },
            legend: {
              orient: "bottom",
              direction: "horizontal",
              columns: 4,
              symbolSize: 90,
              titleLimit: 180,
              labelFontSize: 11,
              titleFontSize: 11,
              labelColor: "#1f2933",
              titleColor: "#1f2933"
            }
          },
          opacity: {
            condition: { param: "stateHover", value: 1 },
            value: 0.45
          },
          strokeWidth: {
            condition: { param: "stateHover", value: 1.8 },
            value: 0.4
          },
          tooltip: [
            { field: "properties.STE_NAME21", type: "nominal", title: "State / territory" },
            { field: "international_visitors", type: "quantitative", title: "International visitors", format: ",.0f" },
            { field: "visitor_share", type: "quantitative", title: "Share", format: ".1%" },
            { field: "rank", type: "ordinal", title: "Rank" }
          ]
        }
      },
      {
        data: {
          values: [
            { state: "NSW", pct: "36%", lon: 147.0, lat: -32.3, accent: STATE_RANGE[0] },
            { state: "QLD", pct: "23%", lon: 145.2, lat: -22.5, accent: STATE_RANGE[2] },
            { state: "VIC", pct: "22%", lon: 144.8, lat: -37.2, accent: STATE_RANGE[1] }
          ]
        },
        mark: { type: "circle", size: 2000, color: "#1f2933", opacity: 0.13 },
        encoding: {
          longitude: { field: "lon", type: "quantitative" },
          latitude: { field: "lat", type: "quantitative" }
        }
      },
      {
        data: {
          values: [
            { state: "NSW", pct: "36%", lon: 147.0, lat: -32.3, accent: STATE_RANGE[0] },
            { state: "QLD", pct: "23%", lon: 145.2, lat: -22.5, accent: STATE_RANGE[2] },
            { state: "VIC", pct: "22%", lon: 144.8, lat: -37.2, accent: STATE_RANGE[1] }
          ]
        },
        mark: {
          type: "point",
          shape: "circle",
          filled: true,
          fill: "#fffdf8",
          size: 1600,
          strokeWidth: 3,
          opacity: 1
        },
        encoding: {
          longitude: { field: "lon", type: "quantitative" },
          latitude: { field: "lat", type: "quantitative" },
          stroke: { field: "accent", type: "nominal", scale: null, legend: null }
        }
      },
      {
        data: {
          values: [
            { state: "NSW", lon: 147.0, lat: -32.3 },
            { state: "QLD", lon: 145.2, lat: -22.5 },
            { state: "VIC", lon: 144.8, lat: -37.2 }
          ]
        },
        mark: {
          type: "text",
          font: "Space Grotesk",
          fontSize: 13,
          fontWeight: 800,
          align: "center",
          baseline: "middle",
          color: "#1f2933",
          dy: -6,
          letterSpacing: 0.5
        },
        encoding: {
          longitude: { field: "lon", type: "quantitative" },
          latitude: { field: "lat", type: "quantitative" },
          text: { field: "state" }
        }
      },
      {
        data: {
          values: [
            { pct: "36%", lon: 147.0, lat: -32.3 },
            { pct: "23%", lon: 145.2, lat: -22.5 },
            { pct: "22%", lon: 144.8, lat: -37.2 }
          ]
        },
        mark: {
          type: "text",
          font: "Inter",
          fontSize: 10,
          fontWeight: 700,
          align: "center",
          baseline: "middle",
          color: "#5b6472",
          dy: 9
        },
        encoding: {
          longitude: { field: "lon", type: "quantitative" },
          latitude: { field: "lat", type: "quantitative" },
          text: { field: "pct" }
        }
      }
    ],
    config: {
      ...BASE_CONFIG,
      title: { ...BASE_CONFIG.title, fontSize: 22, subtitleFontSize: 14 },
      legend: { ...BASE_CONFIG.legend, labelFontSize: 13, titleFontSize: 13 }
    }
  };
}

/* ===== Multi-dimension radar chart (SVG) ===== */
let _regionRows = null;
async function getRegionRows() {
  if (_regionRows) return _regionRows;
  const res = await fetch("data/region_hotspots_2025.csv");
  const txt = await res.text();
  const lines = txt.trim().split("\n").map(l => l.replace(/\r$/, ""));
  const hdr = lines[0].split(",");
  _regionRows = lines.slice(1).map(l => {
    const c = l.split(",");
    const obj = {};
    hdr.forEach((h, i) => obj[h] = c[i]);
    return obj;
  });
  return _regionRows;
}

function renderRadarChart(container, rows, stateCode) {
  const stateName = STATE_NAME_MAP[stateCode] || stateCode;
  const stateColor = STATE_RANGE[STATE_DOMAIN.indexOf(stateCode)] || "#999";

  const filtered = rows
    .filter(r => r.state_code === stateCode)
    .map(r => ({
      region: r.region,
      visitors: +r.visitors,
      spend: +r.spend_per_visitor,
      stayLength: +r.nights_per_visitor,
      expenditure: +r.expenditure_m,
      totalNights: +r.nights
    }))
    .sort((a, b) => b.visitors - a.visitors)
    .slice(0, 3);

  if (!filtered.length) { container.innerHTML = ""; return; }

  const axes = [
    { key: "visitors", label: "Visitors" },
    { key: "spend", label: "Spend/vis." },
    { key: "totalNights", label: "Total nights" },
    { key: "expenditure", label: "Expend. ($M)" },
    { key: "stayLength", label: "Nights/vis." }
  ];
  const n = axes.length;

  /* normalise each axis 0-1 within the displayed top-3 so all shapes are legible */
  const maxes = {};
  axes.forEach(a => { maxes[a.key] = Math.max(...filtered.map(d => d[a.key]), 1); });

  const W = 280, H = 280, CX = W / 2, CY = 130, R = 72;
  const angleStep = (2 * Math.PI) / n;
  const startAngle = -Math.PI / 2;

  function polar(axis, val) {
    const angle = startAngle + axis * angleStep;
    /* floor at 20% so small regions remain visible */
    const ratio = val / maxes[axes[axis].key];
    const r = (0.2 + 0.8 * ratio) * R;
    return [CX + r * Math.cos(angle), CY + r * Math.sin(angle)];
  }

  /* grid rings */
  const rings = [0.25, 0.5, 0.75, 1.0];
  let gridSvg = "";
  rings.forEach(frac => {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = startAngle + i * angleStep;
      pts.push(`${CX + frac * R * Math.cos(a)},${CY + frac * R * Math.sin(a)}`);
    }
    gridSvg += `<polygon points="${pts.join(" ")}" fill="none" stroke="#ddd5c8" stroke-width="0.8" opacity="0.7"/>`;
  });

  /* axis lines + labels */
  let axisSvg = "";
  axes.forEach((ax, i) => {
    const a = startAngle + i * angleStep;
    const ex = CX + R * Math.cos(a), ey = CY + R * Math.sin(a);
    axisSvg += `<line x1="${CX}" y1="${CY}" x2="${ex}" y2="${ey}" stroke="#c8bfb0" stroke-width="1"/>`;
    const lx = CX + (R + 14) * Math.cos(a), ly = CY + (R + 14) * Math.sin(a);
    const anchor = Math.abs(Math.cos(a)) < 0.1 ? "middle" : Math.cos(a) > 0 ? "start" : "end";
    const dy = Math.sin(a) > 0.3 ? 12 : Math.sin(a) < -0.3 ? -2 : 4;
    axisSvg += `<text x="${lx}" y="${ly + dy}" text-anchor="${anchor}" font-size="8.5" font-weight="600" fill="#4b5563" font-family="Inter,sans-serif">${ax.label}</text>`;
  });

  /* region polygons */
  /* 1st = state colour, 2nd = contrasting teal, 3rd = contrasting purple */
  const palette = [stateColor, "#287D8E", "#8856A7"];
  let regionSvg = "";
  let legendSvg = "";
  filtered.forEach((region, ri) => {
    const color = palette[ri % palette.length];
    const pts = axes.map((ax, ai) => polar(ai, region[ax.key]).join(",")).join(" ");
    const opacity = ri === 0 ? 0.30 : 0.20;
    regionSvg += `<polygon points="${pts}" fill="${color}" fill-opacity="${opacity}" stroke="${color}" stroke-width="2.5" stroke-opacity="1"/>`;

    /* dots at vertices */
    axes.forEach((ax, ai) => {
      const [px, py] = polar(ai, region[ax.key]);
      regionSvg += `<circle cx="${px}" cy="${py}" r="3.5" fill="${color}" stroke="#fffdf8" stroke-width="1.5"/>`;
    });

    /* legend — placed below radar */
    const lx = 14, ly = 228 + ri * 16;
    legendSvg += `<rect x="${lx}" y="${ly}" width="10" height="10" rx="2" fill="${color}" opacity="0.8"/>`;
    legendSvg += `<text x="${lx + 15}" y="${ly + 9}" font-size="9.5" font-weight="500" fill="#1f2933" font-family="Inter,sans-serif">${region.region}</text>`;
  });

  /* tooltip overlay rects per region (invisible, for hover) */
  let hoverSvg = "";
  filtered.forEach((region, ri) => {
    const color = palette[ri % palette.length];
    axes.forEach((ax, ai) => {
      const [px, py] = polar(ai, region[ax.key]);
      const val = ax.key === "visitors" ? (region[ax.key] >= 1e6 ? (region[ax.key]/1e6).toFixed(1)+"M" : Math.round(region[ax.key]/1000)+"k")
                : ax.key === "spend" ? "$"+Math.round(region[ax.key])
                : ax.key === "nights" ? region[ax.key].toFixed(1)
                : "$"+Math.round(region[ax.key])+"M";
      hoverSvg += `<circle cx="${px}" cy="${py}" r="10" fill="transparent" cursor="pointer">
        <title>${region.region} — ${ax.label}: ${val}</title></circle>`;
    });
  });

  container.innerHTML = `
    <div style="padding:4px 0 0;">
      <h4 style="margin:0 0 2px;font-family:'Space Grotesk',sans-serif;font-size:12px;font-weight:700;color:#1f2933;">${stateName}</h4>
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;display:block;" role="img" aria-label="Radar chart of ${stateName} regions">
        ${gridSvg}
        ${axisSvg}
        ${regionSvg}
        ${hoverSvg}
        ${legendSvg}
      </svg>
    </div>
  `;
}

function renderStateMapChart() {
  const container = document.getElementById("state_map_chart");
  if (!container) return;

  container.innerHTML = `
    <div>
      <div style="position:relative;">
        <div id="state_map_chart_inner"></div>
        <div id="state_map_insight" style="
          position:absolute;
          top:50%; right:120px;
          transform:translateY(-50%);
          width:240px;
          padding:14px 14px;
          border-left:4px solid #D95F02;
          border-radius:0 10px 10px 0;
          background:rgba(255,247,239,0.92);
          box-shadow:0 4px 14px rgba(61,44,27,0.10);
          backdrop-filter:blur(6px);
          -webkit-backdrop-filter:blur(6px);
          z-index:10;
        ">
          <strong style="display:block;margin-bottom:6px;font-family:'Space Grotesk',sans-serif;font-size:14px;font-weight:800;color:#D95F02;">Why this matters</strong>
          <p style="margin:0;font-size:12.5px;line-height:1.58;color:#4b5563;">Three eastern states absorb the vast majority of arrivals while half the continent remains virtually untouched.</p>
          <p style="margin:10px 0 0;font-size:12.5px;line-height:1.58;color:#4b5563;">Crowding and infrastructure strain hit the same few cities — while regional economies miss out.</p>
        </div>
      </div>
      <div style="margin-top:18px;">
        <h4 style="margin:0 0 4px;font-family:'Space Grotesk',sans-serif;font-size:14px;font-weight:700;color:#1f2933;">Gateway State Profiles — Top 3 Regions across 5 Dimensions</h4>
        <p style="margin:0 0 10px;font-size:11px;color:#5b6472;">Each radar compares a state's leading tourism regions on visitors, spend per visitor, stay length, total nights, and total expenditure.</p>
        <div id="state_radar_row" style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;"></div>
      </div>
    </div>
  `;

  const mapTarget = "#state_map_chart_inner";
  const mapSpec = addInlineAnnotations(buildStateMapSpec(), "state_map_chart");

  renderAnimatedChart(mapTarget, mapSpec).catch(() => {
    const t = document.querySelector(mapTarget);
    if (t) t.innerHTML = '<div class="chart-error">Chart could not load.</div>';
  });

  /* render 3 gateway-state radar charts directly */
  const radarStates = ["NSW", "VIC", "QLD"];
  getRegionRows().then(rows => {
    const row = document.getElementById("state_radar_row");
    if (!row) return;
    radarStates.forEach(sc => {
      const cell = document.createElement("div");
      cell.style.cssText = "background:#fffdf8;border-radius:14px;padding:10px 8px;border:1px solid #e8e2d7;";
      row.appendChild(cell);
      renderRadarChart(cell, rows, sc);
    });
  });
}

const stateShareDonutSpec = {
  $schema: "https://vega.github.io/schema/vega-lite/v5.json",
  width: 360,
  height: 350,
  title: {
    text: "State Shares of International Visitor Trips",
    subtitle: "The largest gateway states are labelled directly on the chart",
    anchor: "start",
    fontSize: 20,
    subtitleFontSize: 13,
    fontWeight: "bold",
    color: "#1f2933",
    subtitleColor: "#4b5563"
  },
  data: { url: "data/state_visitors_2025.csv" },
  transform: [
    { calculate: "datum.state_code + ' ' + format(datum.visitor_share, '.0%')", as: "outer_label" }
  ],
  layer: [
    {
      mark: {
        type: "arc",
        innerRadius: 78,
        outerRadius: 135,
        stroke: "white",
        strokeWidth: 2
      },
      encoding: {
        theta: { field: "international_visitors", type: "quantitative" },
        color: {
          field: "state_full",
          type: "nominal",
          sort: { field: "rank", order: "ascending" },
          scale: { domain: STATE_FULL_DOMAIN, range: STATE_FULL_RANGE },
          legend: {
            title: "State / Territory",
            orient: "bottom",
            columns: 2,
            labelLimit: 180,
            labelFontSize: 12,
            titleFontSize: 12
          }
        },
        order: { field: "rank", type: "ordinal" },
        tooltip: [
          { field: "state_full", type: "nominal", title: "State" },
          { field: "international_visitors", type: "quantitative", title: "Visitors", format: ",.0f" },
          { field: "visitor_share", type: "quantitative", title: "Share", format: ".1%" }
        ]
      }
    },
    {
      transform: [{ filter: "datum.visitor_share >= 0.08" }],
      mark: {
        type: "text",
        radius: 158,
        fontSize: 11.5,
        fontWeight: "bold",
        align: "center",
        baseline: "middle",
        color: "#1f2933"
      },
      encoding: {
        theta: { field: "international_visitors", type: "quantitative", stack: true },
        order: { field: "rank", type: "ordinal" },
        text: { field: "outer_label" }
      }
    },
    {
      data: { values: [{ x: 180, y: 175, label: "State share" }] },
      mark: {
        type: "text",
        fontSize: 17,
        fontWeight: "bold",
        color: "#1f2933",
        align: "center",
        baseline: "middle"
      },
      encoding: {
        x: { field: "x", type: "quantitative", axis: null },
        y: { field: "y", type: "quantitative", axis: null },
        text: { field: "label" }
      }
    }
  ],
  config: {
    view: { stroke: null },
    axis: { labelFontSize: 12, titleFontSize: 13 },
    legend: { labelFontSize: 12, titleFontSize: 12 }
  }
};

renderStateMapChart();
