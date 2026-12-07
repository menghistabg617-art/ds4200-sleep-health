# Short Sleep and Chronic Disease in Massachusetts

DS4200 final project by Kayla Tabalon, Koby Onugu, and Menghistab Gebreysus.

Roughly one in three Massachusetts adults sleeps less than 7 hours a night. This project uses CDC PLACES census-tract estimates to explore whether short sleep and chronic disease show up in the same Massachusetts communities, how both changed between 2018 and 2022, and which Boston neighborhoods carry the heaviest burden.

**Live site:**  https://pages.github.khoury.northeastern.edu/gebreysusm/ds4200-sleep-health/

## Research questions

1. Which chronic conditions rise and fall with short sleep across Massachusetts census tracts?
2. How did short sleep and chronic disease change between 2018 and 2022, and did that change look the same in every county?
3. Which Boston neighborhoods carry the highest short-sleep burden, and do they also carry more chronic disease?

## Visualizations

The charts move from a statewide overview to a close-up of Boston.

| # | Visualization | Tool | Interaction | Data file |
|---|---|---|---|---|
| 1 | Short sleep vs. chronic disease scatterplot with regression line | Altair | Disease dropdown, hover tooltip, click to highlight a county | `ma_sleep_disease_scatterplot.csv` |
| 2 | Change in health measures, 2018 to 2022 (bar chart) | Matplotlib | Toggle between change and side-by-side views, hover | `ma_sleep_disease_2018_2022.csv` |
| 3 | Short sleep by county, 2018 vs. 2022 (box plot) | Altair | Static | `ma_sleep_disease_2018_2022.csv` |
| 4 | Correlation heatmap of chronic conditions | Altair | Hover to see each pair's correlation | `ma_sleep_disease_scatterplot.csv` |
| 5 | Boston census-tract map | Tableau | Measure dropdown, hover, zoom and pan | `boston_sleep_neighborhoods.csv` + Boston tract GeoJSON |

## Data

All health estimates come from [CDC PLACES](https://www.cdc.gov/places/), which models the percentage of adults in each U.S. census tract with a given condition or behavior. Short sleep means adults who report usually sleeping less than 7 hours in a 24-hour period.

| File | Rows | Description |
|---|---|---|
| `data/ma_sleep_disease_scatterplot.csv` | 1,597 | Massachusetts tracts from the PLACES 2025 release: tract ID, county, population, latitude/longitude, short sleep, and 12 health measures |
| `data/ma_sleep_disease_2018_2022.csv` | 3,060 | 1,463 tracts from the PLACES 2020 release and 1,597 from the 2025 release, with a `Year` column and the 10 measures both releases share |
| `data/boston_sleep_neighborhoods.csv` | 195 | Boston tracts from the 2022 file, each labeled with its neighborhood |
| `data/census_tracts_boston_2020_geojson.json` | 207 | City of Boston 2020 census tract shapes ([Analyze Boston](https://data.boston.gov/dataset/2020-census-tracts-in-boston)) |
| `data/boston_neighborhood_boundaries_approximated_by_2020_census_tracts_geojson.json` | 24 | City of Boston neighborhood boundaries ([Analyze Boston](https://data.boston.gov/dataset/boston-neighborhood-boundaries-approximated-by-2020-census-tracts)) |

**Survey years.** The "2025 release" uses 2022 survey data for short sleep and 2023 survey data for the other measures, because CDC only asks the sleep question every other year. The "2020 release" uses mostly 2018 survey data. Charts label these years as 2018 and 2022.

**Raw files not included.** The original nationwide PLACES downloads are too large for GitHub. To rebuild the cleaned files, download "PLACES: Census Tract Data (GIS Friendly Format)" for the 2020 and 2025 releases from [data.cdc.gov](https://data.cdc.gov).

### Cleaning steps

- Filtered the national files to Massachusetts by state abbreviation, not county name, since several states have a Suffolk County.
- Kept short sleep and the chronic condition measures, dropped confidence intervals, and renamed columns to readable names.
- Split the `Geolocation` point into `Latitude` and `Longitude`.
- Stacked the 2018 and 2022 data with a `Year` column, keeping only measures present in both years.
- Kept Boston tracts by matching tract IDs to the City of Boston tract file, then labeled each tract with its neighborhood using a spatial join of tract center points to neighborhood boundaries.

## Repository layout

| Folder or file | Contents |
|---|---|
| `index.html`, `style.css` | The project website (served by GitHub Pages) |
| `data/` | Cleaned data and Boston GeoJSON files |
| `python/` | Cleaning, Altair, and Matplotlib visualization notebooks, plus `theme.py` for shared colors |
| `charts/` | Exported chart HTML files and the Tableau embed code |
| `correlationheatmap/` | Correlation heatmap notebook and its exported HTML |
| `d3/` | JavaScript files for the website |
| `docs/` | Design explanation and peer review response |

## Running the code

1. Install the Python packages:
   ```
   pip install pandas altair matplotlib geopandas
   ```
2. Open the notebooks in `python/` and run them from that folder. They load data with paths like `../data/ma_sleep_disease_scatterplot.csv`. If you get a `FileNotFoundError`, restart the kernel so it runs from the notebook's folder.
3. Each notebook saves its chart as an HTML file, which the website embeds.

To view the website locally, open `index.html` in a browser.

## Team

| Member | Contributions |
|---|---|
| Koby Onugu | Data cleaning (Massachusetts, 2018–2022, and Boston files), Visualization 1 (scatterplot), Visualization 5 (Tableau Boston map) |
| Menghistab Gebreysus | Visualization 2 (change over time), Visualization 3 (county box plot), website setup |
| Kayla Tabalon | Visualization 4 (correlation heatmap), project writing |

## Key findings

- Tracts with more short sleep tend to have higher rates of obesity, asthma, diabetes, COPD, and stroke, but not arthritis, high cholesterol, or cancer.
- Short sleep varies between counties and even more within them. In 2022, county medians ranged from about 30% in Barnstable to 37% in Hampden, and Suffolk County tracts spanned more than 20 points.
- Between 2018 and 2022, statewide short sleep fell about 1.3 percentage points while nearly every chronic condition rose.
- In Boston, the highest rates of short sleep and chronic disease cluster in south-central neighborhoods such as Roxbury, Dorchester, and Mattapan.

**Limitations.** PLACES values are modeled estimates for places, not people. These results show where short sleep and chronic disease overlap, not that one causes the other. Census tract boundaries changed in 2020, so the time comparison is made at the county and statewide level.

## References

- CDC. [PLACES: Local Data for Better Health](https://www.cdc.gov/places/).
- Holliday, E. G., Magee, C. A., Kritharides, L., Banks, E., & Attia, J. (2013). Short sleep duration is associated with risk of future diabetes but not cardiovascular disease: A prospective study and meta-analysis. *PLoS ONE, 8*(11), e82305. https://doi.org/10.1371/journal.pone.0082305
- Liu, Y., Wheaton, A. G., Chapman, D. P., Cunningham, T. J., Lu, H., & Croft, J. B. (2016). Prevalence of healthy sleep duration among adults — United States, 2014. *MMWR, 65*(6), 137–141. https://doi.org/10.15585/mmwr.mm6506a1
- City of Boston. [Analyze Boston](https://data.boston.gov/) open data portal.
## Requirements checklist

- [ ] 5+ visualizations, all different chart types
- [ ] 3+ made with Altair
- [ ] 1+ made with D3
- [ ] 1+ map (our data is geospatial)
- [ ] Mix of static and interactive
- [ ] 3+ different kinds of interaction
- [ ] Every chart: title, axis labels, legend, takeaway paragraph
- [ ] 3+ charts with customized color/shape/layout
- [ ] Intro, data section, 2+ reference links, findings summary
- [ ] Word doc: design explanation per chart + peer review response
- [ ] Site published on GitHub Pages
