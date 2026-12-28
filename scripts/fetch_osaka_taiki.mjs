// 「大阪府の大気情報」から全局・全項目の速報値（昨日と今日の1時間値）を取り、1つのJSONにまとめる。
// GitHub Actions（.github/workflows/osaka-taiki.yml）が毎時動かす。osaka_taiki.html がこのJSONを読む。
//   使い方: node scripts/fetch_osaka_taiki.mjs 出力ファイル
import { writeFileSync } from "node:fs";

const URL_CSV = "https://taiki.kankyo.pref.osaka.jp/download_/script/download01.php";

// 項目コード（ダウンロードページの選択肢の値。format.txt の番号とは違うので注意）→ JSONでの名前
// 値はサイトの整数のまま入れる（単位の換算は osaka_taiki.html 側で行う）
const ITEMS = {
  "0015": "temp", "0016": "hum", "0013": "wd", "0014": "ws", "0022": "rain", "0017": "sr",
  "0025": "pm25", "0012": "spm", "0003": "ox",
  "0005": "no", "0006": "no2", "0007": "nox", "0001": "so2", "0008": "co",
  "0009": "ch4", "0010": "nmhc", "0011": "thc", "0071": "traf",
};

// 局番号 → 市区町村（CSVには入っていない。そらまめくんの住所などから作成）
const CITIES = {
  "大阪市北区": "0251", "大阪市中央区": "0107", "大阪市福島区": "0256", "大阪市此花区": "0202 0216",
  "大阪市西区": "0212", "大阪市大正区": "0203", "大阪市西淀川区": "0252", "大阪市淀川区": "0205",
  "大阪市東成区": "0257", "大阪市生野区": "0206", "大阪市旭区": "0207 0255", "大阪市城東区": "0208",
  "大阪市鶴見区": "0213", "大阪市住之江区": "0209 0215 0253 0259", "大阪市住吉区": "0261",
  "大阪市東住吉区": "0254", "大阪市平野区": "0210", "大阪市西成区": "0211",
  "堺市堺区": "0301 0304 0351", "堺市中区": "0311 0358", "堺市東区": "0309 0361", "堺市西区": "0302 0307 0356",
  "堺市南区": "0305", "堺市北区": "0313 0357", "堺市美原区": "0312 0360",
  "豊中市": "0602 0603 0651", "吹田市": "0701 0703 0705 0753", "池田市": "0115", "豊能町": "0133",
  "茨木市": "0109 2402", "摂津市": "0158", "高槻市": "2102 2103 2104 2151", "島本町": "0120",
  "枚方市": "0901 0902 0903 0951 0952", "交野市": "1001", "寝屋川市": "2301 2302", "四條畷市": "0168",
  "大東市": "0116", "守口市": "0104 0152 1103", "門真市": "1201 1202", "東大阪市": "0801 0802 0851",
  "八尾市": "2202 2203 2251 2252", "柏原市": "0117 1301", "藤井寺市": "0127", "松原市": "0155",
  "富田林市": "0121", "河内長野市": "0125 0166", "高石市": "0112 0167", "和泉市": "0124", "泉大津市": "0131",
  "岸和田市": "0129 0165", "貝塚市": "0118", "泉佐野市": "0130 0164", "泉南市": "0123", "阪南市": "0122",
};
const cityOf = {};
for (const [city, codes] of Object.entries(CITIES)) for (const c of codes.split(" ")) cityOf[c] = city;

// 日本時間の日付（日本時間をUTCとみなして扱い、動かす場所のタイムゾーンに左右されないようにする）
const DAY = 86400000;
const today = Math.floor((Date.now() + 9 * 3600000) / DAY) * DAY;
const parts = ms => {
  const d = new Date(ms), p = n => String(n).padStart(2, "0");
  return [String(d.getUTCFullYear()), p(d.getUTCMonth() + 1), p(d.getUTCDate())];
};
const kanjiDate = ms => { const [y, m, d] = parts(ms); return `${y}年${m}月${d}日`; };
const days = [today - DAY, today];
const dayKeys = days.map(d => parts(d).join(""));

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function fetchItem(code) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(URL_CSV, {
        method: "POST",
        body: new URLSearchParams({ day01: kanjiDate(days[0]), day02: kanjiDate(days[1]), item: code, type: "csv" }),
        signal: AbortSignal.timeout(30000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = new TextDecoder("shift_jis").decode(await res.arrayBuffer());
      if (!text.startsWith("測定項目名")) throw new Error("CSVの形が想定と違います");
      return text;
    } catch (e) {
      if (attempt === 3) throw new Error(`項目 ${code}: ${e.message}`);
      await sleep(5000 * attempt);
    }
  }
}

const stations = {};
let rows = 0;
for (const [code, key] of Object.entries(ITEMS)) {
  // 列: 年月日, 局番号, 局名, 測定項目, 1時〜24時, （最低・最高・平均）
  const lines = (await fetchItem(code)).split(/\r?\n/).slice(2).filter(Boolean);
  for (const line of lines) {
    const c = line.split(",").map(s => s.replace(/"/g, "").trim());
    const day = dayKeys.indexOf(c[0]);
    if (day < 0) continue;
    const st = stations[c[1]] ??= {
      name: c[2], city: cityOf[c[1]] || "",
      type: +c[1].slice(2) >= 50 ? "自排" : "一般",   // 下2桁が50以上は自動車排出ガス測定局
      data: {},
    };
    const arr = st.data[key] ??= Array(48).fill(null);
    for (let h = 0; h < 24; h++) {
      const s = c[4 + h], v = Number(s);
      // 8888=データ無し、9999=機器のメンテナンス等
      if (s !== "" && s !== undefined && Number.isFinite(v) && v < 8000) arr[day * 24 + h] = v;
    }
    rows++;
  }
  await sleep(300); // サーバーに続けざまに負担をかけない
}
// 1局も取れていないのに上書きして、前のデータを消してしまわないように
if (Object.keys(stations).length < 10) throw new Error(`局が少なすぎます (${Object.keys(stations).length})`);

const out = {
  generated: new Date().toISOString(),
  start: `${dayKeys[0]}`,   // data の配列は、この日の1時から48時間分（[0]=1時, [23]=24時, [24]=翌日1時）
  stations,
};
writeFileSync(process.argv[2] || "osaka_taiki.json", JSON.stringify(out));
console.log(`${Object.keys(stations).length}局 ${rows}行 (${kanjiDate(days[0])}〜${kanjiDate(days[1])})`);
