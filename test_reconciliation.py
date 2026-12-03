import csv, json, unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def ids_are_valid(rows):
 ids=[r['id'] for r in rows]
 return len(ids)==len(set(ids))
class TestGoblinInvest(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.data=json.loads((ROOT/'data/dados.json').read_text(encoding='utf-8'))
  with (ROOT/'data/movimentos.csv').open(encoding='utf-8-sig',newline='') as f: cls.moves=list(csv.DictReader(f))
  with (ROOT/'data/gabarito_mensal.csv').open(encoding='utf-8-sig',newline='') as f: cls.key=list(csv.DictReader(f))
 def test_three_investors_and_twelve_months(self):
  self.assertEqual(len(self.data['investors']),3)
  self.assertTrue(all(len(p['monthly'])==12 for p in self.data['investors']))
 def test_monthly_reconciliation(self):
  for p in self.data['investors']:
   for m in p['monthly']:
    calc=m['opening']+m['contributions']-m['withdrawals']+m['asset_effect']+m['fx_effect']-m['fees']
    self.assertAlmostEqual(calc,m['closing'],places=2)
 def test_month_without_cash_movements_exists(self):
  hold=next(p for p in self.data['investors'] if p['id']=='INV-002')
  self.assertEqual(hold['monthly'][5]['contributions'],0)
  self.assertEqual(hold['monthly'][5]['withdrawals'],0)
  self.assertEqual(hold['monthly'][5]['fees'],0)
 def test_unique_evidence_ids(self):
  ids=[r['id'] for r in self.moves]
  self.assertEqual(len(ids),len(set(ids)))
  for p in self.data['investors']:
   for m in p['monthly']:
    for rid in m['evidence']: self.assertIn(rid,ids)
 def test_gabarito_has_all_months(self):
  self.assertEqual(len(self.key),36)
 def test_missing_or_duplicate_movement_is_detectable(self):
  ids=[r['id'] for r in self.moves]
  duplicated=self.moves+[dict(self.moves[0])]
  self.assertFalse(ids_are_valid(duplicated))
  self.assertTrue(ids_are_valid(self.moves))
  missing=ids[1:]
  self.assertNotIn(ids[0],missing)
if __name__=='__main__': unittest.main()
