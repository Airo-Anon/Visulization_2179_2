function buildAlternativeCapacityTotalSpec() {
  const ySort = { field: "grand_total", order: "descending" };
  return {
    $schema: "https://vega.github.io/schema/vega-lite/v5.json",
    width: 560,
    height: 500,
    data: { url: "data/alternative_capacity_regions.csv" },
    title: {
      text: "Where Could Visitors Be Spread Next?",
      subtitle: "Grey rail = total tourism business base; coloured core = employing businesses. Hover for detail."
    },
    transform: [
      { calculate: "toNumber(datum.total_employing)", as: "emp_n" },
      { calculate: "toNumber(datum.non_employing)", as: "nonemp_n" },
      { calculate: "toNumber(datum.grand_total)", as: "total_n" },
      { calculate: "datum.emp_n / datum.total_n", as: "employing_share" },
      { calculate: "format(datum.total_n, ',.0f')", as: "total_label" },
      { calculate: "format(datum.employing_share, '.0%')", as: "share_label" },
      { calculate: "datum.employing_share >= 0.5 ? '✓ High readiness' : '○ Developing'", as: "readiness" }
    ],
    layer: [
      {
        mark: { type: "bar", cornerRadiusEnd: 8, size: 24, color: "#d8cfc2" },
        encoding: {
          y: { field: "tourism_region", type: "nominal", sort: ySort, title: "Tourism Region", axis: { labelLimit: 260, labelFontSize: 12 } },
          x: { field: "total_n", type: "quantitative", title: "Tourism-related businesses", axis: { format: ",.0f", gridOpacity: 0.35 } },
          tooltip: [
            { field: "tourism_region", title: "Region" },
            { field: "state_code", title: "State" },
            { field: "total_n", type: "quantitative", title: "Total businesses", format: ",.0f" },
            { field: "emp_n", type: "quantitative", title: "Employing", format: ",.0f" },
            { field: "nonemp_n", type: "quantitative", title: "Non-employing", format: ",.0f" },
            { field: "share_label", title: "Employing share" },
            { field: "readiness", title: "Readiness" }
          ]
        }
      },
      {
        params: [
          { name: "rowHover", select: { type: "point", fields: ["tourism_region"], on: "pointerover", clear: "pointerout" } }
        ],
        mark: { type: "bar", cornerRadiusEnd: 8, size: 24 },
        encoding: {
          y: { field: "tourism_region", type: "nominal", sort: ySort },
          x: { field: "emp_n", type: "quantitative" },
          color: { field: "state_code", type: "nominal", title: "State", scale: { domain: STATE_DOMAIN, range: STATE_RANGE }, legend: { orient: "bottom", columns: 8, symbolType: "circle" } },
          opacity: { condition: { param: "rowHover", value: 1 }, value: 0.7 },
          tooltip: [
            { field: "tourism_region", title: "Region" },
            { field: "state_code", title: "State" },
            { field: "total_n", type: "quantitative", title: "Total businesses", format: ",.0f" },
            { field: "emp_n", type: "quantitative", title: "Employing", format: ",.0f" },
            { field: "nonemp_n", type: "quantitative", title: "Non-employing", format: ",.0f" },
            { field: "share_label", title: "Employing share" },
            { field: "readiness", title: "Readiness" }
          ]
        }
      },
      {
        mark: { type: "text", align: "right", baseline: "middle", dx: -8, fontSize: 11, fontWeight: "bold", color: "white" },
        encoding: {
          y: { field: "tourism_region", type: "nominal", sort: ySort },
          x: { field: "emp_n", type: "quantitative" },
          text: { field: "share_label" }
        }
      },
      {
        mark: { type: "text", align: "left", baseline: "middle", dx: 8, fontSize: 11.5, fontWeight: "bold", color: "#3f3a32" },
        encoding: {
          y: { field: "tourism_region", type: "nominal", sort: ySort },
          x: { field: "total_n", type: "quantitative" },
          text: { field: "total_label" }
        }
      },
      {
        mark: { type: "text", align: "left", baseline: "middle", dx: 52, fontSize: 10, fontWeight: 600 },
        encoding: {
          y: { field: "tourism_region", type: "nominal", sort: ySort },
          x: { field: "total_n", type: "quantitative" },
          text: { field: "readiness" },
          color: { condition: { test: "datum.employing_share >= 0.5", value: "#2a6e4f" }, value: "#9e7c3a" },
          opacity: { condition: { param: "rowHover", empty: false, value: 1 }, value: 0 }
        }
      },
      {
        mark: { type: "rule", strokeDash: [5, 5], color: "#6b7280", opacity: 0.55 },
        transform: [{ aggregate: [{ op: "median", field: "total_n", as: "median_total" }] }],
        encoding: { x: { field: "median_total", type: "quantitative" } }
      },
      {
        mark: { type: "text", align: "left", dy: -230, dx: 6, fontSize: 11, fontWeight: "bold", color: "#6b7280" },
        transform: [
          { aggregate: [{ op: "median", field: "total_n", as: "median_total" }] },
          { calculate: "'Median total'", as: "median_label" }
        ],
        encoding: { x: { field: "median_total", type: "quantitative" }, text: { field: "median_label" } }
      },
      {
        data: { values: [{}] },
        mark: { type: "rect", cornerRadius: 10, opacity: 0.92 },
        encoding: {
          x: { value: 340 },
          x2: { value: 510 },
          y: { value: 295 },
          y2: { value: 430 },
          color: { value: "#fff7ef" },
          stroke: { value: "#e8d5c0" },
          strokeWidth: { value: 1.5 }
        }
      },
      {
        data: { values: [{}] },
        mark: { type: "rect", cornerRadius: 3 },
        encoding: {
          x: { value: 340 },
          x2: { value: 344 },
          y: { value: 303 },
          y2: { value: 422 },
          color: { value: "#d84b2a" }
        }
      },
      {
        data: { values: [{}] },
        mark: { type: "text", align: "left", baseline: "top", fontSize: 12, fontWeight: 800, color: "#d84b2a" },
        encoding: {
          x: { value: 354 },
          y: { value: 303 },
          text: { value: "Capacity already exists" }
        }
      },
      {
        data: { values: [{}] },
        mark: { type: "text", align: "left", baseline: "top", fontSize: 10.5, fontWeight: 400, color: "#4b5563", lineBreak: "\n", lineHeight: 16 },
        encoding: {
          x: { value: 354 },
          y: { value: 324 },
          text: { value: "Yarra Valley and Peninsula lead\nwith 3,800+ businesses each,\nyet receive far fewer visitors.\nAll 12 regions have 46–61%\nemploying rate — ready to\nabsorb more demand." }
        }
      }
    ],
    config: BASE_CONFIG
  };
}

function buildAlternativeCapacityStateSpec(metricField, chartTitle, subtitleText) {
  return {
    $schema: "https://vega.github.io/schema/vega-lite/v5.json",
    width: 620,
    height: 430,
    data: { url: "data/alternative_capacity_regions.csv" },
    title: { text: chartTitle, subtitle: subtitleText },
    transform: [
      {
        aggregate: [
          { op: "sum", field: metricField, as: "metric_value" },
          { op: "sum", field: "grand_total", as: "total_value" }
        ],
        groupby: ["state_code"]
      },
      { calculate: "datum.metric_value / datum.total_value", as: "metric_share" },
      { calculate: "format(datum.metric_value, ',.0f')", as: "value_label" },
      { calculate: "format(datum.metric_share, '.0%')", as: "share_label" }
    ],
    layer: [
      {
        mark: { type: "bar", cornerRadiusTopLeft: 8, cornerRadiusTopRight: 8, width: 54, opacity: 0.96 },
        encoding: {
          x: { field: "state_code", type: "nominal", sort: { field: "metric_value", order: "descending" }, title: "State" },
          y: { field: "metric_value", type: "quantitative", title: "Tourism-related businesses", axis: { format: ",.0f", gridOpacity: 0.35 } },
          color: { field: "state_code", type: "nominal", title: "State", scale: { domain: STATE_DOMAIN, range: STATE_RANGE }, legend: { orient: "bottom", columns: 8, symbolType: "circle" } },
          tooltip: [
            { field: "state_code", title: "State" },
            { field: "metric_value", type: "quantitative", title: chartTitle, format: ",.0f" },
            { field: "share_label", title: "Share of state total" }
          ]
        }
      },
      {
        mark: { type: "text", dy: -8, fontSize: 11.5, fontWeight: "bold", color: "#1f2933" },
        encoding: {
          x: { field: "state_code", type: "nominal", sort: { field: "metric_value", order: "descending" }, title: "State" },
          y: { field: "metric_value", type: "quantitative" },
          text: { field: "value_label" }
        }
      },
      {
        mark: { type: "text", dy: 14, fontSize: 11, fontWeight: "bold", color: "white" },
        encoding: {
          x: { field: "state_code", type: "nominal", sort: { field: "metric_value", order: "descending" }, title: "State" },
          y: { field: "metric_value", type: "quantitative" },
          text: { field: "share_label" }
        }
      },
      {
        mark: { type: "rule", strokeDash: [5, 5], color: "#6b7280", opacity: 0.55 },
        transform: [{ aggregate: [{ op: "mean", field: "metric_value", as: "mean_value" }] }],
        encoding: { y: { field: "mean_value", type: "quantitative" } }
      },
      {
        mark: { type: "text", align: "left", baseline: "bottom", dx: 6, dy: -4, fontSize: 11, fontWeight: "bold", color: "#6b7280" },
        transform: [
          { aggregate: [{ op: "mean", field: "metric_value", as: "mean_value" }] },
          { calculate: "'State average'", as: "mean_label" }
        ],
        encoding: { y: { field: "mean_value", type: "quantitative" }, text: { field: "mean_label" } }
      }
    ],
    config: { ...BASE_CONFIG, axis: { ...BASE_CONFIG.axis, labelAngle: 0 } }
  };
}

embedIfExists("alternative_capacity_chart", addInlineAnnotations(buildAlternativeCapacityTotalSpec(), "capacity_total"));
