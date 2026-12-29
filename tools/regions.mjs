// Editorial content for /fares/<slug>/. Rates and slugs come from the meter.
// Each pair of related pages links a useful transfer or nearby destination.
export const groups = {
  "北部": ["taipei","newtaipei","keelung","taoyuan","hsinchu","hsinchucounty"],
  "中部": ["miaoli","taichung","changhua","nantou","yunlin"],
  "南部": ["chiayi","chiayicounty","tainan","kaohsiung","pingtung"],
  "東部": ["yilan","hualien","taitung"],
  "離島": ["penghu","kinmen","lienchiang"]
};

export const places = {
  taipei: {
    en:"Taipei", spot:"松山機場", related:["newtaipei","keelung","taoyuan"],
    question:"從松山機場搭車到台北市區，有額外費用嗎？",
    answer:"從松山機場排班區搭車，停留服務費 50 元會列入計費表。下方的機場選項只用在機場排班上車。若從台北車站出發前往機場，請保留一般跳表。",
    tip:"台北車站有多個出口。先確認上車點在市民大道或忠孝西路一側，再查到目的地的行車距離，避免漏算繞站里程。",
    option:"松山機場排班上車", extra:50,
    refs:[["臺北市公共運輸處","https://pto.gov.taipei/News_Content.aspx?n=D065CCB1467288C8&s=610F0C9F15FA9133&sms=72544237BBE4C5F6"],["松山機場停留服務費","https://www.tsa.gov.tw/news/detail?id=94d7d38d-ce77-4d5c-93a1-554f58bc2095"]]
  },
  newtaipei: {
    en:"New Taipei", spot:"淡水、瑞芳與烏來", related:["taipei","keelung","yilan"],
    question:"從瑞芳車站搭計程車到九份，怎麼查車資？",
    answer:"瑞芳火車站與九份之間有公告定額，來回方向都適用。請在本頁的定額路線表查價。從其他車站出發，先確認上車點與目的地是否屬於同一條公告路線。",
    tip:"淡水地區上車依現行主運價另加 15 元。2027 年 4 月 1 日起回歸主運價。本頁選用淡水時會按照所選日期調整。",
    option:"淡水地區上車", extra:15,
    refs:[["新北市現行運價表","https://www.traffic.ntpc.gov.tw/uploaddowndoc?dis=download&file=download%2F202401041136450.pdf&filedisplay=%E6%96%B0%E5%8C%97%E5%B8%82%E8%A8%88%E7%A8%8B%E8%BB%8A%E9%81%8B%E5%83%B9%28%E5%90%AB%E6%98%A5%E7%AF%80%29.pdf&flag=doc"],["新北市 2027 年運價公告","https://www.traffic.police.ntpc.gov.tw/dl-44429-5336a437-721a-4ae0-9c47-57a9ae36a54b.html"],["北北基運價調整","https://www.ntpc.gov.tw/ch/home.jsp?dataserno=b2689728fe6f192a861a9c6a1fd095b7&id=e8ca970cde5c00e1"]]
  },
  keelung: {
    en:"Keelung", spot:"基隆港與廟口", related:["newtaipei","taipei","yilan"],
    question:"基隆港下船後到廟口，該從哪裡開始算？",
    answer:"東岸與西岸碼頭的上車位置不同。請以實際下船的旅運中心或排班處為起點，查到廟口附近可下車處的道路里程。下船等行李的時間不算車上延滯。",
    tip:"從基隆上車去九份，起點與瑞芳車站不同。若改成搭火車到瑞芳再轉乘，可到新北頁查看瑞芳出發的定額車資。",
    refs:[["北北基同步調整公告","https://www.ntpc.gov.tw/ch/home.jsp?dataserno=b2689728fe6f192a861a9c6a1fd095b7&id=e8ca970cde5c00e1"],["基隆適用的北北基費率","https://pto.gov.taipei/News_Content.aspx?n=D065CCB1467288C8&s=610F0C9F15FA9133&sms=72544237BBE4C5F6"]]
  },
  taoyuan: {
    en:"Taoyuan", spot:"桃園機場與高鐵桃園站", related:["newtaipei","taipei","hsinchucounty"],
    question:"桃園機場排班車和高鐵桃園站搭車一樣嗎？",
    answer:"高鐵桃園站上車可先用市區日夜同價試算。從桃園國際機場排班區搭車，請勾選機場選項。起程 105 元，續程費加 15% 估算停留服務費，延滯維持每 80 秒 5 元。本頁將服務費四捨五入至元。",
    tip:"機場捷運 A18 是高鐵桃園站，A12、A13 分別是第一、第二航廈。查行車里程前確認航廈，可少算錯一段機場聯絡道路。",
    option:"桃園機場排班上車", extra:0,
    refs:[["桃園市交通局一般費率","https://traffic.tycg.gov.tw/taxilove/"],["桃園機場排班計費","https://traffic.tycg.gov.tw/roadsafe/outweb/news/news/upt.aspx?cid=0&con=1&day=&fp=&key=&month=&p0=105624&uid=0&year="]]
  },
  hsinchu: {
    en:"Hsinchu City", spot:"新竹火車站與竹科", related:["hsinchucounty","miaoli","taoyuan"],
    question:"新竹火車站到竹科，怎麼估尖峰車資？",
    answer:"園區內不同廠區、公司大門相距一段路。請用實際入口查公里數，再分別填入順暢和塞車時的等候分鐘。市區每累計 80 秒低速延滯多 5 元，等候 4 分鐘會多 15 元。",
    tip:"台鐵新竹站位於新竹市，高鐵新竹站位於新竹縣竹北市。兩地共用相同的一般費率，兩站出發的里程要分開查。",
    refs:[["新竹縣市費率整理","https://www.linego.me/news/252"],["yoxi 運價說明","https://www.yoxi.app/promotion/925"]]
  },
  hsinchucounty: {
    en:"Hsinchu County", spot:"竹北高鐵與六家站", related:["hsinchu","miaoli","taoyuan"],
    question:"從高鐵新竹站到竹北，該用哪一區的費率？",
    answer:"高鐵新竹站位在新竹縣竹北市，旁邊是台鐵六家站。若目的地是台鐵竹北站，查里程時請完整輸入兩個站名，以免把竹北市中心當成下車點。",
    tip:"去內灣或北埔，沿途可能有多處停靠。若同一趟車在景點等候，可把累計等候時間帶入。另約包車時請向業者確認計價單位。",
    refs:[["竹北及新竹縣市車資說明","https://www.linego.me/news/252"],["yoxi 運價說明","https://www.yoxi.app/promotion/925"]]
  },
  miaoli: {
    en:"Miaoli", spot:"高鐵苗栗站與竹南", related:["hsinchucounty","hsinchu","taichung"],
    question:"高鐵苗栗站和台鐵苗栗站是同一個地方嗎？",
    answer:"高鐵苗栗站在後龍，與台鐵豐富站相鄰。搭車到苗栗市區時，用高鐵站排班區當起點。從台鐵苗栗站出發則要重新查里程。",
    tip:"苗栗縣政府公告的一般計程車運價涵蓋全縣。竹南、頭份與苗栗市都能直接用這一頁，23 時後上車每趟加 20 元。",
    refs:[["苗栗縣政府工商發展處","https://www.miaoli.gov.tw/economic_development/News_Content.aspx?n=1028&s=897265"]]
  },
  taichung: {
    en:"Taichung", spot:"台中機場與高鐵烏日站", related:["changhua","nantou","miaoli"],
    question:"從台中機場往市區，在哪裡搭跳表車？",
    answer:"台中國際機場說明，B1 出口區車道旁有按表計費的巡迴計程車。若目的地是逢甲夜市，可先選附近可停車的路口，估算從沙鹿往西屯的實際道路距離。",
    tip:"高鐵台中站在烏日，與台鐵新烏日站相連。要去台中火車站時，請查到中區台鐵台中站的里程。轉乘高鐵前排隊的時間不列入延滯。",
    refs:[["台中市政府車資說明","https://www.taichung.gov.tw/3343808/post"],["台中國際機場乘車處","https://www.tca.gov.tw/cht/index.php?code=list&ids=36"]]
  },
  changhua: {
    en:"Changhua", spot:"高鐵彰化站與鹿港", related:["taichung","nantou","yunlin"],
    question:"到鹿港老街，應從哪個彰化站估車資？",
    answer:"高鐵彰化站位於田中，台鐵彰化站在彰化市。即使同樣前往鹿港老街，兩個起點的行車距離也不同。請分別查到老街外圍可下車路口的里程，再比較總價。",
    tip:"若回程從鹿港另外叫車，須另算一次起跳。來回各自輸入單程公里數和等待時間，才能看出分兩趟搭的費用。",
    refs:[["彰化縣政府交通處一般運價","https://www.chcg.gov.tw/DTO/traffic/07other/other01_con.aspx?data_id=24547&topsn=6538"]]
  },
  nantou: {
    en:"Nantou", spot:"埔里與日月潭", related:["taichung","changhua","yunlin"],
    question:"埔里轉運站出發，短程搭車多少錢？",
    answer:"南投起程涵蓋 1.85 公里。若市區行車 1.8 公里，日間沒有等候時約 100 元。到日月潭水社或伊達邵時，請分別查環湖公路的實際里程，別把隔著湖面的直線距離當成車程。",
    tip:"從台中高鐵站直接搭車到南投，請先看台中頁。若在埔里轉乘第二台車，才從這一段重新計算南投起跳價。",
    refs:[["南投縣政府運價公告","https://www.nantou.gov.tw/getfile.php?path=upload%2FhxhQkgXymqvRVdyc.pdf"],["yoxi 南投費率整理","https://www.yoxi.app/promotion/925"]]
  },
  yunlin: {
    en:"Yunlin", spot:"高鐵雲林站、虎尾與斗六", related:["chiayicounty","changhua","chiayi"],
    question:"雲林續程是 200 公尺還是 220 公尺？",
    answer:"雲林縣政府修正公告自 2026 年 11 月 15 日起實施，日夜續程均為每 200 公尺 5 元。看到舊版資料時可核對公告日期，尚未完成改表的車輛應依原表計費。",
    tip:"高鐵雲林站在虎尾。若要到台鐵斗六站或北港朝天宮，先查單程里程。晚間 22 時上車就適用夜間加成，比鄰近的彰化早一小時。",
    refs:[["雲林縣政府運價修正公告","https://ws.yunlin.gov.tw/Download.ashx?n=MTE1MDgyNC5wZGY%3D&u=LzAwMS9VcGxvYWQvNTMzL3JlbGZpbGUvMTQ3MjgvNjAzNzk1L2IzYThkNjI0LTY2OTEtNDkxMC04MjI2LTdkNGEyNjRiYTE2NS5wZGY%3D"]]
  },
  chiayi: {
    en:"Chiayi City", spot:"嘉義火車站與文化路夜市", related:["chiayicounty","yunlin","tainan"],
    question:"文化路夜市散場，幾點開始算夜間？",
    answer:"嘉義市以 22 時為界。若 21 時 55 分從夜市周邊上車，途中跨過 22 時，本頁仍用日間試算。若 22 時才上車，同一趟路會加 20 元。",
    tip:"嘉義市區的台鐵嘉義站和太保的高鐵嘉義站是不同起點。搭台鐵到站後，先確認前站或後站，再查飯店或夜市的道路距離。",
    refs:[["嘉義縣市計程車費率","https://www.yoxi.app/promotion/1116"],["台灣大車隊嘉義費率表","https://www.taiwantaxi.com.tw/Article?fid=5&sid=62&tid=1221"]]
  },
  chiayicounty: {
    en:"Chiayi County", spot:"高鐵嘉義站與故宮南院", related:["chiayi","yunlin","tainan"],
    question:"從高鐵嘉義站到故宮南院，車資怎麼估？",
    answer:"高鐵嘉義站和故宮南院都在太保。可把高鐵站排班處設為起點，以下車入口為終點，再帶入行車公里數。續程每跳 220 公尺，與雲林現行的 200 公尺不同。",
    tip:"若規劃先到故宮南院，再搭另一台車往嘉義市區，兩趟各算一次起跳。前往阿里山的包車報價若含停留與回程，請拆開確認包含哪些費用。",
    refs:[["嘉義縣政府運價說明","https://www.cna.com.tw/postwrite/chi/313554"],["嘉義縣市費率整理","https://www.yoxi.app/promotion/1116"]]
  },
  tainan: {
    en:"Tainan", spot:"高鐵台南站與安平", related:["chiayi","chiayicounty","kaohsiung"],
    question:"從高鐵台南站到安平，晚班車如何估價？",
    answer:"高鐵台南站在歸仁，台鐵台南站位於市區。前往安平時先確認出發站。若搭沙崙線進市區才轉小黃，請只填從市區上車後的公里數。",
    tip:"台南夜間依日間運價加兩成。本頁先合計起程、續程和延滯再估算兩成差額。若有臨時加收項目，另列在最後。",
    refs:[["台南航空站交通資訊","https://www.tna.gov.tw/StaticPage/Transportation"]]
  },
  kaohsiung: {
    en:"Kaohsiung", spot:"小港機場與高鐵左營站", related:["tainan","pingtung","penghu"],
    question:"小港機場排班計程車會另收多少？",
    answer:"高雄國際機場國際線與國內線排班車均有 50 元停留服務費。國內線自 2026 年 9 月 1 日起恢復收取。從高鐵左營站出發前往機場，請選一般跳表。",
    tip:"從左營往駁二或西子灣，日夜的起跳金額相同，夜間續跳和延滯會更快。可以切換上車時段，比較同一段距離裡多了幾跳。",
    option:"小港機場排班上車", extra:50,
    refs:[["高雄市交通局收費標準","https://www.tbkc.gov.tw/Service/PublicTransport/Taxis?id=c8f17830-2ef6-411f-9f1d-58639ce807ca"],["高雄國際機場交通資訊","https://www.kia.gov.tw/TRANS.html"]]
  },
  pingtung: {
    en:"Pingtung", spot:"東港碼頭與小琉球", related:["kaohsiung","taitung","tainan"],
    question:"搭車到東港轉船去小琉球，怎麼算陸上車資？",
    answer:"從屏東或潮州出發，請填到東港碼頭下車處的陸上里程。船票、候船時間、登島後另搭的車分開計算。若從高雄左營上車，先查高雄費率或向接駁業者確認報價。",
    tip:"屏東日間每 150 秒低速延滯加 5 元，夜間改為 125 秒。夜間起跳也會調成 120 元，續程每 167 公尺一跳。",
    refs:[["屏東旅遊網一般計程車收費","https://www.i-pingtung.com/pingtungtransportation"]]
  },
  yilan: {
    en:"Yilan", spot:"礁溪、宜蘭與羅東", related:["newtaipei","hualien","keelung"],
    question:"從礁溪車站到溫泉飯店，日夜起跳價相同嗎？",
    answer:"日夜起跳都是 120 元，但涵蓋距離不同。以行車 1.5 公里、不等候為例，白天仍在起程內，深夜已超過 1.25 公里，按本工具的進位方式會多算兩跳。",
    tip:"依台灣大車隊與 LINE GO 列出的宜蘭費率，日間低速每 120 秒一跳、夜間每 100 秒一跳。羅東夜市散場時，請把車上實際等候和步行找車的時間分開。",
    refs:[["台灣大車隊宜蘭費率表","https://www.taiwantaxi.com.tw/Article?fid=5&sid=62&tid=1221"],["LINE GO 宜蘭日夜費率","https://www.linego.me/news/281"]]
  },
  hualien: {
    en:"Hualien", spot:"花蓮車站與七星潭", related:["taitung","yilan","nantou"],
    question:"花蓮計程車何時從 100 元調成 120 元？",
    answer:"2027 年 1 月 1 日起，完成改表的車輛日夜起跳都調為 120 元。續程與延滯維持原來的單位。跨年旅客可以用搭車日期比較兩套價格，未改表車輛仍照原表收費。",
    tip:"從花蓮車站到七星潭查里程時，先選定要下車的海岸入口。若回程另叫車，22 時後的那趟要用夜間表，起程只有 834 公尺。",
    refs:[["花蓮縣政府 2027 年調價公告","https://iapc.hl.gov.tw/News_Content.aspx?n=30681&s=230183"],["花蓮縣日夜里程與計時基準","https://ws.hl.gov.tw/Download.ashx?icon=..pdf&n=MDA5MjIwOTAucGRm&u=LzAwMS9VcGxvYWQvNTExL3JlbGZpbGUvMjE1NDgvMTQwNDQ4L2I4NjRmNTgxLTBlMDUtNDE4Zi1iOWViLWUwNTFjZjUxYjRhMi5wZGY%3D"]]
  },
  taitung: {
    en:"Taitung", spot:"台東車站、富岡漁港與綠島", related:["hualien","pingtung","kaohsiung"],
    question:"台東車站到富岡漁港轉船，車資包含哪些路段？",
    answer:"往綠島、蘭嶼搭船，請只填台東車站到富岡漁港候船處的開車距離。在港口候船及海上航程不計。島上若另約接送或包車，請以當地業者報價為準。",
    tip:"台東自 2026 年 9 月 1 日起調整日夜起跳至 120 元。若颱風豪雨期間符合縣府公告的加收條件，可在其他費用欄填 50 元。",
    refs:[["台東縣調價說明（中央社）","https://www.cna.com.tw/news/aloc/202607200163.aspx"],["公路局台東日夜里程基準","https://www.thb.gov.tw/News_Content.aspx?n=87&s=61258&sms=13235"]]
  },
  penghu: {
    en:"Penghu", spot:"澎湖機場與馬公市區", related:["kinmen","lienchiang","kaohsiung"],
    question:"澎湖機場到馬公市區計程車多少錢？",
    answer:"澎湖機場提供的參考車資約 300 至 350 元，乘車處在航廈到站出口。這是機場提供的區間，實際到飯店或碼頭的里程不同，仍請依跳表金額付款。",
    tip:"前往七美或望安轉船時，可試算到馬公港的陸上車程。若選擇跨海大橋、二崁等多站包車，請另確認停留時間與總價。",
    refs:[["澎湖機場計程車收費及市區參考價","https://www.mkport.gov.tw/DefPage/index.aspx?MenuID=BECAF90FB8FC0DA3"]]
  },
  kinmen: {
    en:"Kinmen", spot:"尚義機場、金城與山外", related:["penghu","lienchiang","taipei"],
    question:"金門機場到金城或山外約多少錢？",
    answer:"金門航空站介紹，尚義機場距離金城、山外各約 6 公里。點選 6 公里可試算，日間無等候時約 225 元。若還要前往水頭碼頭，請改填實際路線的行車里程。",
    tip:"金門縣政府標示夜間依日間加兩成，試算採 23 時至隔天 6 時。春節公告期間若全天按夜間收費，可直接選夜間，避免重複加收。",
    refs:[["金門縣政府運價公告","https://www.kinmen.gov.tw/News_Content2.aspx?n=98E3CA7358C89100&s=B76F0F3B8866C356&sms=BF7D6D478B935644"],["金門航空站地理位置","https://www.kma.gov.tw/DefPage/index.aspx?MenuID=470&Print=1"],["夜間時段參考","https://health.businessweekly.com.tw/article/ARTL003015644"]]
  },
  lienchiang: {
    en:"Matsu · Lienchiang", spot:"南竿、北竿與福澳港", related:["kinmen","penghu","taipei"],
    question:"馬祖南竿機場到福澳港，晚上搭會多收嗎？",
    answer:"連江縣一般跳表採日夜同價。自 2024 年 7 月起，起跳 120 元，含 1.25 公里，續程每 200 公尺 5 元。從南竿機場到福澳港，請按實際道路里程填寫。",
    tip:"南竿搭船到北竿後，若從白沙港再搭車往芹壁，請另算一次起跳。往莒光或東引時，船程與島上預約接送也要分開估。",
    refs:[["馬祖日報轉載縣府調價說明","https://www.matsu-news.gov.tw/news/article/221528"],["連江縣交通旅遊局起跳里程說明","https://www.matsu-news.gov.tw/forum/article/1106"]]
  }
};
