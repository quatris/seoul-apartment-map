/* Tax and fee rules, for the cost calculator and for what a move would take. Each has the day it was last checked (on). Prices in 억, rates in percent, small sums in 만원. src: where each one comes from. Changed only by tool/track.js. */
window.TAX={"buy":{"on":"2026-12-28","low":[6,1],"high":[9,3],"edu":0.1,"big":85,"rural":0.2,"two":[8,0.4,0.6]},
"agent":{"on":"2026-12-28","fee":[[9,0.4],[12,0.5],[15,0.6],[1000000000,0.7]],"vat":10},
"stamp":{"on":"2026-12-28","deed":[[1,0],[10,15],[1000000000,35]],"loan":[[0.5,0],[1,7],[10,15],[1000000000,35]],"share":0.5},
"paper":{"on":"2026-12-28","file":1.8,"scriv":[[0.5,21,0],[1,21,10],[3,26,9],[5,44,8],[10,60,7],[20,95,5],[200,145,4]],"extra":9,"off":1.12},
"bond":{"on":"2026-12-28","seoul":[[0.2,0],[0.5,1.3],[1,1.9],[1.6,2.1],[2.6,2.3],[6,2.6],[1000000000,3.1]],"other":[[0.2,0],[0.5,1.3],[1,1.4],[1.6,1.6],[2.6,1.8],[6,2.1],[1000000000,2.6]],"loan":1,"reg":1.2,"cut":12.99},
"pub":{"on":"2026-12-28","share":0.69},
"sell":{"on":"2026-12-28","free":12,"hold":2,"live":2,"short":[[1,70],[2,60]],"steps":[[0.14,6],[0.5,15],[0.88,24],[1.5,35],[3,38],[5,40],[10,42],[1000000000,45]],"basic":250,"long":{"won":2500,"live":10,"top":30,"from":2027},"local":10,"stay":[[2027,4,4,0],[2028,2,6,20],[9999,0,8,10]],"plain":[[2027,2,0],[2028,1,2],[9999,0,2]],"add":[[2027,5],[2028,10],[9999,20]]},
"swap":{"on":"2026-12-28","own":1,"years":2,"other":3,"permit":6,"loan":6,"move":4,"live":2,"since":"2026-07-01"},
"borrow":{"on":"2026-12-28","rate":4.98,"years":30,"dsr":40,"stress":3,"reset":1.2},
"year":{"on":"2026-12-28","share":[[3,43],[6,44],[1000000000,45]],"steps":[[0.6,0.1],[1.5,0.15],[3,0.25],[1000000000,0.4]],"small":{"top":9,"use":0,"steps":[[0.6,0.05],[1.5,0.1],[3,0.2],[1000000000,0.35]]},"city":0.14,"edu":20,"big":{"free":14,"each":9,"share":70,"steps":[[3,0.5],[6,0.7],[12,1.3],[25,2],[50,3],[94,4],[1000000000,5]],"rural":20}},
"src":[
{"k":"buy","t":["Purchase tax","취득세"],"s":[["Local Tax Act, articles 11, 13-2 and 151","지방세법 제11조, 제13조의2, 제151조","https://www.law.go.kr/법령/지방세법"]]},
{"k":"swap","t":["Buying before you sell","먼저 사고 나중에 팔 때"],"s":[["Local Tax Act decree, article 28-5","지방세법 시행령 제28조의5","https://www.law.go.kr/법령/지방세법시행령"],["Income Tax Act decree, article 155","소득세법 시행령 제155조","https://www.law.go.kr/법령/소득세법시행령"],["Seoul Economic Daily, on permit areas","서울경제, 토지거래허가 기준","https://www.sedaily.com/article/14056648"],["Financial News, on home loans","파이낸셜뉴스, 주택담보대출 조건","https://www.fnnews.com/news/202506271142053672"]]},
{"k":"sell","t":["Tax on the sale","양도소득세"],"s":[["Income Tax Act, articles 55, 89, 95, 103 and 104","소득세법 제55조, 제89조, 제95조, 제103조, 제104조","https://www.law.go.kr/법령/소득세법"],["Tax Park, on the 2026 change","택스파크, 2026년 개정 설명","https://tax-park.co.kr/422/"]]},
{"k":"agent","t":["Agents’ fees","중개보수"],"s":[["Seoul real estate portal","서울부동산정보광장","https://land.seoul.go.kr/land/broker/brokerageCommission.do"],["Gyeonggi real estate portal","경기부동산포털","https://gris.gg.go.kr/reb/selectRebRateView.do"]]},
{"k":"bond","t":["Housing bond","국민주택채권"],"s":[["KB, how the bond works","KB, 국민주택채권 안내","https://kbthink.com/house/housing-bond.html"],["The purchase table, with notes","매입률 표와 설명","https://www.easyzetec.com/blog/national-housing-bond-purchase-rate-table-immediate-sale-cost"]]},
{"k":"stamp","t":["Stamp duty","인지세"],"s":[["Glasswallet, stamp duty","유리지갑, 인지세 안내","https://glasswallet.com/blog/revenue-stamp-purchase-guide"]]},
{"k":"paper","t":["Registration and the legal scrivener","등기와 법무사"],"s":[["Glasswallet, scrivener fees","유리지갑, 법무사 보수 안내","https://glasswallet.com/blog/judicial-scrivener-fee-guide"]]},
{"k":"pub","t":["Official price","공시가격"],"s":[["Etoday, on 2027’s official prices","이투데이, 2027년 공시가격","https://www.etoday.co.kr/news/view/2650905"]]},
{"k":"borrow","t":["The home loan","주택담보대출"],"s":[["MTN, average mortgage rate","MTN, 주택담보대출 평균 금리","https://news.mtn.co.kr/article/2026121317094283249"],["Economist Korea, the same figure","이코노미스트, 같은 통계","https://economist.co.kr/article/view/ecn202611250037"],["Financial News, on the income test","파이낸셜뉴스, 스트레스 DSR","https://www.fnnews.com/news/202612101202333910"],["How the test differs by loan type","대출 유형별 스트레스 금리","https://mhb-blog.com/stress-dsr-calculator/"]]},
{"k":"year","t":["Tax every year","보유세"],"s":[["Local Tax Act, articles 111 to 112 and 151","지방세법 제111조~제112조, 제151조","https://www.law.go.kr/법령/지방세법"],["JT Tax, on the national holding tax","제이티택스, 종합부동산세 개정","https://www.jttax.co.kr/insights/tax-law-amendment-2026-comprehensive-real-estate-tax.html"]]}
]};
