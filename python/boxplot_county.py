"""Chart 3 (static, Altair): short sleep by county, 2018 vs. 2022.

Each county gets two boxes, one per year, so readers can compare
how the spread of tract-level short sleep changed within each county.

Run from the repo folder:
    python python/boxplot_county.py
Saves: charts/boxplot_county_2018_2022.html
"""
from pathlib import Path
import pandas as pd
import altair as alt
import theme

theme.enable()

ROOT = Path(__file__).resolve().parent.parent
df = pd.read_csv(ROOT / "data" / "ma_sleep_disease_2018_2022.csv")
df["Year"] = df["Year"].astype(str)

# ---- Box plot statistics, computed by hand so 2018 and 2022 can sit side by side
def box_stats(g):
    q1, med, q3 = g.quantile([0.25, 0.5, 0.75])
    iqr = q3 - q1
    inside = g[(g >= q1 - 1.5 * iqr) & (g <= q3 + 1.5 * iqr)]
    return pd.Series({"q1": q1, "median": med, "q3": q3,
                      "low": inside.min(), "high": inside.max(), "n": len(g)})

stats = df.groupby(["County", "Year"])["ShortSleep"].apply(box_stats).unstack().reset_index()

# Outliers: tracts beyond the whiskers
df = df.merge(stats[["County", "Year", "low", "high"]], on=["County", "Year"])
outliers = df[(df["ShortSleep"] < df["low"]) | (df["ShortSleep"] > df["high"])]

# Label small counties so readers know their boxes rest on few tracts
n2022 = stats[stats["Year"] == "2022"].set_index("County")["n"].astype(int)
label = {c: (f"{c} (n={n})" if n < 20 else c) for c, n in n2022.items()}
for frame in (stats, outliers):
    frame["CountyLabel"] = frame["County"].map(label)

# Order counties by 2022 median, highest at top
order = (stats[stats["Year"] == "2022"].sort_values("median", ascending=False)["CountyLabel"].tolist())

# ---- Encodings shared by every layer
y = alt.Y("CountyLabel:N", sort=order, title=None, axis=alt.Axis(labelFontSize=12))
y_offset = alt.YOffset("Year:N", sort=["2018", "2022"])
color = alt.Color("Year:N", title="Year",
                  scale=alt.Scale(domain=["2018", "2022"], range=[theme.DUSK, theme.NIGHT]),
                  legend=alt.Legend(orient="top", direction="horizontal"))
x_title = "Adults sleeping < 7 hours (% of tract)"

base = alt.Chart(stats).encode(y=y, yOffset=y_offset, color=color)

whiskers = base.mark_rule(strokeWidth=1.2).encode(
    x=alt.X("low:Q", title=x_title, scale=alt.Scale(zero=False)), x2="high:Q")
boxes = base.mark_bar(opacity=0.9).encode(x="q1:Q", x2="q3:Q")
medians = base.mark_tick(thickness=2, size=9).encode(x="median:Q", color=alt.value("white"))
points = (alt.Chart(outliers).mark_circle(size=14, opacity=0.6)
          .encode(x="ShortSleep:Q", y=y, yOffset=y_offset, color=color))

chart = (
    (whiskers + boxes + medians + points)
    .properties(
        width=560, height=520,
        title={"text": "Short sleep by county, 2018 vs. 2022",
               "subtitle": ["Each box shows the spread of census-tract values; white line = median.",
                            "Counties sorted by 2022 median. Small counties marked with tract count."]},
    )
)

out = ROOT / "charts" / "boxplot_county_2018_2022.html"
chart.save(out)
print(f"Saved {out}")