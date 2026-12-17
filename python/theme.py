"""Shared Altair theme so every chart looks consistent.

Usage in any chart script:
    import theme
    theme.enable()
"""
import altair as alt

# Project palette: keep in sync with d3/theme.js and style.css
NIGHT = "#2B3A67"     # primary: short sleep
DUSK = "#7A86B6"      # secondary
AMBER = "#E3A33B"     # highlight / selected
SLATE = "#5C6370"     # text, axes
MIST = "#E6E8EF"      # gridlines, light fills

SEQUENTIAL = "purpleblue"   # use for maps / continuous color
CATEGORY = [NIGHT, AMBER, DUSK, "#B5525C", "#4F8A7B", SLATE]

FONT = "'Source Sans 3', Helvetica, Arial, sans-serif"


def _theme():
    return {
        "config": {
            "font": FONT,
            "view": {"stroke": None},
            "title": {"fontSize": 16, "fontWeight": 600, "color": "#1E2333",
                      "anchor": "start", "subtitleColor": SLATE},
            "axis": {"labelColor": SLATE, "titleColor": SLATE, "labelFontSize": 12,
                     "titleFontSize": 13, "gridColor": MIST, "domainColor": SLATE},
            "legend": {"labelColor": SLATE, "titleColor": SLATE},
            "range": {"category": CATEGORY},
            "mark": {"color": NIGHT},
        }
    }


def enable():
    # Altair 5.5+ uses alt.theme; older versions use alt.themes
    if hasattr(alt, "theme") and hasattr(alt.theme, "register"):
        alt.theme.register("ds4200", enable=True)(_theme)
    else:
        alt.themes.register("ds4200", _theme)
        alt.themes.enable("ds4200")


def load_data():
    """Load the project CSV from anywhere in the repo."""
    import pandas as pd
    from pathlib import Path
    path = Path(__file__).resolve().parent.parent / "data" / "ma_sleep_disease_scatterplot.csv"
    return pd.read_csv(path)
