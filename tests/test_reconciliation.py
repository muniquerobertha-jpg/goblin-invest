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

 def test_monthly_sequence_is_continuous(self):
  for profile in self.data['investors']:
   months=profile['monthly']
   self.assertEqual([m['month'] for m in months],sorted(m['month'] for m in months))
   for previous,current in zip(months,months[1:]):
    self.assertAlmostEqual(previous['closing'],current['opening'],places=2)
 def test_gabarito_matches_application_data(self):
  expected={(r['perfil'],r['mes']):r for r in self.key}
  for profile in self.data['investors']:
   for month in profile['monthly']:
    row=expected[(profile['id'],month['month'])]
    pairs=[('opening','saldo_inicial'),('contributions','aportes'),('withdrawals','resgates'),('asset_effect','efeito_ativo'),('fx_effect','efeito_cambio'),('fees','custos'),('net_result','resultado_liquido'),('closing','saldo_final')]
    for app_field,key_field in pairs:
     self.assertAlmostEqual(month[app_field],float(row[key_field]),places=2)
 def test_cash_movements_match_monthly_totals(self):
  for profile in self.data['investors']:
   for month in profile['monthly']:
    records=[r for r in self.moves if r['perfil']==profile['id'] and r['data'][:7]==month['month']]
    totals={
     'contributions':sum(float(r['valor_brl']) for r in records if r['tipo']=='aporte'),
     'withdrawals':sum(float(r['valor_brl']) for r in records if r['tipo']=='resgate'),
     'fees':sum(float(r['tarifa']) for r in records if r['tipo']=='taxa')
    }
    for field,value in totals.items():
     self.assertAlmostEqual(month[field],value,places=2)
 def test_market_evidence_ids_exist(self):
  with (ROOT/'data/mercado.csv').open(encoding='utf-8-sig',newline='') as f:
   market=list(csv.DictReader(f))
  ids={r['id'] for r in market}
  for profile in self.data['investors']:
   for month in profile['monthly']:
    self.assertTrue(month['market_evidence'])
    for evidence_id in month['market_evidence']:
     self.assertIn(evidence_id,ids)
 def test_monthly_evidence_matches_source_records(self):
  ids={r['id'] for r in self.moves}
  for profile in self.data['investors']:
   for month in profile['monthly']:
    for evidence_id in month['evidence']:
     self.assertIn(evidence_id,ids)
    expected={r['id'] for r in self.moves if r['perfil']==profile['id'] and r['data'][:7]==month['month']}
    self.assertEqual(set(month['evidence']),expected)

 def test_market_and_net_results_reconcile(self):
  for profile in self.data['investors']:
   for month in profile['monthly']:
    self.assertAlmostEqual(month['asset_effect']+month['fx_effect'],month['market_result'],places=2)
    self.assertAlmostEqual(month['market_result']-month['fees'],month['net_result'],places=2)
 def test_market_evidence_matches_month_and_previous_month(self):
  with (ROOT/'data/mercado.csv').open(encoding='utf-8-sig',newline='') as f:
   market={r['id']:r for r in csv.DictReader(f)}
  for profile in self.data['investors']:
   for index,month in enumerate(profile['monthly']):
    expected={f"MKT-{month['month']}"}
    if index:
     expected.add(f"MKT-{profile['monthly'][index-1]['month']}")
    self.assertEqual(set(month['market_evidence']),expected)
    for evidence_id in expected:
     self.assertIn(evidence_id,market)

 def test_market_bridge_decomposition_matches_market_quotes(self):
  with (ROOT/'data/mercado.csv').open(encoding='utf-8-sig',newline='') as f:
   market={r['mes']:r for r in csv.DictReader(f)}
  for profile in self.data['investors']:
   for index,month in enumerate(profile['monthly']):
    if index==0:
     self.assertAlmostEqual(month['asset_effect'],0,places=2)
     self.assertAlmostEqual(month['fx_effect'],0,places=2)
     continue
    previous=market[profile['monthly'][index-1]['month']]
    current=market[month['month']]
    previous_fx=float(previous['cambio_brl_por_usd'])
    current_fx=float(current['cambio_brl_por_usd'])
    previous_price=float(previous['preco_ativo_usd'])
    current_price=float(current['preco_ativo_usd'])
    expected_asset=month['units_open']*(current_price-previous_price)*previous_fx
    expected_fx=month['units_open']*current_price*(current_fx-previous_fx)
    self.assertAlmostEqual(month['asset_effect'],expected_asset,places=2)
    self.assertAlmostEqual(month['fx_effect'],expected_fx,places=2)

 def test_each_cash_movement_matches_quantity_price_and_fx(self):
  for row in self.moves:
   if row['tipo'] not in ('aporte','resgate'): continue
   expected=float(row['quantidade'])*float(row['preco_unitario'])*float(row['cambio_aplicado'])
   self.assertAlmostEqual(float(row['valor_brl']),expected,places=2,msg=row['id'])
 def test_units_open_match_previous_month_closing(self):
  for profile in self.data['investors']:
   for previous,current in zip(profile['monthly'],profile['monthly'][1:]):
    self.assertAlmostEqual(previous['units_close'],current['units_open'],places=6,msg=f"{profile['id']} {current['month']}")
 def test_monthly_cash_totals_are_rebuilt_from_exact_profile_and_month(self):
  for profile in self.data['investors']:
   for month in profile['monthly']:
    rows=[r for r in self.moves if r['perfil']==profile['id'] and r['data'][:7]==month['month']]
    self.assertAlmostEqual(sum(float(r['valor_brl']) for r in rows if r['tipo']=='aporte'),month['contributions'],places=2)
    self.assertAlmostEqual(sum(float(r['valor_brl']) for r in rows if r['tipo']=='resgate'),month['withdrawals'],places=2)
    self.assertAlmostEqual(sum(float(r['tarifa']) for r in rows if r['tipo']=='taxa'),month['fees'],places=2)
 def test_market_price_and_fx_evidence_are_present_for_all_months(self):
  with (ROOT/'data/mercado.csv').open(encoding='utf-8-sig',newline='') as f:
   market=list(csv.DictReader(f))
  by_month={r['mes']:r for r in market}
  self.assertEqual(len(by_month),12)
  for profile in self.data['investors']:
   for month in profile['monthly']:
    current=by_month[month['month']]
    self.assertGreater(float(current['preco_ativo_usd']),0)
    self.assertGreater(float(current['cambio_brl_por_usd']),0)

 def test_movements_reference_known_profiles_and_months(self):
  profile_ids={p['id'] for p in self.data['investors']}
  months={m['month'] for p in self.data['investors'] for m in p['monthly']}
  for row in self.moves:
   self.assertIn(row['perfil'],profile_ids,msg=row['id'])
   self.assertIn(row['data'][:7],months,msg=row['id'])
   parts=row['data'].split('-')
   self.assertEqual(len(parts),3,msg=row['id'])
   self.assertTrue(all(part.isdigit() for part in parts),msg=row['id'])
   self.assertEqual(len(parts[0]),4,msg=row['id'])
   self.assertEqual(len(parts[1]),2,msg=row['id'])
   self.assertEqual(len(parts[2]),2,msg=row['id'])

 def test_movement_type_currency_and_fee_rules(self):
  for row in self.moves:
   if row['tipo'] in ('aporte','resgate'):
    self.assertEqual(row['moeda'],'USD',msg=row['id'])
    self.assertAlmostEqual(float(row['tarifa']),0,places=2,msg=row['id'])
    self.assertGreater(float(row['quantidade']),0,msg=row['id'])
   elif row['tipo']=='taxa':
    self.assertEqual(row['moeda'],'BRL',msg=row['id'])
    self.assertAlmostEqual(float(row['cambio_aplicado']),1,places=6,msg=row['id'])
    self.assertAlmostEqual(float(row['valor_brl']),float(row['tarifa']),places=2,msg=row['id'])
   else:
    self.fail(f"Tipo de movimentação desconhecido: {row['tipo']}")

 def test_market_months_are_unique_ordered_and_positive(self):
  with (ROOT/'data/mercado.csv').open(encoding='utf-8-sig',newline='') as f:
   rows=list(csv.DictReader(f))
  months=[r['mes'] for r in rows]
  self.assertEqual(len(months),len(set(months)))
  self.assertEqual(months,sorted(months))
  for row in rows:
   self.assertEqual(row['id'],'MKT-'+row['mes'])
   self.assertGreater(float(row['preco_ativo_usd']),0)
   self.assertGreater(float(row['cambio_brl_por_usd']),0)

if __name__=='__main__': unittest.main()
