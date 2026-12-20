// Studyhack 교재 주문 서버 (Google Apps Script, 구글 시트에 연결해서 사용)
//
// 설치
// 1. 새 구글 시트 > 확장 프로그램 > Apps Script 에 이 파일 내용을 붙여넣는다.
// 2. 교재 PDF를 본인 구글 드라이브에 비공개로 올린다.
// 3. 프로젝트 설정 > 스크립트 속성에 PDF_교재ID (예: PDF_nt1, PDF_geo2) 이름으로 드라이브 파일 ID를 넣는다.
//    파일 ID가 없는 교재는 주문을 받지 않는다. 자동 입금 확인을 쓰려면 DEPOSIT_KEY(긴 임의 문자열)도 넣는다.
// 4. setup 함수를 한 번 실행하고 권한을 허용한다.
// 5. 배포 > 새 배포 > 웹 앱 (실행: 나, 액세스: 모든 사용자) 주소를 store.js 의 ORDER_URL 에 넣는다.
//
// 발송
// - 수동: 시트의 "입금확인" 칸을 체크하면 그 주문의 이메일로 PDF가 간다.
// - 자동: 입금 알림을 받는 프로그램이 웹 앱 주소로 아래 JSON을 POST 하면 입금자명·금액이 맞는 주문에 PDF가 간다.
//   {"type":"deposit","key":"DEPOSIT_KEY 값","name":"입금자명","amount":9900}

// 과목, 단계, 가격은 store.js 와 같아야 한다. 교재 ID = 과목 ID + 단계 순서 (예: geo2 = 기하 중급)
const SUBJECTS = { nt: "정수론", geo: "기하", alg: "대수", comb: "조합", pc: "물리화학", ac: "분석화학" };
const LEVELS = [["초급", 9900], ["중급", 9900], ["고급", 9900], ["기출", 9900]];
const BOOKS = {};
Object.keys(SUBJECTS).forEach((s) => LEVELS.forEach(([level, price], i) => {
  BOOKS[s + (i + 1)] = { name: "Studyhack " + SUBJECTS[s] + " " + level, price: price };
}));
const HEADER = ["신청시각", "주문번호", "교재ID", "교재", "금액", "입금자명", "이메일", "입금확인", "발송시각", "오류"];
const COL = { ORDER_NO: 2, BOOK: 3, AMOUNT: 5, NAME: 6, EMAIL: 7, PAID: 8, SENT: 9, ERROR: 10 };

const prop = (key) => PropertiesService.getScriptProperties().getProperty(key);
const orders = () => SpreadsheetApp.getActiveSpreadsheet().getSheetByName("주문");
const squash = (s) => String(s).replace(/\s/g, "");
const reply = (body) => ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!orders()) ss.insertSheet("주문").appendRow(HEADER);
  if (!ScriptApp.getProjectTriggers().some((t) => t.getHandlerFunction() === "onPaidChecked")) {
    ScriptApp.newTrigger("onPaidChecked").forSpreadsheet(ss).onEdit().create();
  }
}

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents) || {}; } catch (x) { return reply({ ok: false, message: "잘못된 요청입니다." }); }
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    return reply(body.type === "deposit" ? deposit(body) : order(body));
  } catch (x) {
    console.error(x);
    return reply({ ok: false, message: "처리하지 못했습니다. 잠시 후 다시 시도해 주세요." });
  } finally {
    lock.releaseLock();
  }
}

function order(body) {
  const id = String(body.book);
  const book = Object.prototype.hasOwnProperty.call(BOOKS, id) ? BOOKS[id] : null;
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  if (!book) return { ok: false, message: "교재를 찾을 수 없습니다." };
  if (!prop("PDF_" + id)) return { ok: false, message: "아직 판매를 준비하고 있는 교재입니다." };
  // 첫 글자를 제한해 시트 수식(=, +, -, @)으로 해석되는 입력을 막는다
  if (!/^[가-힣A-Za-z][가-힣A-Za-z0-9 ]{1,19}$/.test(name)) return { ok: false, message: "입금자명은 한글이나 영문으로 시작해 2~20자로 적어 주세요." };
  if (email.length > 100 || !/^[A-Za-z0-9][A-Za-z0-9._%+-]*@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)) return { ok: false, message: "이메일 주소를 확인해 주세요." };

  const sheet = orders();
  const orderNo = "SH" + Utilities.formatDate(new Date(), "Asia/Seoul", "yyMMdd") + "-" + Utilities.getUuid().slice(0, 6).toUpperCase();
  sheet.appendRow([new Date(), orderNo, id, book.name, book.price, name, email, false, "", ""]);
  sheet.getRange(sheet.getLastRow(), COL.PAID).insertCheckboxes();
  return { ok: true, orderNo: orderNo, amount: book.price };
}

function deposit(body) {
  const key = prop("DEPOSIT_KEY");
  if (!key || body.key !== key) return { ok: false, message: "권한이 없습니다." };
  const sheet = orders();
  const matches = sheet.getDataRange().getValues()
    .map((v, i) => ({ row: i + 1, v: v }))
    .filter((o) => o.row > 1 && !o.v[COL.SENT - 1] &&
      o.v[COL.AMOUNT - 1] === Number(body.amount) && squash(o.v[COL.NAME - 1]) === squash(body.name));
  // 이름과 금액이 같은 주문이 서로 다른 사람 것이면 보내지 않고 직접 확인하게 둔다
  const people = new Set(matches.map((o) => String(o.v[COL.EMAIL - 1]).toLowerCase()));
  if (people.size !== 1) return { ok: false, message: people.size ? "같은 이름의 주문이 여러 건입니다. 시트에서 확인해 주세요." : "맞는 주문이 없습니다." };
  const row = matches[0].row;
  sheet.getRange(row, COL.PAID).setValue(true);
  return sendBook(sheet, row) ? { ok: true, orderNo: matches[0].v[COL.ORDER_NO - 1] } : { ok: false, message: "메일을 보내지 못했습니다. 시트의 오류 칸을 확인해 주세요." };
}

function onPaidChecked(e) {
  const sheet = e.range.getSheet();
  if (sheet.getName() !== "주문" || e.range.getColumn() !== COL.PAID) return;
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    for (let row = Math.max(2, e.range.getRow()); row <= e.range.getLastRow(); row++) {
      if (sheet.getRange(row, COL.PAID).getValue() === true) sendBook(sheet, row);
    }
  } finally {
    lock.releaseLock();
  }
}

function sendBook(sheet, row) {
  const v = sheet.getRange(row, 1, 1, HEADER.length).getValues()[0];
  if (v[COL.SENT - 1] || !v[COL.EMAIL - 1]) return false;
  const id = v[COL.BOOK - 1];
  try {
    MailApp.sendEmail({
      to: v[COL.EMAIL - 1],
      name: "Study hack",
      subject: "[Study hack] " + BOOKS[id].name + " PDF를 보내 드립니다",
      body: v[COL.NAME - 1] + "님, 입금이 확인되어 교재 PDF를 첨부합니다.\n\n" +
        "교재: " + BOOKS[id].name + "\n주문번호: " + v[COL.ORDER_NO - 1] + "\n\n" +
        "구매한 학생 본인의 학습용으로만 이용할 수 있으며, 무단 복제·공유·재판매를 금합니다.\n파일이 열리지 않으면 이 메일에 답장해 주세요.\n\nStudy hack",
      attachments: [DriveApp.getFileById(prop("PDF_" + id)).getBlob().setName(BOOKS[id].name + ".pdf")],
    });
  } catch (x) {
    sheet.getRange(row, COL.ERROR).setValue(String(x.message));
    return false;
  }
  sheet.getRange(row, COL.SENT).setValue(new Date());
  sheet.getRange(row, COL.ERROR).setValue("");
  return true;
}
