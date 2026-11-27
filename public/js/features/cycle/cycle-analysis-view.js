const displayDate = (day) => (day ? day.split("-").reverse().join("/") : "--");
const formatError = new Intl.NumberFormat("vi-VN", {
  maximumFractionDigits: 1,
});

export function renderCycleForecast(forecast, lastPeriodStart, today) {
  const { cycleSamples, periodSamples, range, evaluation } = forecast;
  if (!lastPeriodStart) return "";
  const windowText = range
    ? `<p>Khoảng ngày bắt đầu dự kiến: <strong>${displayDate(range.start)}${range.start === range.end ? "" : ` – ${displayDate(range.end)}`}</strong>. Khoảng này dựa trên chu kỳ ngắn nhất và dài nhất trong các mẫu gần đây.</p>`
    : "<p>Cần ít nhất 3 chu kỳ đã ghi nhận để hiển thị khoảng ngày dự kiến.</p>";
  const sampleText = [
    cycleSamples
      ? `${cycleSamples} mẫu độ dài chu kỳ`
      : "Chu kỳ mặc định 28 ngày · 0 mẫu",
    periodSamples
      ? `${periodSamples} kỳ có ngày kết thúc đã xác nhận`
      : "Thời gian hành kinh mặc định 5 ngày · 0 mẫu",
  ].join(" • ");
  const evaluationText = evaluation
    ? `<p>Thử lại trên ${evaluation.comparisons} kỳ trước. Sai số trung bình của ngày bắt đầu là <strong>${formatError.format(evaluation.averageError)} ngày</strong> với trung bình và <strong>${formatError.format(evaluation.medianError)} ngày</strong> với trung vị. Có ${evaluation.insideRange}/${evaluation.comparisons} kỳ bắt đầu trong khoảng dự kiến khi thử lại.</p><p>Mỗi lần thử chỉ dùng tối đa 6 chu kỳ trước đó. Các số liệu này mô tả lịch sử đã ghi nhận.</p>`
    : "<p>Cần ít nhất 4 chu kỳ đã ghi nhận để thử dự báo trên lịch sử.</p>";
  return `<section class="cycle-analysis-notices" aria-label="Cơ sở dự báo kỳ kinh">${windowText}<p>${sampleText}.</p>${range && range.end < today ? "<p>Khoảng dự kiến đã qua theo lịch sử hiện có.</p>" : ""}<details><summary>So sánh sai số trên lịch sử</summary>${evaluationText}</details></section>`;
}

export function renderCycleOverview(a) {
  return `<div class="stat-grid analysis-stats">${[
    [
      a.averageCycleLength === null ? "--" : `${a.averageCycleLength} ngày`,
      "Chu kỳ trung bình",
    ],
    [
      a.averagePeriodLength === null ? "--" : `${a.averagePeriodLength} ngày`,
      "Số ngày hành kinh trung bình",
    ],
    [displayDate(a.lastPeriodStart), "Kỳ kinh gần nhất"],
    [displayDate(a.nextPeriodStart), "Kỳ kinh tiếp theo dự kiến"],
  ]
    .map(
      ([value, label]) =>
        `<div class="card stat"><b>${value}</b><span>${label}</span></div>`,
    )
    .join("")}</div>`;
}
export function renderCycleNotices(a, { rangeScoped = false } = {}) {
  const messages = [a.cycleNotice, a.periodNotice, a.timingNotice].filter(
    Boolean,
  );
  if (a.cycles?.length === 0 || a.completed?.length === 0)
    messages.unshift(
      rangeScoped
        ? "Khoảng đang xem chưa đủ mẫu để tính cả hai chỉ số trung bình. Dự đoán kỳ tiếp theo vẫn dùng lịch sử gần nhất; chỉ dùng mặc định khi thiếu dữ liệu thực tế."
        : "Khi chưa đủ lịch sử thực tế, ứng dụng dùng chu kỳ 28 ngày và thời gian hành kinh 5 ngày làm mặc định cho chỉ số còn thiếu.",
    );
  return messages.length
    ? `<div class="cycle-analysis-notices">${messages.map((message) => `<p>${message}</p>`).join("")}</div>`
    : "";
}
