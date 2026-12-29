# Parkway Cinema Barnsley screen

A schedule display for a TV. Listings update three times a day without anyone touching it.

## Set up
1. Settings, Actions, General, Workflow permissions: choose "Read and write".
2. Actions, "Update listings", Run workflow.
3. Settings, Pages: deploy from the `main` branch.

## Control panel
Open `admin.html` on the screen's web address to change the message, look, timings and scores.

## settings.json
- `logo`: `purple` or `lilac`
- `theme`: `red`, `ivory`, `letterboard`, `lilac` or `foyer`
- `new_days`: how long the NEW badge stays
- `linger_minutes`: how long "Starting now" pulses
- `ad_minutes`, `no_advert_keywords`: advert time added to end times
- `formats`: force a badge, e.g. `{"Dune": "70mm"}`
- `hidden_films`: titles to hide
- `description_seconds`, `coming_up_days`

## If it ever stops
GitHub emails the repository owner when an update fails. The screen keeps showing the last good
listings and says "listings may be out of date" after three days. The usual cause would be
Parkway changing their website, which needs `scraper/scrape.py` updating.
