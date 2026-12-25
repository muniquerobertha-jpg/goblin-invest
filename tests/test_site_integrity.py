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


    def test_simulator_controls_are_wired_to_live_calculation(self):
        simulator = (ROOT / "static/simulator.js").read_text(encoding="utf-8")
        for control in ("simInitial", "simMonthly", "simYears", "simRate"):
            self.assertIn(f'id="{control}"', self.html)
            self.assertIn(control, simulator)
        self.assertIn("const fields=['simInitial','simMonthly','simYears','simRate'];", simulator)
        self.assertIn("fields.forEach(id=>$(id).addEventListener('input',update));", simulator)
        for control in ("simSaveScenario", "simAskLina", "simScenarios", "simFutureValue"):
            self.assertIn(f'id="{control}"', self.html)
            self.assertIn(control, simulator)
        for preset in ("cautious", "middle", "growth"):
            self.assertIn(f'data-sim-preset="{preset}"', self.html)
            self.assertIn(preset, simulator)

    def test_event_lab_exposes_and_handles_all_demo_scenarios(self):
        events = ("deposit", "withdraw", "market", "fee", "duplicate", "mismatch", "outorder", "network")
        for event in events:
            self.assertIn(f'data-lab-event="{event}"', self.html)
            self.assertIn(f"{event}:", self.lab)
        for element_id in ("labBalance", "labReceived", "labApplied", "labDuplicates",
                           "labPending", "labDecisionTitle", "labDecisionText",
                           "labTimeline", "labReset", "labAuditSearch"):
            self.assertIn(f'id="{element_id}"', self.html)
            self.assertIn(element_id, self.lab)

    def test_record_and_market_detail_dialogs_have_close_and_audit_controls(self):
        for element_id in ("recordDetailModal", "recordDetailClose", "recordDetailCopy",
                           "recordDetailMonthLink", "recordAuditTimeline",
                           "marketDetailModal", "marketDetailClose", "marketDetailCopy"):
            self.assertIn(f'id="{element_id}"', self.html)
        for dialog_id in ("recordDetailModal", "marketDetailModal", "summaryModal"):
            start = self.html.index(f'id="{dialog_id}"')
            fragment = self.html[start:start + 1800]
            self.assertIn('role="dialog"', fragment)
            self.assertIn('aria-modal="true"', fragment)

    def test_download_and_month_navigation_controls_are_connected(self):
        for element_id in ("downloadCsv", "downloadPdf", "previousMonth", "nextMonth",
                           "monthSelect", "recordRows", "monthEvidence"):
            self.assertIn(f'id="{element_id}"', self.html)
        for handler in ("downloadCsv", "downloadPdf", "previousMonth", "nextMonth",
                        "recordRows", "monthEvidence"):
            self.assertIn(handler, self.js)

    def test_event_audit_timeline_keeps_immutable_state_snapshots(self):
        self.assertIn("function addLog(e){timeline.unshift({...e});", self.lab)


    def test_responsive_layout_has_mobile_breakpoints_for_core_sections(self):
        for stylesheet in (self.css, (ROOT / "static/simulator.css").read_text(encoding="utf-8"),
                           (ROOT / "static/refinement.css").read_text(encoding="utf-8")):
            self.assertIn("@media(max-width:760px)", stylesheet)
        self.assertIn(".simulator-layout{grid-template-columns:1fr}", (ROOT / "static/simulator.css").read_text(encoding="utf-8"))
        self.assertIn(".product-hero{grid-template-columns:minmax(0,1fr)", (ROOT / "static/refinement.css").read_text(encoding="utf-8"))
        self.assertIn(".table-scroll", self.css)
        self.assertIn("overflow-x:auto", self.css)

    def test_simulator_range_controls_have_associated_labels(self):
        for control in ("simInitial", "simMonthly", "simYears", "simRate"):
            self.assertRegex(self.html, rf'<label for="{control}">[^<]+</label>')
            self.assertRegex(self.html, rf'<input id="{control}" type="range"')

    def test_search_controls_have_accessible_names(self):
        self.assertIn('<label>Buscar mês <input id="monthSearch"', self.html)
        self.assertIn('<label>Buscar registro <input id="recordsSearch"', self.html)
        self.assertIn('class="sr-only">Buscar evento por ID ou descrição</span><input id="labAuditSearch"', self.html)

    def test_profile_switch_updates_all_profile_dependent_views(self):
        self.assertIn('document.querySelectorAll(\'.investor-card\').forEach((b,j)=>b.setAttribute(\'aria-pressed\',String(i===j)))', self.js)
        self.assertIn('renderMetrics(p);renderChart(p);', self.js)
        self.assertIn('renderTable(p);renderRecords(p);', self.js)
        self.assertIn('renderComparisonBars()', self.js)
        self.assertIn('selectInvestor(i)', self.js)

    def test_month_navigation_keeps_summary_chart_and_controls_in_sync(self):
        self.assertIn('function moveMonth(delta)', self.js)
        self.assertIn('renderMonth(DATA.investors[selected],next);syncMonthNavigation();', self.js)
        self.assertIn("point.classList.toggle('is-selected',Number(point.dataset.month)===i)", self.js)
        self.assertIn("point.setAttribute('aria-pressed',String(Number(point.dataset.month)===i))", self.js)
        self.assertIn("prev.disabled=index<=0;next.disabled=index>=last;", self.js)
        self.assertIn("renderMonth(p,Number(e.target.value))", self.js)

if __name__ == "__main__":
    unittest.main()
