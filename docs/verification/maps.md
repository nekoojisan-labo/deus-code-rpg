# 27マップの到着地点と帰路

前のマップから到着したときの実効座標を表示。各行の矢印はそこから元のマップに戻る方向と行き先。番号は画像の左上から右へ、1枚目が00〜26、2枚目が27〜51。進行フラグを開いた検証用の画面。人物の重なりは主人公の足元から上55px・左右18pxの範囲と案内枠で判定した。

![00–26](arrivals-1.jpg)

![27–51](arrivals-2.jpg)

|画像|現在地|帰路|到着座標|案内と主人公|
|---|---|---|---|---|
| 00 | deep_tunnel | up → subway_concourse_a | 310, 202 | 重なりを解消 |
| 01 | deep_tunnel | south → deep_tunnel_2 | 620, 566 | 重なりなし |
| 02 | deep_tunnel_2 | north → deep_tunnel | 620, 116 | 重なりなし |
| 03 | deep_tunnel_2 | south → deep_tunnel_3 | 649, 577 | 重なりなし |
| 04 | shop_weapon | south → shopping_street_north | 400, 384 | 重なりなし |
| 05 | shop_armor | south → shopping_street_north | 400, 380 | 重なりなし |
| 06 | shop_item | south → shopping_street_north | 400, 380 | 重なりなし |
| 07 | shop_magic | south → shopping_street_north | 400, 380 | 重なりなし |
| 08 | shop_inn | south → shopping_street_south | 400, 380 | 重なりなし |
| 09 | shop_guild | south → shopping_street_south | 400, 380 | 重なりなし |
| 10 | shop_bank | south → shopping_street_south | 400, 380 | 重なりなし |
| 11 | shop_black_market | south → black_market_entrance | 400, 380 | 重なりなし |
| 12 | house_1 | south → residential_street | 620, 597 | 重なりなし |
| 13 | shrine_inner | south → shrine_south_gate | 622, 606 | 重なりなし |
| 14 | tokyo_gov_floor2 | south → tokyo_gov_approach | 622, 606 | 重なりなし |
| 15 | tokyo_gov_floor2 | north → tokyo_gov_floor3 | 622, 61 | 重なりを解消 |
| 16 | tokyo_gov_floor3 | south → tokyo_gov_floor2 | 622, 606 | 重なりなし |
| 17 | deep_tunnel_3 | north → deep_tunnel_2 | 622, 61 | 重なりを解消 |
| 18 | deep_tunnel_3 | south → deep_tunnel_4 | 622, 606 | 重なりなし |
| 19 | deep_tunnel_4 | north → deep_tunnel_3 | 622, 61 | 重なりを解消 |
| 20 | deep_tunnel_4 | south → deep_tunnel_boss | 622, 606 | 重なりなし |
| 21 | deep_tunnel_boss | south → deep_tunnel_4 | 622, 606 | 重なりなし |
| 22 | shinjuku_center_plaza | north → shrine_south_gate | 625, 185 | 重なりを解消 |
| 23 | shinjuku_center_plaza | south → shopping_street_north | 625, 590 | 重なりなし |
| 24 | shinjuku_center_plaza | east → tokyo_gov_approach | 1133, 355 | 重なりを解消 |
| 25 | shinjuku_center_plaza | west → shinjuku_station_gate | 108, 369 | 重なりを解消 |
| 26 | shinjuku_station_gate | east → shinjuku_center_plaza | 1024, 377 | 重なりなし |
| 27 | shinjuku_station_gate | up → subway_concourse_a | 1082, 645 | 重なりを解消 |
| 28 | subway_concourse_a | north → shinjuku_station_gate | 622, 108 | 重なりなし |
| 29 | subway_concourse_a | up → deep_tunnel | 277, 198 | 重なりを解消 |
| 30 | shopping_street_north | north → shinjuku_center_plaza | 622, 108 | 重なりなし |
| 31 | shopping_street_north | south → shopping_street_south | 622, 590 | 重なりなし |
| 32 | shopping_street_north | up → shop_weapon | 212, 226 | 重なりを解消 |
| 33 | shopping_street_north | up → shop_magic | 1008, 243 | 重なりを解消 |
| 34 | shopping_street_north | up → shop_armor | 177, 578 | 重なりを解消 |
| 35 | shopping_street_north | up → shop_item | 1054, 577 | 重なりを解消 |
| 36 | shopping_street_south | north → shopping_street_north | 615, 108 | 重なりなし |
| 37 | shopping_street_south | east → residential_street | 1068, 377 | 重なりなし |
| 38 | shopping_street_south | left → black_market_entrance | 212, 605 | 重なりを解消 |
| 39 | shopping_street_south | up → shop_inn | 284, 335 | 重なりなし |
| 40 | shopping_street_south | up → shop_guild | 880, 313 | 重なりを解消 |
| 41 | shopping_street_south | up → shop_bank | 618, 684 | 重なりを解消 |
| 42 | black_market_entrance | east → shopping_street_south | 1105, 349 | 重なりを解消 |
| 43 | black_market_entrance | up → shop_black_market | 618, 319 | 重なりなし |
| 44 | residential_street | west → shopping_street_south | 108, 349 | 重なりを解消 |
| 45 | residential_street | up → house_1 | 663, 302 | 重なりを解消 |
| 46 | shrine_south_gate | south → shinjuku_center_plaza | 626, 590 | 重なりなし |
| 47 | shrine_south_gate | east → biodome_gate | 1025, 395 | 重なりを解消 |
| 48 | shrine_south_gate | north → shrine_inner | 620, 174 | 重なりを解消 |
| 49 | tokyo_gov_approach | west → shinjuku_center_plaza | 108, 301 | 重なりなし |
| 50 | tokyo_gov_approach | north → tokyo_gov_floor2 | 639, 217 | 重なりなし |
| 51 | biodome_gate | west → shrine_south_gate | 111, 400 | 重なりを解消 |
