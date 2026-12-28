# UK Economic Pulse

A small business-facing dashboard for tracking UK GDP growth, consumer price inflation and unemployment.

## Try it

Open index.html in a modern browser. The page requests public indicator data from the World Bank API. No account or API key is needed.

## What it does

- Loads three UK annual economic indicators from the World Bank API.
- Shows the latest available observation and its change from the preceding year.
- Draws a selectable five- or ten-year trend and a recent-observations table.
- Explains the comparison in plain language, while avoiding causal or predictive claims.
- Shows when a source observation is missing and gives a refresh action.

## Data sources

The dashboard uses the World Bank Indicators API:

- GDP growth (annual %), indicator NY.GDP.MKTP.KD.ZG
- Inflation, consumer prices (annual %), indicator FP.CPI.TOTL.ZG
- Unemployment, total (% of labour force), indicator SL.UEM.TOTL.ZS

The API returns annual values and the indicators can be revised. “Latest” means the latest non-null year returned by the source, not a live economic reading. The page displays the observation year and does not fill missing values.

## Prototype limits

This is a portfolio prototype, not an economic forecasting or investment tool. The year-on-year movement is descriptive only. It does not establish why an indicator changed, predict future conditions, or recommend a business decision. API availability and browser cross-origin access depend on the source and the network.

## Product thinking

A finance or operations team could use a view like this as a starting point for planning conversations. A production version would add other indicators, preserve historical snapshots and revisions, clarify regional or sector exposure, and let users configure the metrics relevant to their business.
