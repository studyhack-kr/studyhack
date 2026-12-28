// ✏️ 입금 계좌, 주문 접수 주소, 교재 목록은 여기서 바꿉니다
var STORE = {
  ORDER_URL: "https://script.google.com/macros/s/AKfycbx7f5iA7kkHeGX_r6qCGYN5et1VieuCtgZQg7hMscNtQq9P7CLXJqDeES84Hdu1UWcDgA/exec", // order-server/Code.gs 를 배포하고 받은 웹 앱 주소
  BANK: { name: "우리은행", number: "1002-439-281922", holder: "김건우" },
  // 과목, 단계, 가격은 order-server/Code.gs 와 같아야 합니다
  SUBJECTS: [
    { id: "nt", name: "정수론" }, { id: "geo", name: "기하" }, { id: "alg", name: "대수" },
    { id: "comb", name: "조합" }, { id: "pc", name: "물리화학" }, { id: "ac", name: "분석화학" }
  ],
  LEVELS: [
    { name: "초급", price: 9900, desc: "처음 시작하는 학생을 위한 {과목} 초급 교재" },
    { name: "중급", price: 9900, desc: "초급을 마친 학생을 위한 {과목} 중급 교재" },
    { name: "고급", price: 9900, desc: "중급을 마친 학생을 위한 {과목} 고급 교재" },
    { name: "기출", price: 9900, desc: "{과목} 기출 문제를 모아 푸는 교재" }
  ],
  // 소개 문구나 미리보기가 따로 있는 교재 (교재 ID = 과목 ID + 단계 순서)
  EXTRA: {
    nt1: { desc: "나눗셈과 나머지에서 시작해 약수, 소수, 최대공약수, 진법까지. 영재원·영재고 수학의 첫 단추를 끼우는 정수론 입문서",
      pages: ["img/books/nt1-v2-1.jpg", "img/books/nt1-v2-2.jpg", "img/books/nt1-v2-3.jpg"] },
    nt2: { desc: "위수와 원시근에서 시작해 이차잉여, 연분수, 펠 방정식까지. 초급에서 배운 합동식을 문제 푸는 도구로 쓰는 정수론 두 번째 책",
      pages: ["img/books/nt2-p1.jpg", "img/books/nt2-p2.jpg", "img/books/nt2-p3.jpg"] },
    nt3: { desc: "이차 상호법칙과 가우스 정수에서 시작해 원시근의 존재, 암호, 펠 방정식 완전 풀이까지. 정리를 스스로 증명하는 올림피아드 대비 정수론 세 번째 책",
      pages: ["img/books/nt3-p1.jpg", "img/books/nt3-p2.jpg", "img/books/nt3-p3.jpg"] },
    nt4: { desc: "합동식, 진법, 오일러 정리부터 위수와 이차잉여까지 자주 나오는 12개 유형. 영재원·영재고·올림피아드 출제 경향을 담은 정수론 유형편",
      pages: ["img/books/nt4-p1.jpg", "img/books/nt4-p2.jpg", "img/books/nt4-p3.jpg"] },
    geo1: { desc: "점과 직선에서 시작해 삼각형의 합동과 닮음, 피타고라스 정리, 원, 사인법칙까지. 그림으로 생각하는 기하의 첫 단추",
      pages: ["img/books/geo1-p1.jpg", "img/books/geo1-p2.jpg", "img/books/geo1-p3.jpg"] },
    geo2: { desc: "방멱과 근축에서 시작해 구점원, 심슨선, 톨레미 정리, 변환까지. 초급에서 배운 원과 삼각형의 정리를 이어 보는 기하 두 번째 책",
      pages: ["img/books/geo2-p1.jpg", "img/books/geo2-p2.jpg", "img/books/geo2-p3.jpg"] },
    geo3: { desc: "데자르그·파스칼 정리와 반전에서 시작해 미켈 점, 기하 부등식과 극값까지. 증명을 스스로 완성하는 올림피아드 대비 기하 세 번째 책",
      pages: ["img/books/geo3-p1.jpg", "img/books/geo3-p2.jpg", "img/books/geo3-p3.jpg"] },
    geo4: { desc: "영재원·영재고·올림피아드에서 자주 나오는 기하 문제를 12개 유형으로 나눠 대표 풀이와 실전 문제로 정리한 기하 유형편",
      pages: ["img/books/geo4-p1.jpg", "img/books/geo4-p2.jpg", "img/books/geo4-p3.jpg"] },
    alg1: { desc: "식의 계산에서 시작해 방정식, 부등식, 함수, 지수와 로그, 수열까지. 문자로 생각하는 대수의 첫 단추",
      pages: ["img/books/alg1-p1.jpg", "img/books/alg1-p2.jpg", "img/books/alg1-p3.jpg"] },
    alg2: { desc: "고차방정식과 대칭식에서 시작해 부등식 증명, 점화식, 복소수, 함수방정식, 극한과 행렬까지. 초급에서 이어지는 대수 두 번째 책",
      pages: ["img/books/alg2-p1.jpg", "img/books/alg2-p2.jpg", "img/books/alg2-p3.jpg"] },
    alg3: { desc: "비에타 공식과 부등식 증명에서 시작해 생성함수, 함수방정식, 젠센 부등식까지. 증명을 완성하는 올림피아드 대비 대수 세 번째 책",
      pages: ["img/books/alg3-p1.jpg", "img/books/alg3-p2.jpg", "img/books/alg3-p3.jpg"] },
    alg4: { desc: "영재원·영재고·올림피아드에서 자주 나오는 대수 문제를 12개 유형으로 나눠 대표 풀이와 실전 문제로 정리한 대수 유형편",
      pages: ["img/books/alg4-p1.jpg", "img/books/alg4-p2.jpg", "img/books/alg4-p3.jpg"] },
    comb1: { desc: "경우의 수에서 시작해 순열과 조합, 이항정리, 비둘기집 원리, 확률, 경로 세기와 게임까지. 나무그림과 표로 빠짐없이 세는 조합의 첫 단추",
      pages: ["img/books/comb1-p1.jpg", "img/books/comb1-p2.jpg", "img/books/comb1-p3.jpg"] },
    comb2: { desc: "교란순열과 카탈란 수에서 시작해 생성함수, 기댓값, 그래프 이론, 불변량과 극단 원리까지. 왜 그 수가 되는지 증명하는 조합 두 번째 책",
      pages: ["img/books/comb2-p1.jpg", "img/books/comb2-p2.jpg", "img/books/comb2-p3.jpg"] },
    comb3: { desc: "생성함수 심화와 램지 이론에서 시작해 확률적 방법, 조합 기하, 이중 세기, 게임 이론까지. 존재를 증명하는 올림피아드 대비 조합 세 번째 책",
      pages: ["img/books/comb3-p1.jpg", "img/books/comb3-p2.jpg", "img/books/comb3-p3.jpg"] },
    comb4: { desc: "줄 세우기와 뽑기, 분배, 포함과 배제부터 기댓값, 격자 경로, 색칠·불변량, 게임 전략까지 자주 나오는 12개 유형. 영재원·영재고·올림피아드 출제 경향을 담은 조합 유형편",
      pages: ["img/books/comb4-p1.jpg", "img/books/comb4-p2.jpg", "img/books/comb4-p3.jpg"] }
  }
};

(function () {
  var $ = function (id) { return document.getElementById(id); };
  var won = function (n) { return n.toLocaleString("ko-KR") + "원"; };
  var title = function (b) { return "Studyhack " + b.subject + " " + b.level; };
  var picked = { subject: "전체", level: "전체" }, current = null;
  var BOOKS = [];
  STORE.SUBJECTS.forEach(function (s) {
    STORE.LEVELS.forEach(function (l, i) {
      var id = s.id + (i + 1), extra = STORE.EXTRA[id] || {};
      BOOKS.push({ id: id, subject: s.name, level: l.name, price: l.price, desc: extra.desc || l.desc.replace("{과목}", s.name), pages: extra.pages });
    });
  });

  function filter(key, options) {
    var box = $(key);
    box.innerHTML = ["전체"].concat(options.map(function (o) { return o.name; })).map(function (n) {
      return '<button type="button" data-name="' + n + '" aria-pressed="' + (n === "전체") + '">' + n + '</button>';
    }).join("");
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      picked[key] = b.dataset.name;
      press(box.querySelectorAll("button"), b);
      render();
    });
  }

  function render() {
    var q = $("q").value.replace(/\s/g, "").toLowerCase();
    var list = BOOKS.filter(function (b) {
      return (picked.subject === "전체" || b.subject === picked.subject) && (picked.level === "전체" || b.level === picked.level) && title(b).replace(/\s/g, "").toLowerCase().indexOf(q) >= 0;
    });
    $("count").innerHTML = "총 <b>" + list.length + "</b>권";
    $("empty").hidden = list.length > 0;
    $("items").innerHTML = list.map(function (b) {
      return '<li class="item">' +
        '<div class="cover" aria-hidden="true"><b>Studyhack<br>' + b.subject + ' ' + b.level + '</b><i></i><div class="logo">Studyhack.</div></div>' +
        '<div><h3>' + title(b) + '</h3><p class="meta">Study hack · PDF</p>' +
        '<p class="price">소장<b>' + won(b.price) + '</b></p><p class="desc">' + b.desc + '</p>' +
        '<div class="acts"><button class="btn" type="button" data-buy="' + b.id + '" aria-label="' + title(b) + ' 구매하기">구매하기</button>' +
        (b.pages ? '<button class="btn ghost" type="button" data-preview="' + b.id + '" aria-label="' + title(b) + ' 미리보기">미리보기</button>' : '') +
        '</div></div></li>';
    }).join("");
  }

  function press(buttons, on) {
    buttons.forEach(function (b) { b.setAttribute("aria-pressed", b === on); });
  }
  function find(id) { return BOOKS.filter(function (b) { return b.id === id; })[0]; }

  function openBuy(b) {
    current = b;
    $("buy-title").textContent = title(b);
    $("b-bank").textContent = STORE.BANK.name;
    $("b-number").textContent = STORE.BANK.number;
    $("b-holder").textContent = STORE.BANK.holder;
    $("b-price").textContent = won(b.price);
    $("copy").textContent = "계좌번호 복사";
    $("err").textContent = "";
    $("order").hidden = false;
    $("done").hidden = true;
    $("buy").showModal();
  }

  function openPreview(b) {
    $("pv-title").textContent = title(b) + " 미리보기";
    $("pages").innerHTML = b.pages.map(function (src, i) {
      return '<a href="' + src + '" target="_blank" rel="noopener"><img src="' + src + '" alt="' + title(b) + ' 샘플 ' + (i + 1) + '쪽, 새 창에서 크게 보기" width="900" height="1273"></a>';
    }).join("");
    $("preview").showModal();
  }

  filter("subject", STORE.SUBJECTS);
  filter("level", STORE.LEVELS);
  // KMO 설명의 "책 보기"를 누르면 그 과목만 골라 보여 준다
  document.querySelectorAll("[data-go]").forEach(function (a) {
    a.addEventListener("click", function () {
      $("q").value = "";
      $("level").querySelector('[data-name="전체"]').click();
      $("subject").querySelector('[data-name="' + a.dataset.go + '"]').click();
    });
  });
  $("q").addEventListener("input", render);
  document.querySelector(".view").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    press(document.querySelectorAll(".view button"), b);
    $("items").classList.toggle("grid", b.dataset.view === "grid");
  });
  $("items").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.buy) openBuy(find(b.dataset.buy));
    else openPreview(find(b.dataset.preview));
  });
  document.querySelectorAll("dialog").forEach(function (d) {
    d.addEventListener("click", function (e) {
      if (e.target === d || e.target.closest("[data-close]")) d.close();
    });
  });

  $("copy").addEventListener("click", function () {
    navigator.clipboard.writeText(STORE.BANK.name + " " + STORE.BANK.number).then(
      function () { $("copy").textContent = "복사했습니다"; },
      function () { $("copy").textContent = "복사하지 못했습니다. 번호를 길게 눌러 복사해 주세요"; });
  });

  $("order").addEventListener("submit", async function (e) {
    e.preventDefault();
    var f = e.target, book = current, email = f.email.value.trim(), name = f.elements.name.value.trim();
    $("err").textContent = "";
    $("submit").disabled = true;
    $("submit").textContent = "신청하는 중";
    try {
      if (!STORE.ORDER_URL) throw new Error("아직 주문 접수를 열지 않았습니다.");
      var res, data;
      try {
        // Apps Script는 사전 요청(OPTIONS)을 받지 못하므로 헤더 없이 text/plain 으로 보낸다
        res = await fetch(STORE.ORDER_URL, { method: "POST", body: JSON.stringify({ type: "order", book: book.id, email: email, name: name }) });
        data = await res.json();
      } catch (x) { throw new Error("신청을 접수하지 못했습니다. 잠시 후 다시 시도해 주세요."); }
      if (!data.ok) throw new Error(data.message);
      $("done").innerHTML = '<h2>신청을 받았습니다</h2><p></p><p></p>';
      var p = $("done").querySelectorAll("p");
      p[0].textContent = "위 계좌로 " + won(data.amount) + "을 '" + name + "' 이름으로 입금해 주세요. 입금이 확인되면 " + email + " 주소로 PDF를 보내 드립니다.";
      p[1].textContent = "주문번호 " + data.orderNo;
      $("order").hidden = true;
      $("done").hidden = false;
      $("buy").scrollTop = 0;
    } catch (x) {
      $("err").textContent = x.message + " 신청이 끝나기 전에는 입금하지 말아 주세요.";
    }
    $("submit").disabled = false;
    $("submit").textContent = "구매 신청하기";
  });

  render();
})();
