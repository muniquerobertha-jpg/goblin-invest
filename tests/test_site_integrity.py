import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

class TestSiteIntegrity(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = (ROOT / "index.html").read_text(encoding="utf-8")
        cls.js = (ROOT / "static/app.js").read_text(encoding="utf-8")
        cls.css = (ROOT / "static/style.css").read_text(encoding="utf-8")
        cls.lab = (ROOT / "static/lab.js").read_text(encoding="utf-8")

    def test_all_internal_navigation_targets_exist(self):
        targets = set(re.findall(r'href="#([^"]+)"', self.html))
        ids = set(re.findall(r'\bid="([^"]+)"', self.html))
        self.assertTrue(targets)
        self.assertFalse(targets - ids, f"Links sem destino: {sorted(targets - ids)}")

    def test_local_assets_referenced_by_html_exist(self):
        assets = re.findall(r'(?:src|href)="((?:static|data)/[^"]+)"', self.html)
        missing = [asset for asset in assets if not (ROOT / asset).is_file()]
        self.assertFalse(missing, f"Arquivos ausentes: {missing}")

    def test_lina_is_not_embedded_in_welcome_screen(self):
        start = self.html.index('id="welcomeScreen"')
        end = self.html.index('<header class="topbar">', start)
        welcome = self.html[start:end]
        self.assertNotIn("lina/", welcome)

    def test_lina_uses_stable_portrait_in_launcher_and_panel(self):
        self.assertIn('id="guideAvatar" src="static/lina/rosto.webp"', self.html)
        self.assertIn('id="guidePanelAvatar" src="static/lina/rosto.webp"', self.html)

    def test_lina_does_not_open_automatically_after_welcome(self):
        start = self.js.index("function initWelcomeScreen")
        end = self.js.index("\nconst money", start)
        welcome_init = self.js[start:end]
        self.assertNotIn("setGuideMessage(", welcome_init)
        self.assertNotIn("startLinaTour(", welcome_init)

    def test_contextual_reading_is_not_a_second_lina_avatar(self):
        self.assertIn('id="monthInsight"', self.html)
        self.assertIn('id="monthInsightMessage"', self.html)
        self.assertNotIn('id="linaInlineInsight"', self.html)
        self.assertNotIn("linaInlineInsight", self.js)

    def test_accessible_focus_and_reduced_motion_styles_exist(self):
        self.assertIn(":focus-visible", self.css)
        self.assertIn("prefers-reduced-motion", self.css)

if __name__ == "__main__":
    unittest.main()
