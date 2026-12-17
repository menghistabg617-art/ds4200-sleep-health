"""Charts 1 + 2 (Altair, linked): scatterplot and correlation heatmap.

Click any column of the heatmap (or use the dropdown) to choose a condition;
the scatterplot redraws to show short sleep vs. that condition.
Hover a heatmap cell for the exact correlation. Click a dot to highlight its county.

Run from the repo folder:
    python python/linked_scatter_heatmap.py
Saves: charts/scatter_heatmap_linked.html
"""
from pathlib import Path
import pandas as pd
import altair as alt
import theme

theme.enable()
ROOT = Path(__file__).resolve().parent.parent
df = pd.read_csv(ROOT / "data" / "ma_sleep_disease_scatterplot.csv")

labels = {
    "ShortSleep": "Short Sleep (< 7 hrs)",
    "Arthritis": "Arthritis", "Asthma": "Asthma", "Cancer": "Cancer", "COPD": "COPD",
    "CoronaryHeartDisease": "Coronary Heart Disease", "Depression": "Depression",
    "Diabetes": "Diabetes", "HighBloodPressure": "High Blood Pressure",
    "HighCholesterol": "High Cholesterol", "Obesity": "Obesity", "Stroke": "Stroke",
}
order = list(labels.values())
diseases = order[1:]                       # everything except short sleep

# ---- Data: short column names keep the Altair field strings simple
wide = df[["County"] + list(labels)].rename(columns=labels)
corr = wide[order].corr()
corr_long = (corr.rename_axis("Measure2").reset_index()
             .melt(id_vars="Measure2", var_name="Disease", value_name="Correlation"))
scatter_df = wide.assign(ShortSleep=wide[labels["ShortSleep"]])

# ---- Shared selection: which condition the scatterplot shows.
# Set by the dropdown OR by clicking a heatmap column.
dropdown = alt.binding_select(options=diseases, name="Condition: ")
pick = alt.selection_point(
    name="pick", fields=["Disease"], value="Diabetes",
    bind=dropdown, clear=False,
    # Only clicks on a heatmap cell (a rect) change the condition;
    # clicks on empty space or on the scatterplot are ignored.
    on="click[event.item && event.item.mark && event.item.mark.marktype === 'rect']",
)
hover = alt.selection_point(name="hover", on="pointerover", fields=["Disease", "Measure2"], empty=False)
county = alt.selection_point(name="county", fields=["County"], on="click", empty=True)

# ---- Heatmap (right)
heatmap = (
    alt.Chart(corr_long)
    .mark_rect()
    .encode(
        x=alt.X("Disease:N", sort=order, title=None, axis=alt.Axis(labelAngle=-45, labelLimit=220)),
        y=alt.Y("Measure2:N", sort=order, title=None, axis=alt.Axis(labelLimit=220)),
        color=alt.Color("Correlation:Q", scale=alt.Scale(scheme="redblue", domain=[-1, 1], reverse=True),
                        title="Correlation (r)", legend=alt.Legend(orient="bottom", gradientLength=220)),
        stroke=alt.condition(hover, alt.value("black"), alt.value("white")),
        strokeWidth=alt.condition(hover, alt.value(2.5), alt.value(0.5)),
        opacity=alt.condition(pick, alt.value(1), alt.value(0.5)),
        tooltip=[alt.Tooltip("Disease:N", title="Measure 1"),
                 alt.Tooltip("Measure2:N", title="Measure 2"),
                 alt.Tooltip("Correlation:Q", title="Correlation (r)", format=".2f")],
    )
    .add_params(pick, hover)
    .properties(width=400, height=400,
                title={"text": "Correlation between measures",
                       "subtitle": "Click a column to show that condition in the scatterplot; hover for exact r."})
)

# ---- Scatterplot (left), filtered to the picked condition
base = (
    alt.Chart(scatter_df)
    .transform_fold(order, as_=["Disease", "Rate"])
    .transform_filter(pick)
)
points = base.mark_circle(size=28).encode(
    x=alt.X("ShortSleep:Q", title="Adults sleeping < 7 hours (%)", scale=alt.Scale(zero=False)),
    y=alt.Y("Rate:Q", title="Adults with the selected condition (%)", scale=alt.Scale(zero=False)),
    color=alt.condition(county, alt.value(theme.NIGHT), alt.value("#C9CEDD")),
    opacity=alt.condition(county, alt.value(0.75), alt.value(0.35)),
    tooltip=[alt.Tooltip("County:N"), alt.Tooltip("Disease:N", title="Condition"),
             alt.Tooltip("ShortSleep:Q", title="Short sleep (%)", format=".1f"),
             alt.Tooltip("Rate:Q", title="Condition rate (%)", format=".1f")],
).add_params(county)
line = base.transform_regression("ShortSleep", "Rate").mark_line(color="#C0392B", strokeWidth=2.5).encode(
    x="ShortSleep:Q", y="Rate:Q")
scatter = (points + line).properties(
    width=420, height=400,
    title={"text": "Short sleep vs. the selected condition",
           "subtitle": "Each dot is a census tract. Click a dot to highlight its county."},
)

chart = alt.hconcat(scatter, heatmap, spacing=40).resolve_scale(color="independent")

out = ROOT / "charts" / "scatter_heatmap_linked.html"
chart.save(out)
print(f"Saved {out}")