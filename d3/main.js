// D3 bar chart: change in Massachusetts health measures, 2018 vs. 2022
// Data: data/ma_sleep_disease_2018_2022.csv (one row per tract per year)
// Statewide values are population-weighted averages of tract estimates.
// Interactions: view toggle (change vs. side by side) + hover tooltip.

const MEASURES = {
  ShortSleep: "Short sleep (< 7 hrs)",
  Arthritis: "Arthritis",
  Asthma: "Asthma",
  Cancer: "Cancer",
  COPD: "COPD",
  CoronaryHeartDisease: "Coronary heart disease",
  Diabetes: "Diabetes",
  HighBloodPressure: "High blood pressure",
  HighCholesterol: "High cholesterol",
  Obesity: "Obesity",
  Stroke: "Stroke",
};

d3.csv("data/ma_sleep_disease_2018_2022.csv", d3.autoType).then((rows) => {
  // ---- 1. Aggregate: population-weighted statewide average per measure per year
  const weighted = (data, key) =>
    d3.sum(data, (d) => d[key] * d.TotalPopulation) / d3.sum(data, (d) => d.TotalPopulation);

  const byYear = d3.group(rows, (d) => d.Year);
  const data = Object.keys(MEASURES)
    .map((key) => {
      const v2018 = weighted(byYear.get(2018), key);
      const v2022 = weighted(byYear.get(2022), key);
      return { key, label: MEASURES[key], v2018, v2022, change: v2022 - v2018 };
    })
    .sort((a, b) => d3.descending(a.change, b.change));

  // ---- 2. Layout
  const container = d3.select("#d3-chart");
  const margin = { top: 30, right: 60, bottom: 50, left: 170 };
  const width = 640 - margin.left - margin.right;
  const height = 420 - margin.top - margin.bottom;

  // Toggle buttons
  const controls = container.append("div").attr("class", "d3-controls");
  const views = [
    { id: "change", label: "Change (2022 − 2018)" },
    { id: "years", label: "2018 vs. 2022 side by side" },
  ];
  controls
    .selectAll("button")
    .data(views)
    .join("button")
    .attr("type", "button")
    .text((d) => d.label)
    .on("click", (event, d) => render(d.id));

  const svg = container
    .append("svg")
    .attr("viewBox", `0 0 ${width + margin.left + margin.right} ${height + margin.top + margin.bottom}`)
    .attr("role", "img")
    .attr("aria-label", "Bar chart of change in Massachusetts health measures from 2018 to 2022")
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const tooltip = container.append("div").attr("class", "d3-tooltip").style("opacity", 0);

  const y = d3.scaleBand().domain(data.map((d) => d.label)).range([0, height]).padding(0.25);
  const yInner = d3.scaleBand().domain(["2018", "2022"]).range([0, y.bandwidth()]).padding(0.1);
  const x = d3.scaleLinear().range([0, width]);

  const xAxisG = svg.append("g").attr("transform", `translate(0,${height})`);
  const yAxisG = svg.append("g").call(d3.axisLeft(y).tickSize(0)).call((g) => g.select(".domain").remove());
  // Highlight the short-sleep label: it's the focus of the project
  yAxisG.selectAll("text")
    .style("font-size", "12px")
    .style("font-weight", (d) => (d === MEASURES.ShortSleep ? 700 : 400));

  const zeroLine = svg.append("line").attr("y1", 0).attr("y2", height).attr("stroke", THEME.slate);
  const xLabel = svg.append("text")
    .attr("x", width / 2).attr("y", height + 40)
    .attr("text-anchor", "middle").attr("fill", THEME.slate).style("font-size", "13px");

  const legend = svg.append("g").attr("transform", `translate(${width - 210},-22)`);
  const barsG = svg.append("g");

  const fmt = d3.format(".1f");
  const signed = d3.format("+.1f");

  function showTip(event, d) {
    tooltip
      .style("opacity", 1)
      .html(
        `<strong>${d.label}</strong><br>2018: ${fmt(d.v2018)}%<br>2022: ${fmt(d.v2022)}%<br>Change: ${signed(d.change)} pts`
      );
    moveTip(event);
  }
  function moveTip(event) {
    const [mx, my] = d3.pointer(event, container.node());
    tooltip.style("left", `${mx + 14}px`).style("top", `${my - 10}px`);
  }
  function hideTip() {
    tooltip.style("opacity", 0);
  }

  // ---- 3. Draw (called on load and whenever the toggle is clicked)
  function render(view) {
    controls.selectAll("button").classed("active", (d) => d.id === view);
    const t = svg.transition().duration(600);

    if (view === "change") {
      const ext = d3.max(data, (d) => Math.abs(d.change));
      x.domain([-ext, ext]).nice();
      xLabel.text("Change in statewide prevalence, 2018 to 2022 (percentage points)");
    } else {
      x.domain([0, d3.max(data, (d) => Math.max(d.v2018, d.v2022))]).nice();
      xLabel.text("Statewide prevalence among adults (%)");
    }
    xAxisG.transition(t).call(d3.axisBottom(x).ticks(6).tickFormat(view === "change" ? signed : fmt));
    zeroLine.transition(t).attr("x1", x(0)).attr("x2", x(0));

    // One bar per measure in "change" view, two per measure in "years" view
    const barData =
      view === "change"
        ? data.map((d) => ({ ...d, part: "change", value: d.change }))
        : data.flatMap((d) => [
            { ...d, part: "2018", value: d.v2018 },
            { ...d, part: "2022", value: d.v2022 },
          ]);

    const color = (d) => {
      if (view === "change") return d.key === "ShortSleep" ? THEME.amber : d.change >= 0 ? THEME.night : THEME.dusk;
      return d.part === "2018" ? THEME.dusk : THEME.night;
    };

    barsG
      .selectAll("rect")
      .data(barData, (d) => d.key + d.part)
      .join(
        (enter) => enter.append("rect").attr("x", x(0)).attr("width", 0),
        (update) => update,
        (exit) => exit.transition(t).attr("width", 0).remove()
      )
      .on("mouseover", showTip)
      .on("mousemove", moveTip)
      .on("mouseout", hideTip)
      .transition(t)
      .attr("y", (d) => (view === "change" ? y(d.label) : y(d.label) + yInner(d.part)))
      .attr("height", view === "change" ? y.bandwidth() : yInner.bandwidth())
      .attr("x", (d) => x(Math.min(0, d.value)))
      .attr("width", (d) => Math.abs(x(d.value) - x(0)))
      .attr("fill", color);

    // Value labels at the end of each bar (change view only)
    barsG
      .selectAll("text.value")
      .data(view === "change" ? data : [], (d) => d.key)
      .join("text")
      .attr("class", "value")
      .attr("y", (d) => y(d.label) + y.bandwidth() / 2)
      .attr("dy", "0.35em")
      .attr("x", (d) => x(d.change) + (d.change >= 0 ? 6 : -6))
      .attr("text-anchor", (d) => (d.change >= 0 ? "start" : "end"))
      .attr("fill", THEME.slate)
      .style("font-size", "11px")
      .text((d) => signed(d.change));

    // Legend
    const items =
      view === "change"
        ? [{ c: THEME.night, t: "Increased" }, { c: THEME.dusk, t: "Decreased" }, { c: THEME.amber, t: "Short sleep" }]
        : [{ c: THEME.dusk, t: "2018" }, { c: THEME.night, t: "2022" }];
    legend
      .selectAll("g")
      .data(items, (d) => d.t)
      .join((enter) => {
        const g = enter.append("g");
        g.append("rect").attr("width", 11).attr("height", 11).attr("rx", 2);
        g.append("text").attr("x", 16).attr("y", 10).style("font-size", "11px").attr("fill", THEME.slate);
        return g;
      })
      .attr("transform", (d, i) => `translate(${i * 70},0)`)
      .call((g) => g.select("rect").attr("fill", (d) => d.c))
      .call((g) => g.select("text").text((d) => d.t));
  }

  render("change");
});