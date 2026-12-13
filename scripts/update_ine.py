"""Update the dashboard from INE's public national ENE press release and note."""
import argparse
import hashlib
import json
import os
import re
import subprocess
import tempfile
import unicodedata
from datetime import date, datetime
from decimal import Decimal
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from zoneinfo import ZoneInfo

HOST = "www.ine.gob.cl"
PORTAL = f"https://{HOST}/estadisticas-por-tema/mercado-laboral/ocupacion-y-desocupacion"
DATA = Path(__file__).resolve().parents[1] / "src" / "ine-release.json"
SPANISH = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split()
EN_SHORT = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()
ES_SHORT = "Ene Feb Mar Abr May Jun Jul Ago Sep Oct Nov Dic".split()
REGIONS = (
    "arica y parinacota", "tarapaca", "antofagasta", "atacama", "coquimbo",
    "valparaiso", "metropolitana", "o'higgins", "maule", "nuble", "biobio",
    "la araucania", "los rios", "los lagos", "aysen", "magallanes",
)
NUMBER = r"-?\d+(?:\.\d{3})*,\d+"


def simple(text):
    normal = unicodedata.normalize("NFKD", text.lower().replace("’", "'"))
    return "".join(c for c in normal if not unicodedata.combining(c))


class Links(HTMLParser):
    def __init__(self, html, base):
        super().__init__()
        self.urls = []
        self.base = base
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        if tag != "a":
            return
        href = dict(attrs).get("href")
        if not href:
            return
        url = urlsplit(urljoin(self.base, href))
        if url.scheme == "https" and url.netloc == HOST:
            self.urls.append(url._replace(fragment="").geturl())


def find_release(html):
    releases = {}
    for url in Links(html, PORTAL).urls:
        match = re.search(
            r"/noticia/(\d{4})/(\d{2})/(\d{2})/la-tasa-de-desocupacion-nacional-",
            simple(unquote(urlsplit(url).path)),
        )
        if match:
            published = date(*map(int, match.groups()))
            releases[published] = url
    if not releases:
        raise ValueError("No national ENE press release found on the INE portal")
    latest = max(releases)
    return latest, releases[latest]


def release_documents(html, press_url):
    paths = {
        "bulletin": r"/ene-nacional-(\d+)(?:\.pdf)?$",
        "note": r"/nota-estadistica-(\d+)(?:\.pdf)?$",
    }
    links = Links(html, press_url).urls
    result = []
    for label, pattern in paths.items():
        candidates = {}
        for url in links:
            match = re.search(pattern, unquote(urlsplit(url).path), re.I)
            if match:
                candidates[int(match[1])] = url
        if len(candidates) != 1:
            raise ValueError(f"Expected one INE {label} link on the national press release")
        result.append(next(iter(candidates.items())))
    return result


def locate_documents(previous, published, press_url):
    current = previous["release"]
    regional = previous["regional"]
    if published.isoformat() == current["published"]:
        return (current["bulletinNumber"], current["bulletinUrl"]), (
            regional["noteNumber"], regional["noteUrl"]
        )
    try:
        return release_documents(download(press_url, 2_000_000).decode("utf-8"), press_url)
    except ValueError:
        # INE announcements occasionally omit the PDF links from the HTML.
        # The note's edition and release date must still match before publishing.
        last = date.fromisoformat(current["published"])
        advance = period_index(published.year, published.month) - period_index(last.year, last.month)
        if advance < 1:
            raise
        number = regional["noteNumber"] + advance
        base = regional["noteUrl"].split("/notas-estadisticas/")[0]
        note_url = f"{base}/notas-estadisticas/{published.year}/nota-estadistica-{number}.pdf"
        print(f"Checking INE note {number} against the announcement date")
        return (current["bulletinNumber"] + advance, press_url), (number, note_url)


def download(url, max_bytes=16_000_000):
    return subprocess.run(
        ["curl", "--fail", "--silent", "--show-error",
         "--proto", "=https", "--connect-timeout", "12", "--max-time", "100",
         "--retry", "2", "--retry-all-errors", "--max-filesize", str(max_bytes), url],
        capture_output=True, check=True, timeout=320,
    ).stdout


def pdf_text(pdf):
    if not pdf.startswith(b"%PDF-"):
        raise ValueError("INE returned a response other than a PDF")
    result = subprocess.run(
        ["pdftotext", "-layout", "-", "-"], input=pdf, capture_output=True,
        check=True, timeout=30,
    )
    return result.stdout.decode("utf-8")


def period_index(year, month):
    return year * 12 + month - 1


def month_parts(index):
    year, month = divmod(index, 12)
    return year, month + 1


def month_id(index):
    year, month = month_parts(index)
    return f"{year:04d}-{month:02d}"


def month_index(value):
    return period_index(*map(int, value.split("-")))


def period_label(index):
    year, end = month_parts(index)
    start = month_parts(index - 2)[1]
    return (f"{EN_SHORT[start - 1]}–{EN_SHORT[end - 1]} {year}|"
            f"{ES_SHORT[start - 1]}–{ES_SHORT[end - 1]} {year}")


def parse_note(text, published, note_number):
    content = simple(text)
    issue = re.search(r"edicion\s+n\D{0,6}(\d+)\s*/\s*(\d+)\s+([a-z]+)\s+(\d{4})", content)
    if not issue or int(issue[1]) != note_number:
        raise ValueError("Statistical note edition does not match its INE link")
    issue_date = date(int(issue[4]), SPANISH.index(issue[3]) + 1, int(issue[2]))
    if issue_date != published:
        raise ValueError("Publication dates differ between the press release and statistical note")

    tables = {}
    end_month = None
    for page in content.split("\f"):
        heading = re.search(r"principales indicadores con intervalo de confianza, ([^\n]+)", page)
        if not heading or "provincial" in heading[1]:
            continue
        name = re.sub(r"^region (?:de |del )?", "", heading[1].strip())
        # The official Magallanes heading can include the full region name.
        if name.startswith("magallanes"):
            name = "magallanes"
        if name != "total nacional" and name not in REGIONS:
            continue
        period = re.search(r"trimestre\s+([a-z]+)\s*[-–]\s*([a-z]+)\s+(\d{4})", page)
        if not period:
            raise ValueError(f"Missing rolling period for {name}")
        index = period_index(int(period[3]), SPANISH.index(period[2]) + 1)
        if SPANISH[month_parts(index - 2)[1] - 1] != period[1]:
            raise ValueError(f"Invalid three-month period for {name}")
        if end_month is not None and end_month != index:
            raise ValueError("INE national and regional periods differ")
        end_month = index

        # Split by sex before reading the two reference rows. These tables
        # have eight groups of three columns (lower, estimate, upper).
        # Footnote asterisks do not change the column positions.
        groups = re.split(r"^\s*(ambos sexos|hombres|mujeres)\s*$", page, flags=re.M)
        expected_year = month_parts(index)[0]
        values = {}
        for group, block in zip(groups[1::2], groups[2::2]):
            rows = {}
            for row in re.finditer(r"^\s*([a-z]{3})\s+(\d{4})[ \t]+([^\n]+)", block, re.M):
                cells = row[3].replace("*", "").split()
                if len(cells) != 24 or any(not re.fullmatch(NUMBER, cell) for cell in cells):
                    raise ValueError(f"Unexpected INE summary columns for {name}, {group}")
                row_values = [Decimal(cell.replace(".", "").replace(",", ".")) for cell in cells]
                for col in range(0, len(row_values), 3):
                    lower, estimate, upper = row_values[col:col + 3]
                    if not lower <= estimate <= upper or estimate < 0 or (col >= 12 and estimate > 100):
                        raise ValueError(f"Invalid estimate for {name}, {group}")
                if int(row[2]) in rows:
                    raise ValueError(f"Duplicate year for {name}, {group}")
                rows[int(row[2])] = (row[1], row_values)
            if set(rows) != {expected_year - 1, expected_year} or rows[expected_year - 1][0] != rows[expected_year][0]:
                raise ValueError(f"Missing or mismatched comparison rows for {name}, {group}")
            values[group] = [rows[year][1] for year in (expected_year - 1, expected_year)]
        if name in tables or set(values) != {"ambos sexos", "hombres", "mujeres"}:
            raise ValueError(f"Incomplete or repeated table for {name}")
        tables[name] = values

    if set(tables) != {"total nacional", *REGIONS}:
        raise ValueError("Expected national data and a complete set of 16 regional tables")
    return end_month, tables


def released_dataset(previous, published, bulletin, note, pdf):
    index, tables = parse_note(pdf_text(pdf), published, note[0])
    release = previous["release"]
    current_index = month_index(previous["trend"]["firstEndMonth"]) + 12
    if index < current_index or published.isoformat() < release["published"]:
        raise ValueError("The INE source is older than the release already on the dashboard")
    if index >= period_index(published.year, published.month):
        raise ValueError("The reporting period must end before the publication month")
    prior, latest = tables["total nacional"]["ambos sexos"]
    regional = [
        [float(tables[name]["ambos sexos"][i][13]) for name in REGIONS]
        for i in range(2)
    ]
    if index == current_index:
        if (published.isoformat() != release["published"] or
            bulletin[0] != release["bulletinNumber"] or note[0] != previous["regional"]["noteNumber"] or
            float(latest[13]) != release["national"]["unemploymentRate"] or
            regional != previous["regional"]["rates"]):
            raise ValueError("The current official note does not match the verified dashboard data")
        # A digest records the actual document that passed validation.
        return {**previous, "verifiedNoteSha256": hashlib.sha256(pdf).hexdigest()}

    if bulletin[0] <= release["bulletinNumber"] or note[0] <= previous["regional"]["noteNumber"]:
        raise ValueError("The new period needs a newer national bulletin and regional note")
    if prior[7] <= 0:
        raise ValueError("Missing previous-year national unemployment count")
    end_label = period_label(index)
    trend = {"firstEndMonth": month_id(index - 12)}
    old_first = current_index - 12
    for key, group in (("national", "ambos sexos"), ("women", "mujeres"), ("men", "hombres")):
        old = previous["trend"][key]
        points = [old[i - old_first] if old_first <= i <= current_index else None
                  for i in range(index - 12, index + 1)]
        first, last = tables["total nacional"][group]
        points[0], points[-1] = float(first[13]), float(last[13])
        trend[key] = points

    return {
        "release": {
            "bulletinNumber": bulletin[0], "bulletinUrl": bulletin[1],
            "published": published.isoformat(), "period": end_label,
            "national": {
                "unemploymentRate": float(latest[13]),
                "unemploymentChangePp": float(latest[13] - prior[13]),
                "unemployed": int(latest[7] * 1000),
                "unemployedChangePercent": round(float((latest[7] / prior[7] - 1) * 100), 1),
                "informalEmploymentRate": float(latest[22]),
                "informalEmploymentChangePp": float(latest[22] - prior[22]),
                "participationRate": float(latest[16]),
                "participationChangePp": float(latest[16] - prior[16]),
                "employmentRate": float(latest[19]),
            },
        },
        "regional": {
            "noteNumber": note[0], "noteUrl": note[1],
            "periods": [period_label(index - 12), end_label], "rates": regional,
        },
        "trend": trend,
        "verifiedNoteSha256": hashlib.sha256(pdf).hexdigest(),
    }


def update(path, *, check_only=False):
    previous = json.loads(path.read_text())
    published, press_url = find_release(download(PORTAL, 2_000_000).decode("utf-8"))
    today = datetime.now(ZoneInfo("America/Santiago")).date()
    if published > today or published.isoformat() < previous["release"]["published"]:
        raise ValueError(f"The discovered INE publication date is unexpected: {published}")
    if published.isoformat() == previous["release"]["published"] and previous.get("verifiedNoteSha256"):
        print(f"Already verified: {published}")
        return
    bulletin, note = locate_documents(previous, published, press_url)
    candidate = released_dataset(previous, published, bulletin, note, download(note[1] + ("&" if "?" in note[1] else "?") + "download=1"))
    if candidate == previous or check_only:
        print(f"Validated INE release: {published}")
        return
    with tempfile.NamedTemporaryFile(mode="w", dir=path.parent, delete=False) as output:
        try:
            json.dump(candidate, output, indent=2, ensure_ascii=False)
            output.write("\n")
            output.close()
            os.replace(output.name, path)
        finally:
            Path(output.name).unlink(missing_ok=True)
    print(f"Verified INE release: {published}")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--check-only", action="store_true")
    args = cli.parse_args()
    try:
        update(DATA, check_only=args.check_only)
    except (OSError, ValueError, subprocess.SubprocessError) as error:
        details = error.stderr.decode(errors="replace").strip() if getattr(error, "stderr", None) else str(error)
        cli.exit(1, f"INE refresh failed. The last verified release was kept. {details}\n")
