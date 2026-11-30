"""Example chart: short sleep vs. depression by census tract.

Copy this file to start a new chart. Run it from anywhere:
    python python/example_scatter.py
It saves the chart into charts/ so the website can embed it.
"""
from pathlib import Path
import altair as alt
import theme

theme.enable()
df = theme.load_data()

brush = alt.selection_interval()

chart = (
    alt.Chart(df)
    .mark_circle(size=30, opacity=0.6)
    .encode(
        x=alt.X("ShortSleep:Q", title="Adults sleeping < 7 hours (%)",
                scale=alt.Scale(zero=False)),
        y=alt.Y("Depression:Q", title="Adults with depression (%)",
                scale=alt.Scale(zero=False)),
        color=alt.condition(brush, alt.value(theme.NIGHT), alt.value(theme.MIST)),
        tooltip=["County", "TractFIPS", "ShortSleep", "Depression"],
    )
    .add_params(brush)
    .properties(
        title={"text": "Short sleep vs. depression",
               "subtitle": "Each dot is one Massachusetts census tract"},
        width=520, height=360,
    )
)

out = Path(__file__).resolve().parent.parent / "charts" / "example_scatter.html"
chart.save(out)
print(f"Saved {out}")
