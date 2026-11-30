// Starter D3 chart. Draws a bar chart of average short sleep by county.
// Replace with your real D3 visualization.
d3.csv("data/ma_sleep_disease_scatterplot.csv", d3.autoType).then((data) => {
  const byCounty = d3
    .rollups(data, (v) => d3.mean(v, (d) => d.ShortSleep), (d) => d.County)
    .map(([county, value]) => ({ county, value }))
    .sort((a, b) => d3.descending(a.value, b.value));

  const margin = { top: 10, right: 20, bottom: 40, left: 110 };
  const width = 560 - margin.left - margin.right;
  const height = 360 - margin.top - margin.bottom;

  const svg = d3
    .select("#d3-chart")
    .append("svg")
    .attr("viewBox", `0 0 ${width + margin.left + margin.right} ${height + margin.top + margin.bottom}`)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const x = d3.scaleLinear().domain([0, d3.max(byCounty, (d) => d.value)]).nice().range([0, width]);
  const y = d3.scaleBand().domain(byCounty.map((d) => d.county)).range([0, height]).padding(0.2);

  svg.append("g").attr("transform", `translate(0,${height})`).call(d3.axisBottom(x));
  svg.append("g").call(d3.axisLeft(y));

  svg
    .selectAll("rect")
    .data(byCounty)
    .join("rect")
    .attr("y", (d) => y(d.county))
    .attr("height", y.bandwidth())
    .attr("width", (d) => x(d.value))
    .attr("fill", THEME.night)
    .on("mouseover", function () { d3.select(this).attr("fill", THEME.amber); })
    .on("mouseout", function () { d3.select(this).attr("fill", THEME.night); });

  svg
    .append("text")
    .attr("x", width / 2)
    .attr("y", height + 34)
    .attr("text-anchor", "middle")
    .attr("fill", THEME.slate)
    .text("Average adults sleeping < 7 hours (%)");
});
