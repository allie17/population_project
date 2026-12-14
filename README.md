# Smoking and China’s population

An interactive population pyramid for China. Compare constant age- and sex-specific smoking rates with permanent cessation at ages 30, 45 and 60. The main series spans 2020–2100. The optional 2101–2126 series is a separate extrapolation.

**Open the explorer** by downloading the [repository ZIP](https://github.com/allie17/population_project/archive/refs/heads/main.zip), extracting it and opening `index.html`. It runs locally without a server, tracking or network requests. To serve it as a static website, publish the repository root with GitHub Pages. The site includes a data table and CSV export.

## Comparing the UN reference

Select **Population** and **Show only UN** for the original UN-based midyear pyramid. Check any other layer to overlay it. The dashed **UN default** outline follows the same age and sex counts as **Current rates**. The latter adds modeled smoking outcomes. Subtracting smoking deaths again would double count mortality already present in the [all-cause mortality assumptions](https://population.un.org/wpp/assets/Files/WPP2024_Methodology.pdf#page=55). Population differences are visible in **Extra alive**.

Each measure uses a fixed axis across years. The UN layer covers population only through 2100. Its CSV rows leave smoking and policy fields blank. The UN change compares the preceding year, while policy changes use the same year’s current-rates population.

## How to interpret the estimates

The UN medium projection is the reference population. The model assigns fixed smoking prevalence to that population and changes only survival in the cessation scenarios. This is a conditional comparison. The UN does not assume the smoking rates specified here.

Starting in 2027, each annual cohort reaching the selected age becomes eligible. Older cohorts are unchanged. At full coverage, everyone who would smoke from that age onward instead remains smoke-free, including would-be later starters. Partial coverage scales the intervention proportionally. This is an ambitious policy boundary, not an estimate of compliance with advice. The site lets you turn off the extrapolation of mortality risks beyond age 79.

The annual excess deaths and incident strokes may overlap. Never sum these outcomes or add up the people alive across years. The additional population in a given year includes only those still alive. See Methods in the explorer for the equations, assumptions and research links.

## Reproduce the results

- `input.js` contains midyear population and central death rates, interleaved male then female by single age from 0 to 100+, and 2100 fertility parameters.
- `model.js` implements the prevalence calibration, cohort simulation and extension. The browser runs it directly.
- To regenerate the input, run `python extract.py` with Python 3, pandas and pyreadr in a fresh directory. This downloads the annual WPP 2024 R datasets.
- Run `cat input.js model.js verify.js > check.cjs && node check.cjs` to test calibration, baseline invariance, partial coverage, valid counts and population reconciliation, and to produce the results as JSON.

## Attribution

Population and mortality data adapted from United Nations, DESA, Population Division, [World Population Prospects 2024](https://population.un.org/wpp/), via [PPgp/wpp2024](https://github.com/PPgp/wpp2024), [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/). The cessation scenarios and post-2100 extension are independent calculations. [PopulationPyramid.net](https://www.populationpyramid.net/china/2094/) provided the visual reference and a check on the total.

Smoking and health inputs come from [China CDC](https://doi.org/10.46234/ccdcw2025.124), [Deng et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC11418542/), [Chen et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC4691901/), [Thomson et al.](https://jamanetwork.com/journals/jamanetworkopen/fullarticle/2797597), [Wang et al.](https://www.ccmu.edu.cn/gppub/web14/site/attach/0/170509113844686.pdf#page=22), [Kelly et al.](https://pubmed.ncbi.nlm.nih.gov/18323480/) and [WHO](https://www.who.int/news-room/questions-and-answers/item/tobacco-health-benefits-of-smoking-cessation). [Doll et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC437139/) provide independent life-expectancy context.
