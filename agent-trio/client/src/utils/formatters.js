import { jsPDF } from 'jspdf';

export function formatINR(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function exportEventReportPDF(event, plan) {
  const doc = new jsPDF();
  let y = 18;

  doc.setFontSize(20);
  doc.setTextColor(99, 102, 241);
  doc.text('AGENT TRIO — EVENT REPORT', 14, y);
  y += 10;

  doc.setFontSize(12);
  doc.setTextColor(30, 41, 59);
  doc.text(`Event: ${event.event_name} (${event.event_type})`, 14, y);
  y += 7;
  doc.text(`Date: ${event.event_date} | Time: ${event.start_time} - ${event.end_time}`, 14, y);
  y += 7;
  doc.text(`Location: ${event.location} | Guests: ${event.guest_count}`, 14, y);
  y += 7;
  doc.text(
    `Budget: ${formatINR(event.budget)} | Status: ${plan.validation_status?.toUpperCase()} | Score: ${plan.review_score}/100`,
    14,
    y
  );
  y += 12;

  // Budget Breakdown
  doc.setFontSize(14);
  doc.setTextColor(99, 102, 241);
  doc.text('Budget Breakdown', 14, y);
  y += 8;
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  (plan.budget_breakdown?.categories || []).forEach((cat) => {
    doc.text(`• ${cat.name}: ${formatINR(cat.allocated)} — ${cat.reason || ''}`, 16, y);
    y += 6;
  });
  y += 6;

  // Schedule
  doc.setFontSize(14);
  doc.setTextColor(99, 102, 241);
  doc.text('Event Schedule', 14, y);
  y += 8;
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  (plan.schedule || []).forEach((item) => {
    if (y > 270) {
      doc.addPage();
      y = 18;
    }
    doc.text(`${item.time} - ${item.endTime}: ${item.activity} (${item.responsible})`, 16, y);
    y += 6;
  });

  doc.save(`${event.event_name.replace(/\s+/g, '_')}_AgentTrio_Report.pdf`);
}
