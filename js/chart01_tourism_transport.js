const TOURISM_TRANSPORT_YEARS = [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];

function buildTourismTransportBrushSpec() {
  const seriesDomain = [
    "International inbound airline passengers",
    "NSW public transport trips",
    "VIC public transport trips"
  ];
  const seriesRange = ["#7570B3", "#D84B2A", "#F28E2B"];
  const legendLabels =
    "datum.label === 'International inbound airline passengers' ? 'International air passengers' : datum.label === 'NSW public transport trips' ? 'NSW public transport' : 'VIC public transport'";

  const colorEnc = {
    field: "series", type: "nominal", title: null,
    scale: { domain: seriesDomain, range: seriesRange }
  };

  // When unzoomed (yearly ticks), all ticks land on January → shows "2018", "2019"…
  // When zoomed in, non-January ticks appear → shows "Feb", "Mar"… with year at each January.
  const detailAxisExpr = "month(datum.value) === 0 ? timeFormat(datum.value, '%Y') : timeFormat(datum.value, '%b')";

  const detailXAxis = {
    labelExpr: detailAxisExpr,
    labelAngle: 0,
    grid: false,
    domain: true,
    domainColor: "#1f2933"
  };

  return {
    $schema: "https://vega.github.io/schema/vega-lite/v5.json",
    data: { url: "data/tourism_transport_multiyear.csv" },
    transform: [
      { filter: "datum.granularity === 'monthly'" },
      { calculate: "+datum.index", as: "idx" }
    ],
    vconcat: [
      {
        width: 700,
        height: 320,
        title: {
          text: "Tourism Peaks and Public Transport Pressure",
          subtitle: "Monthly indexed values. Drag on the overview below to zoom. Hover for detail."
        },
        layer: [
          {
            mark: { type: "area", opacity: 0.06, interpolate: "monotone" },
            transform: [{ filter: "datum.series === 'International inbound airline passengers'" }],
            encoding: {
              x: {
                field: "date", type: "temporal",
                scale: { domain: { param: "brush" } },
                axis: detailXAxis
              },
              y: { field: "idx", type: "quantitative" },
              color: { value: "#7570B3" }
            }
          },
          {
            params: [
              {
                name: "hover",
                select: { type: "point", fields: ["date"], on: "pointerover", clear: "pointerout", nearest: true }
              }
            ],
            mark: { type: "line", strokeWidth: 2.8, interpolate: "monotone" },
            encoding: {
              x: {
                field: "date", type: "temporal",
                title: null,
                scale: { domain: { param: "brush" } },
                axis: detailXAxis
              },
              y: {
                field: "idx", type: "quantitative",
                title: "Indexed monthly total",
                scale: { domain: [0, 110] },
                axis: { domain: true, domainColor: "#1f2933", domainWidth: 1 }
              },
              color: { ...colorEnc, legend: null }
            }
          },
          {
            mark: { type: "rule", color: "#1f2933", strokeWidth: 1, strokeDash: [4, 3] },
            transform: [{ filter: "datum.series === 'International inbound airline passengers'" }],
            encoding: {
              x: { field: "date", type: "temporal", scale: { domain: { param: "brush" } } },
              opacity: { condition: { param: "hover", empty: false, value: 0.6 }, value: 0 }
            }
          },
          {
            mark: { type: "circle", size: 90, stroke: "#fff", strokeWidth: 2 },
            encoding: {
              x: { field: "date", type: "temporal", scale: { domain: { param: "brush" } } },
              y: { field: "idx", type: "quantitative" },
              color: { ...colorEnc, legend: null },
              opacity: { condition: { param: "hover", empty: false, value: 1 }, value: 0 }
            }
          },
          {
            mark: { type: "text", align: "left", dx: 8, dy: -2, fontSize: 10, fontWeight: 600 },
            encoding: {
              x: { field: "date", type: "temporal", scale: { domain: { param: "brush" } } },
              y: { field: "idx", type: "quantitative" },
              text: { field: "idx", type: "quantitative", format: ".0f" },
              color: { ...colorEnc, legend: null },
              opacity: { condition: { param: "hover", empty: false, value: 1 }, value: 0 }
            }
          }
        ]
      },
      {
        width: 700,
        height: 60,
        title: {
          text: "Drag to select time window",
          fontSize: 13,
          anchor: "start"
        },
        params: [
          {
            name: "brush",
            select: { type: "interval", encodings: ["x"] }
          }
        ],
        mark: { type: "line", strokeWidth: 1.5, interpolate: "monotone" },
        encoding: {
          x: {
            field: "date", type: "temporal",
            title: null,
            axis: { format: "%Y", tickCount: 8, labelAngle: 0, grid: false }
          },
          y: {
            field: "idx", type: "quantitative",
            title: null,
            axis: null
          },
          color: {
            ...colorEnc,
            legend: {
              orient: "bottom", columns: 3, direction: "horizontal",
              labelLimit: 220, symbolType: "circle",
              labelExpr: legendLabels
            }
          }
        }
      }
    ],
    spacing: 5,
    config: BASE_CONFIG
  };
}

function renderTourismTransportChart() {
  const container = document.getElementById("tourism_transport_chart");
  if (!container) return;

  container.innerHTML = `
    <div id="tourism_transport_chart_inner"></div>
  `;

  const target = "#tourism_transport_chart_inner";
  const spec = addInlineAnnotations(buildTourismTransportBrushSpec(), "tourism_transport_brush");

  renderSwapAnimatedChart(target, spec).catch(() => {
    const chartTarget = document.querySelector(target);
    if (chartTarget) {
      chartTarget.innerHTML = '<div class="chart-error">Chart could not load. Check that the required data files are in the data/ folder.</div>';
    }
  });
}

renderTourismTransportChart();
