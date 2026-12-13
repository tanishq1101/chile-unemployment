import json
import tempfile
import unittest
from datetime import date
from pathlib import Path
from unittest.mock import patch

from scripts import update_ine as ine

PUBLISHED = date(2026, 12, 30)
PRESS = ("https://www.ine.gob.cl/sala-de-prensa/prensa/general/noticia/"
         "2026/12/30/la-tasa-de-desocupaci%C3%B3n-nacional-fue-9-6")
BULLETIN = (338, "https://www.ine.gob.cl/docs/nacional/ene-nacional-338.pdf")
NOTE = (56, "https://www.ine.gob.cl/docs/notas-estadisticas/2026/nota-estadistica-56.pdf")
PORTAL = f'<a href="{PRESS}">National release</a>'
ARTICLE = f'<a href="{BULLETIN[1]}">Bulletin</a><a href="{NOTE[1]}">Note</a>'


def synthetic_note(regions=ine.REGIONS):
    # INE's layout has two period rows for each sex grouping, with
    # three columns per measure (lower bound, estimate, upper bound).
    measures = (
        "999,00 1.000,00 1.001,00 895,00 900,00 905,00 "
        "92,50 96,00* 99,50 199,00 200,00 201,00 "
        "8,1 9,6 11,1 61,0 62,0 63,0 55,0 56,0 57,0 26,0 27,0 28,0"
    )
    rows = "\n".join(f"{group}\nSON 2025 {measures}\nSON 2026 {measures}"
                     for group in ("Ambos sexos", "Hombres", "Mujeres"))
    return "Edición n◦ 56 / 30 diciembre 2026" + "".join(
        f"\fPrincipales indicadores con intervalo de confianza, {region}\n"
        f"Trimestre septiembre-noviembre 2026\n{rows}"
        for region in ("total nacional", *(f"Región de {r}" for r in regions))
    )


class RefreshTest(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.path = Path(temporary.name) / "published.json"
        self.original = ine.DATA.read_bytes()
        self.path.write_bytes(self.original)

    def test_discovers_newest_official_link_and_ignores_external_links(self):
        html = PORTAL + PORTAL.replace("www.ine.gob.cl", "untrusted.example").replace(
            "2026/12/30", "2027/01/30"
        )
        self.assertEqual(ine.find_release(html), (PUBLISHED, PRESS))
        self.assertEqual(ine.release_documents(ARTICLE, PRESS), [BULLETIN, NOTE])

    def test_complete_new_release_replaces_data_atomically(self):
        with patch.object(ine, "download", side_effect=[PORTAL.encode(), ARTICLE.encode(), b"pdf"]), \
             patch.object(ine, "pdf_text", return_value=synthetic_note()), \
             patch.object(ine, "datetime") as clock:
            clock.now.return_value.date.return_value = PUBLISHED
            ine.update(self.path)
        result = json.loads(self.path.read_text())
        self.assertEqual(result["release"]["period"], "Sep–Nov 2026|Sep–Nov 2026")
        self.assertEqual(result["release"]["published"], "2026-12-30")
        self.assertEqual(result["release"]["national"]["unemploymentRate"], 9.6)
        self.assertEqual(result["regional"]["rates"], [[9.6] * 16, [9.6] * 16])
        self.assertEqual(result["trend"]["national"][-2:], [10, 9.6])
        self.assertEqual(result["regional"]["noteUrl"], NOTE[1])

    def test_download_failure_keeps_previous_release_byte_for_byte(self):
        with patch.object(ine, "download", side_effect=OSError("offline")):
            with self.assertRaises(OSError):
                ine.update(self.path)
        self.assertEqual(self.path.read_bytes(), self.original)

    def test_missing_article_links_fall_back_to_a_dated_official_note(self):
        with patch.object(ine, "download", return_value=b"<html></html>"):
            bulletin, note = ine.locate_documents(
                json.loads(self.original), PUBLISHED, PRESS
            )
        self.assertEqual(bulletin, (338, PRESS))
        self.assertEqual(note[0], 56)
        self.assertTrue(note[1].endswith('/2026/nota-estadistica-56.pdf'))
        with self.assertRaisesRegex(ValueError, "Publication dates differ"):
            ine.parse_note(synthetic_note(), date(2026, 12, 29), 56)

    def test_partial_note_keeps_previous_release_byte_for_byte(self):
        with patch.object(ine, "download", side_effect=[PORTAL.encode(), ARTICLE.encode(), b"pdf"]), \
             patch.object(ine, "pdf_text", return_value=synthetic_note(ine.REGIONS[:-1])), \
             patch.object(ine, "datetime") as clock:
            clock.now.return_value.date.return_value = PUBLISHED
            with self.assertRaisesRegex(ValueError, "complete set of 16"):
                ine.update(self.path)
        self.assertEqual(self.path.read_bytes(), self.original)
