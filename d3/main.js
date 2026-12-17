// Chart 2 (D3): linked county selector + health-measure change, 2018 vs. 2022
// Data: data/ma_sleep_disease_2018_2022.csv (one row per tract per year)
//
// LEFT panel:  change in short sleep for each county. Click a county to select it.
// RIGHT panel: change in every health measure, for the whole state or the selected county.
//   - Statewide view shows error bars = ±1 standard deviation of the 14 county changes,
//     so readers can see whether counties agree on the direction of change.
//   - County view shows a small marker for the statewide change, for comparison.
// Interactions: click-to-link between panels, view toggle, hover tooltips.
// All averages are population-weighted.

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
const KEYS = Object.keys(MEASURES);

d3.csv("data/ma_sleep_disease_2018_2022.csv", d3.autoType).then((rows) => {
  // ---------- 1. Aggregate ----------
  const weighted = (data, key) =>
    d3.sum(data, (d) => d[key] * d.TotalPopulation) / d3.sum(data, (d) => d.TotalPopulation);

  function summarize(subset) {
    const y18 = subset.filter((d) => d.Year === 2018);
    const y22 = subset.filter((d) => d.Year === 2022);
    const out = {};
    KEYS.forEach((k) => {
      const v2018 = weighted(y18, k);
      const v2022 = weighted(y22, k);
      out[k] = { v2018, v2022, change: v2022 - v2018 };
    });
    return out;
  }

  const state = summarize(rows);
  const counties = Array.from(d3.group(rows, (d) => d.County), ([name, data]) => ({
    name,
    tracts: data.filter((d) => d.Year === 2022).length,
    stats: summarize(data),
  }));

  // Standard deviation of county-level changes for each measure
  const sd = {};
  KEYS.forEach((k) => (sd[k] = d3.deviation(counties, (c) => c.stats[k].change)));

  // Order of measures on the right panel: by statewide change, biggest increase first
  const measureOrder = KEYS.slice().sort((a, b) => d3.descending(state[a].change, state[b].change));
  // Order of counties on the left panel: by short-sleep change
  counties.sort((a, b) => d3.ascending(a.stats.ShortSleep.change, b.stats.ShortSleep.change));

  let selected = null;     // county name, or null = statewide
  let view = "change";     // "change" or "years"

  // ---------- 2. Layout ----------
  const container = d3.select("#d3-chart");
  const fmt = d3.format(".1f");
  const signed = d3.format("+.1f");
  const tooltip = container.append("div").attr("class", "d3-tooltip").style("opacity", 0);

  const controls = container.append("div").attr("class", "d3-controls");
  controls
    .selectAll("button.view")
    .data([
      { id: "change", label: "Change (2022 − 2018)" },
      { id: "years", label: "2018 vs. 2022 side by side" },
    ])
    .join("button")
    .attr("class", "view")
    .attr("type", "button")
    .text((d) => d.label)
    .on("click", (event, d) => {
      view = d.id;
      renderRight();
    });
  const resetBtn = controls
    .append("button")
    .attr("type", "button")
    .attr("class", "reset")
    .text("Show statewide")
    .on("click", () => select(null));

  const panels = container.append("div").attr("class", "d3-panels");
  const leftDiv = panels.append("div").attr("class", "d3-panel d3-panel-left");
  const rightDiv = panels.append("div").attr("class", "d3-panel d3-panel-right");

  leftDiv.append("p").attr("class", "d3-panel-title").text("Change in short sleep by county");
  leftDiv.append("p").attr("class", "d3-panel-hint").text("Click a county to see its health measures →");
  const rightTitle = rightDiv.append("p").attr("class", "d3-panel-title");
  const rightHint = rightDiv.append("p").attr("class", "d3-panel-hint");

  function showTip(event, html) {
    tooltip.style("opacity", 1).html(html);
    moveTip(event);
  }
  function moveTip(event) {
    const [mx, my] = d3.pointer(event, container.node());
    tooltip.style("left", `${mx + 14}px`).style("top", `${my - 10}px`);
  }
  const hideTip = () => tooltip.style("opacity", 0);

  // ---------- 3. Left panel: counties ----------
  const L = { w: 330, h: 420, m: { top: 10, right: 40, bottom: 44, left: 92 } };
  const lw = L.w - L.m.left - L.m.right;
  const lh = L.h - L.m.top - L.m.bottom;
  const lsvg = leftDiv
    .append("svg")
    .attr("viewBox", `0 0 ${L.w} ${L.h}`)
    .attr("role", "img")
    .attr("aria-label", "Change in short sleep by county; click a county to select it")
    .append("g")
    .attr("transform", `translate(${L.m.left},${L.m.top})`);

  const ly = d3.scaleBand().domain(counties.map((c) => c.name)).range([0, lh]).padding(0.2);
  const lExt = d3.max(counties, (c) => Math.abs(c.stats.ShortSleep.change));
  const lx = d3.scaleLinear().domain([-lExt, lExt]).nice().range([0, lw]);

  lsvg.append("g").attr("transform", `translate(0,${lh})`).call(d3.axisBottom(lx).ticks(5).tickFormat(signed));
  lsvg.append("g").attr("class", "county-axis").call(d3.axisLeft(ly).tickSize(0))
    .call((g) => g.select(".domain").remove());
  lsvg.append("line").attr("x1", lx(0)).attr("x2", lx(0)).attr("y1", 0).attr("y2", lh).attr("stroke", THEME.slate);
  lsvg.append("text").attr("x", lw / 2).attr("y", lh + 36).attr("text-anchor", "middle")
    .attr("fill", THEME.slate).style("font-size", "11px").text("Percentage points, 2018 to 2022");

  const countyBars = lsvg
    .selectAll("rect.county")
    .data(counties)
    .join("rect")
    .attr("class", "county")
    .attr("y", (c) => ly(c.name))
    .attr("height", ly.bandwidth())
    .attr("x", (c) => lx(Math.min(0, c.stats.ShortSleep.change)))
    .attr("width", (c) => Math.abs(lx(c.stats.ShortSleep.change) - lx(0)))
    .attr("tabindex", 0)
    .attr("role", "button")
    .attr("aria-label", (c) => `${c.name} County`)
    .style("cursor", "pointer")
    .on("click", (event, c) => select(selected === c.name ? null : c.name))
    .on("keydown", (event, c) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        select(selected === c.name ? null : c.name);
      }
    })
    .on("mouseover", (event, c) =>
      showTip(
        event,
        `<strong>${c.name} County</strong><br>Short sleep 2018: ${fmt(c.stats.ShortSleep.v2018)}%<br>` +
          `Short sleep 2022: ${fmt(c.stats.ShortSleep.v2022)}%<br>Change: ${signed(c.stats.ShortSleep.change)} pts<br>` +
          `${c.tracts} tracts &middot; click to select`
      )
    )
    .on("mousemove", moveTip)
    .on("mouseout", hideTip);

  function styleLeft() {
    countyBars
      .attr("fill", (c) => (c.name === selected ? THEME.amber : c.stats.ShortSleep.change >= 0 ? THEME.night : THEME.dusk))
      .attr("opacity", (c) => (selected && c.name !== selected ? 0.45 : 1));
    lsvg.selectAll(".county-axis text")
      .style("font-size", "11px")
      .style("font-weight", (n) => (n === selected ? 700 : 400));
    resetBtn.property("disabled", selected === null);
  }

  // ---------- 4. Right panel: measures ----------
  const R = { w: 520, h: 420, m: { top: 26, right: 50, bottom: 44, left: 150 } };
  const rw = R.w - R.m.left - R.m.right;
  const rh = R.h - R.m.top - R.m.bottom;
  const rsvg = rightDiv
    .append("svg")
    .attr("viewBox", `0 0 ${R.w} ${R.h}`)
    .attr("role", "img")
    .attr("aria-label", "Change in health measures from 2018 to 2022")
    .append("g")
    .attr("transform", `translate(${R.m.left},${R.m.top})`);

  const ry = d3.scaleBand().domain(measureOrder.map((k) => MEASURES[k])).range([0, rh]).padding(0.25);
  const ryInner = d3.scaleBand().domain(["2018", "2022"]).range([0, ry.bandwidth()]).padding(0.1);
  const rx = d3.scaleLinear().range([0, rw]);

  // Fixed axis ranges so counties can be compared fairly
  const changeExt = d3.max([
    ...counties.flatMap((c) => KEYS.map((k) => Math.abs(c.stats[k].change))),
    ...KEYS.map((k) => Math.abs(state[k].change) + sd[k]),
  ]);
  const levelMax = d3.max([
    ...counties.flatMap((c) => KEYS.map((k) => Math.max(c.stats[k].v2018, c.stats[k].v2022))),
  ]);

  const rxAxis = rsvg.append("g").attr("transform", `translate(0,${rh})`);
  rsvg.append("g").attr("class", "measure-axis").call(d3.axisLeft(ry).tickSize(0))
    .call((g) => g.select(".domain").remove())
    .call((g) => g.selectAll("text").style("font-size", "11px")
      .style("font-weight", (d) => (d === MEASURES.ShortSleep ? 700 : 400)));
  const rZero = rsvg.append("line").attr("y1", 0).attr("y2", rh).attr("stroke", THEME.slate);
  const rLabel = rsvg.append("text").attr("x", rw / 2).attr("y", rh + 36).attr("text-anchor", "middle")
    .attr("fill", THEME.slate).style("font-size", "11px");
  const legend = rsvg.append("g").attr("transform", `translate(0,-20)`);
  const barsG = rsvg.append("g");
  const extrasG = rsvg.append("g");   // error bars or statewide markers

  function renderRight() {
    controls.selectAll("button.view").classed("active", (d) => d.id === view);
    const src = selected ? counties.find((c) => c.name === selected).stats : state;
    const t = rsvg.transition().duration(600);

    rightTitle.text(selected ? `${selected} County` : "Massachusetts (statewide)");
    rightHint.text(
      view === "change"
        ? selected
          ? "◆ = statewide change, for comparison"
          : "Error bars = ±1 standard deviation across the 14 counties"
        : "Population-weighted average of census tracts"
    );

    if (view === "change") {
      rx.domain([-changeExt, changeExt]).nice();
      rLabel.text("Change in prevalence, 2018 to 2022 (percentage points)");
    } else {
      rx.domain([0, levelMax]).nice();
      rLabel.text("Prevalence among adults (%)");
    }
    rxAxis.transition(t).call(d3.axisBottom(rx).ticks(6).tickFormat(view === "change" ? signed : fmt));
    rZero.transition(t).attr("x1", rx(0)).attr("x2", rx(0));

    const items = measureOrder.map((k) => ({ key: k, label: MEASURES[k], ...src[k], sd: sd[k], st: state[k] }));
    const barData =
      view === "change"
        ? items.map((d) => ({ ...d, part: "change", value: d.change }))
        : items.flatMap((d) => [
            { ...d, part: "2018", value: d.v2018 },
            { ...d, part: "2022", value: d.v2022 },
          ]);

    const color = (d) =>
      view === "change"
        ? d.key === "ShortSleep" ? THEME.amber : d.change >= 0 ? THEME.night : THEME.dusk
        : d.part === "2018" ? THEME.dusk : THEME.night;

    const tipHtml = (d) =>
      `<strong>${d.label}</strong><br>${selected ? selected + " County" : "Statewide"}<br>` +
      `2018: ${fmt(d.v2018)}%<br>2022: ${fmt(d.v2022)}%<br>Change: ${signed(d.change)} pts` +
      (selected ? `<br>Statewide change: ${signed(d.st.change)} pts` : `<br>County SD: ±${fmt(d.sd)} pts`);

    barsG
      .selectAll("rect")
      .data(barData, (d) => d.key + d.part)
      .join(
        (enter) => enter.append("rect").attr("x", rx(0)).attr("width", 0),
        (update) => update,
        (exit) => exit.transition(t).attr("width", 0).remove()
      )
      .on("mouseover", (event, d) => showTip(event, tipHtml(d)))
      .on("mousemove", moveTip)
      .on("mouseout", hideTip)
      .transition(t)
      .attr("y", (d) => (view === "change" ? ry(d.label) : ry(d.label) + ryInner(d.part)))
      .attr("height", view === "change" ? ry.bandwidth() : ryInner.bandwidth())
      .attr("x", (d) => rx(Math.min(0, d.value)))
      .attr("width", (d) => Math.abs(rx(d.value) - rx(0)))
      .attr("fill", color);

    // Error bars (statewide) or statewide markers (county) — change view only
    const showErr = view === "change" && !selected;
    const showMark = view === "change" && selected;

    const err = extrasG.selectAll("g.err").data(showErr ? items : [], (d) => d.key);
    err.exit().remove();
    const errEnter = err.enter().append("g").attr("class", "err").attr("pointer-events", "none");
    errEnter.append("line").attr("class", "span");
    errEnter.append("line").attr("class", "capL");
    errEnter.append("line").attr("class", "capR");
    const errAll = errEnter.merge(err);
    const cy = (d) => ry(d.label) + ry.bandwidth() / 2;
    const cap = ry.bandwidth() * 0.3;
    errAll.select(".span").attr("x1", (d) => rx(d.change - d.sd)).attr("x2", (d) => rx(d.change + d.sd))
      .attr("y1", cy).attr("y2", cy).attr("stroke", THEME.ink).attr("stroke-width", 1.4);
    errAll.select(".capL").attr("x1", (d) => rx(d.change - d.sd)).attr("x2", (d) => rx(d.change - d.sd))
      .attr("y1", (d) => cy(d) - cap).attr("y2", (d) => cy(d) + cap).attr("stroke", THEME.ink).attr("stroke-width", 1.4);
    errAll.select(".capR").attr("x1", (d) => rx(d.change + d.sd)).attr("x2", (d) => rx(d.change + d.sd))
      .attr("y1", (d) => cy(d) - cap).attr("y2", (d) => cy(d) + cap).attr("stroke", THEME.ink).attr("stroke-width", 1.4);

    extrasG
      .selectAll("path.mark")
      .data(showMark ? items : [], (d) => d.key)
      .join("path")
      .attr("class", "mark")
      .attr("pointer-events", "none")
      .attr("d", d3.symbol(d3.symbolDiamond, 46))
      .attr("fill", THEME.amber)
      .attr("stroke", THEME.ink)
      .attr("stroke-width", 1)
      .attr("transform", (d) => `translate(${rx(d.st.change)},${cy(d)})`);

    // Legend
    const leg =
      view === "change"
        ? [{ c: THEME.night, t: "Increased" }, { c: THEME.dusk, t: "Decreased" }, { c: THEME.amber, t: "Short sleep" }]
        : [{ c: THEME.dusk, t: "2018" }, { c: THEME.night, t: "2022" }];
    legend
      .selectAll("g")
      .data(leg, (d) => d.t)
      .join((enter) => {
        const g = enter.append("g");
        g.append("rect").attr("width", 11).attr("height", 11).attr("rx", 2);
        g.append("text").attr("x", 16).attr("y", 10).style("font-size", "11px").attr("fill", THEME.slate);
        return g;
      })
      .attr("transform", (d, i) => `translate(${i * 82},0)`)
      .call((g) => g.select("rect").attr("fill", (d) => d.c))
      .call((g) => g.select("text").text((d) => d.t));
  }

  function select(name) {
    selected = name;
    styleLeft();
    renderRight();
  }

  select(null);
});