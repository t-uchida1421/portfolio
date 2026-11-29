/**
 * 週次広告レポートの自動化（Google Apps Script）
 *
 * 毎週月曜の朝に、先週（月〜日）の数値を前週と比べたレポートシートを作り、
 * PDFにしてGoogleドライブに保存し、メールとGoogle Chatで通知します。
 *
 * ■ 使い方
 *   1. スプレッドシートの［拡張機能］→［Apps Script］にこのコードを貼り付けて保存
 *   2. 試すだけなら createDummyData を実行（「データ」シートにダミーデータを作成）
 *   3. ［プロジェクトの設定］→［スクリプト プロパティ］に次を登録
 *        MAIL_TO          … 通知先メールアドレス（カンマ区切りで複数可）
 *        CHAT_WEBHOOK_URL … Google Chat の Webhook URL（任意。未設定なら送らない）
 *        PDF_FOLDER_ID    … PDFの保存先フォルダID（任意。未設定ならマイドライブ直下）
 *   4. runWeeklyReport を1回手動で実行して権限を許可し、結果を確認
 *   5. installWeeklyTrigger を1回実行すると、毎週月曜8時台に自動実行されます
 *   ※ スクリプトとスプレッドシートのタイムゾーンは同じ（例：Asia/Tokyo）にしてください
 *
 * ■ 「データ」シートの形式（1行目は見出し）
 *   日付 | キャンペーン | 表示回数 | クリック | 費用 | CV
 */

const CONFIG = {
  SOURCE_SHEET: 'データ',
  REPORT_PREFIX: '週次レポート_',
  TRIGGER_HOUR: 8,
};

const DAY_MS = 24 * 60 * 60 * 1000;

/** メイン処理：トリガーから毎週呼ばれる。 */
function runWeeklyReport() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const props = PropertiesService.getScriptProperties();

  const week = lastWeek_(new Date());
  const rows = readRows_(ss);
  const current = aggregate_(rows, week.start, week.end);
  const previous = aggregate_(rows, new Date(week.start.getTime() - 7 * DAY_MS), week.start);

  const label = Utilities.formatDate(week.start, tz, 'yyyyMMdd');
  const sheet = buildReportSheet_(ss, CONFIG.REPORT_PREFIX + label, week, current, previous, tz);
  const pdf = exportSheetAsPdf_(ss, sheet, `${ss.getName()}_${sheet.getName()}.pdf`);
  const file = savePdf_(pdf, props.getProperty('PDF_FOLDER_ID'));

  const summary = summaryText_(week, current.total, previous.total, tz);
  const mailTo = props.getProperty('MAIL_TO');
  if (mailTo) {
    MailApp.sendEmail({
      to: mailTo,
      subject: `【週次レポート】${period_(week, tz)}`,
      body: `${summary}\n\nPDF：${file.getUrl()}\nシート：${ss.getUrl()}#gid=${sheet.getSheetId()}`,
      attachments: [pdf],
    });
  }
  const webhook = props.getProperty('CHAT_WEBHOOK_URL');
  if (webhook) {
    UrlFetchApp.fetch(webhook, {
      method: 'post',
      contentType: 'application/json; charset=UTF-8',
      payload: JSON.stringify({ text: `*週次レポート ${period_(week, tz)}*\n${summary}\n${file.getUrl()}` }),
    });
  }
}

/** 実行日の前週の月曜0時〜今週の月曜0時（終端は含まない）。 */
function lastWeek_(today) {
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const sinceMonday = (d.getDay() + 6) % 7; // 月曜=0 … 日曜=6
  const end = new Date(d.getTime() - sinceMonday * DAY_MS);
  return { start: new Date(end.getTime() - 7 * DAY_MS), end: end };
}

function readRows_(ss) {
  const sheet = ss.getSheetByName(CONFIG.SOURCE_SHEET);
  if (!sheet) throw new Error(`「${CONFIG.SOURCE_SHEET}」シートがありません`);
  const values = sheet.getDataRange().getValues().slice(1);
  return values
    .filter((r) => r[0] instanceof Date && r[1] !== '')
    .map((r) => ({
      date: r[0],
      campaign: String(r[1]),
      impressions: Number(r[2]) || 0,
      clicks: Number(r[3]) || 0,
      cost: Number(r[4]) || 0,
      conversions: Number(r[5]) || 0,
    }));
}

/** [start, end) の行をキャンペーン別と合計に集計する。 */
function aggregate_(rows, start, end) {
  const empty = () => ({ impressions: 0, clicks: 0, cost: 0, conversions: 0 });
  const byCampaign = {};
  const total = empty();
  rows
    .filter((r) => r.date >= start && r.date < end)
    .forEach((r) => {
      const c = (byCampaign[r.campaign] = byCampaign[r.campaign] || empty());
      ['impressions', 'clicks', 'cost', 'conversions'].forEach((k) => {
        c[k] += r[k];
        total[k] += r[k];
      });
    });
  return { byCampaign: byCampaign, total: total };
}

const ratio_ = (a, b) => (b > 0 ? a / b : '');
const change_ = (cur, prev) => (cur !== '' && prev !== '' && prev > 0 ? cur / prev - 1 : '');

function buildReportSheet_(ss, name, week, current, previous, tz) {
  const old = ss.getSheetByName(name);
  if (old) ss.deleteSheet(old);
  const sheet = ss.insertSheet(name);

  const header = ['キャンペーン', '費用', '表示回数', 'クリック', 'CTR', 'CPC', 'CV', 'CVR', 'CPA', '前週CPA', 'CPA前週比'];
  const line = (name, c, p) => {
    const cpa = ratio_(c.cost, c.conversions);
    const prevCpa = p ? ratio_(p.cost, p.conversions) : '';
    return [
      name, c.cost, c.impressions, c.clicks,
      ratio_(c.clicks, c.impressions), ratio_(c.cost, c.clicks),
      c.conversions, ratio_(c.conversions, c.clicks),
      cpa, prevCpa, change_(cpa, prevCpa),
    ];
  };
  const names = Object.keys(current.byCampaign).sort();
  const body = names.map((n) => line(n, current.byCampaign[n], previous.byCampaign[n]));
  body.push(line('合計', current.total, previous.total));

  sheet.getRange(1, 1).setValue(`週次レポート ${period_(week, tz)}`).setFontSize(14).setFontWeight('bold');
  sheet.getRange(2, 1).setValue(`作成：${Utilities.formatDate(new Date(), tz, 'yyyy/MM/dd HH:mm')}`).setFontColor('#666666');
  sheet.getRange(4, 1, 1, header.length).setValues([header])
    .setFontWeight('bold').setBackground('#eef2f7');
  if (body.length > 0) {
    const n = body.length;
    sheet.getRange(5, 1, n, header.length).setValues(body);
    sheet.getRange(5, 2, n, 3).setNumberFormat('#,##0');
    sheet.getRange(5, 5, n, 1).setNumberFormat('0.00%');
    sheet.getRange(5, 6, n, 1).setNumberFormat('#,##0');
    sheet.getRange(5, 7, n, 1).setNumberFormat('#,##0');
    sheet.getRange(5, 8, n, 1).setNumberFormat('0.00%');
    sheet.getRange(5, 9, n, 2).setNumberFormat('#,##0');
    sheet.getRange(5, 11, n, 1).setNumberFormat('+0.0%;-0.0%;0.0%');
    sheet.getRange(4 + n, 1, 1, header.length).setFontWeight('bold').setBorder(true, null, null, null, null, null);
  }
  sheet.autoResizeColumns(1, header.length);
  SpreadsheetApp.flush(); // PDF化の前に書き込みを確定させる
  return sheet;
}

/** 1シートだけをA4横・幅合わせでPDFにする。 */
function exportSheetAsPdf_(ss, sheet, fileName) {
  const params = {
    format: 'pdf', gid: sheet.getSheetId(), size: 'A4', portrait: 'false', fitw: 'true',
    gridlines: 'false', printtitle: 'false', sheetnames: 'false', pagenum: 'UNDEFINED',
  };
  const query = Object.keys(params).map((k) => `${k}=${encodeURIComponent(params[k])}`).join('&');
  const url = `https://docs.google.com/spreadsheets/d/${ss.getId()}/export?${query}`;
  const res = UrlFetchApp.fetch(url, {
    headers: { Authorization: `Bearer ${ScriptApp.getOAuthToken()}` },
    muteHttpExceptions: true,
  });
  if (res.getResponseCode() !== 200) throw new Error(`PDF出力に失敗しました（${res.getResponseCode()}）`);
  return res.getBlob().setName(fileName);
}

function savePdf_(blob, folderId) {
  const folder = folderId ? DriveApp.getFolderById(folderId) : DriveApp.getRootFolder();
  return folder.createFile(blob);
}

function summaryText_(week, cur, prev, tz) {
  const yen = (v) => (v === '' ? '—' : `${Math.round(v).toLocaleString('ja-JP')}円`);
  const pct = (v) => (v === '' ? '—' : `${v > 0 ? '+' : ''}${(v * 100).toFixed(1)}%`);
  const cpa = ratio_(cur.cost, cur.conversions);
  const prevCpa = ratio_(prev.cost, prev.conversions);
  return [
    `期間：${period_(week, tz)}`,
    `費用：${yen(cur.cost)}（前週比 ${pct(change_(cur.cost, prev.cost))}）`,
    `CV：${cur.conversions}件（前週比 ${pct(change_(cur.conversions, prev.conversions))}）`,
    `CPA：${yen(cpa)}（前週比 ${pct(change_(cpa, prevCpa))}）`,
  ].join('\n');
}

function period_(week, tz) {
  const last = new Date(week.end.getTime() - DAY_MS);
  return `${Utilities.formatDate(week.start, tz, 'yyyy/MM/dd')}〜${Utilities.formatDate(last, tz, 'MM/dd')}`;
}

/** 毎週月曜の朝に runWeeklyReport を実行するトリガーを（重複なく）設定する。 */
function installWeeklyTrigger() {
  ScriptApp.getProjectTriggers()
    .filter((t) => t.getHandlerFunction() === 'runWeeklyReport')
    .forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('runWeeklyReport')
    .timeBased()
    .onWeekDay(ScriptApp.WeekDay.MONDAY)
    .atHour(CONFIG.TRIGGER_HOUR)
    .create();
}

/** 動作確認用：「データ」シートに直近35日分のダミーデータを作る。 */
function createDummyData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(CONFIG.SOURCE_SHEET) || ss.insertSheet(CONFIG.SOURCE_SHEET);
  sheet.clear();
  const campaigns = [
    ['検索｜指名キーワード', 1200, 0.14, 55, 0.085],
    ['検索｜一般キーワード', 5200, 0.048, 160, 0.028],
    ['ディスプレイ｜リターゲティング', 42000, 0.0075, 48, 0.016],
    ['動画｜認知拡大', 65000, 0.0035, 24, 0.0025],
  ];
  const jitter = (s) => 1 + (Math.random() * 2 - 1) * s;
  const today = new Date();
  const rows = [['日付', 'キャンペーン', '表示回数', 'クリック', '費用', 'CV']];
  for (let i = 35; i >= 1; i--) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    campaigns.forEach(([name, imp, ctr, cpc, cvr]) => {
      const impressions = Math.round(imp * jitter(0.15));
      const clicks = Math.round(impressions * ctr * jitter(0.15));
      const cost = Math.round(clicks * cpc * jitter(0.1));
      const conversions = Math.round(clicks * cvr * jitter(0.5));
      rows.push([date, name, impressions, clicks, cost, conversions]);
    });
  }
  sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  sheet.getRange(2, 1, rows.length - 1, 1).setNumberFormat('yyyy/mm/dd');
  sheet.getRange(1, 1, 1, rows[0].length).setFontWeight('bold');
}
