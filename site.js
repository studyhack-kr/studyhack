// ✏️ 상담 링크는 여기 한 곳만 바꾸면 모든 페이지에 적용됩니다
window.STUDYHACK = {
  KAKAO_URL: "https://open.kakao.com/o/sms1zZVi"
};
document.querySelectorAll('.js-consult').forEach(function (a) {
  a.href = window.STUDYHACK.KAKAO_URL; a.target = '_blank'; a.rel = 'noopener';
});
