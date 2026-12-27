import { statusText } from "@/src/components/shared/StatusBadge";
import { formatMoment, momentDate, money } from "@/src/lib/format";
import { methodName } from "@/src/lib/options";
import type { Invoice } from "@/src/types/office.types";
import type { Hospital } from "@/src/types/setting.types";
import { Sheet, type Part } from "./sheet";

// The font inside a PDF has no taka sign
const taka = (paisa: number) => money(paisa).replace("৳", "Tk ");

export async function billPdf(bill: Invoice, hospital: Hospital) {
  const sheet = await Sheet.create(`Bill ${bill.invoiceNo}`, hospital.paperSize);
  const { left, width } = sheet;
  const { patientId: patient } = bill;
  await sheet.prepare(hospital.name, hospital.address, hospital.invoiceNote, patient.name, patient.address, bill.voidReason, ...bill.items.map((i) => i.description), ...(bill.refunds ?? []).map((r) => r.reason), ...bill.payments.map((p) => `${p.reference ?? ""}${p.receivedBy}`));

  const head = await sheet.letterhead(hospital, { x: left, width: width * 0.6 });
  const side = await sheet.stack([{ text: `Bill ${bill.invoiceNo}`, size: 12, bold: true }, { text: momentDate(bill.createdAt), color: "soft" }, { text: statusText(bill.status), bold: true }], { x: left + width * 0.6, width: width * 0.4, align: "right" });
  sheet.y += Math.max(head, side) + 10;
  sheet.rule({ color: "teal", thickness: 1.5, gap: 12 });

  await sheet.flow({ text: patient.name, size: 12, bold: true });
  await sheet.flow({ text: [patient.patientNo, patient.phone, patient.address].filter(Boolean).join(", "), color: "soft", gap: 14 });

  const columns = [0.5, 0.12, 0.18, 0.2];
  const row = (texts: string[], look: Omit<Part, "text">, gap: number) => {
    let x = left;
    return sheet.row(
      texts.map((text, i) => {
        const cell = { ...look, text, x, width: width * columns[i]! - (i ? 0 : 8), align: i ? ("right" as const) : ("left" as const) };
        x += width * columns[i]!;
        return cell;
      }),
      gap,
    );
  };
  await row(["Item", "Quantity", "Price", "Amount"], { size: 8.5, color: "soft" }, 5);
  sheet.rule({ gap: 7 });
  for (const item of bill.items) {
    await row([item.description, String(item.quantity), taka(item.unitPrice), taka(item.amount)], { size: 9.5 }, 5);
    sheet.rule({ gap: 7 });
  }

  const refunded = bill.refunded ?? 0;
  const from = left + width * 0.5;
  const sum = (name: string, value: number, bold = false) => sheet.row([{ text: name, bold, x: from, width: width * 0.25 }, { text: taka(value), bold, x: from + width * 0.25, width: width * 0.25, align: "right" }], 3);
  sheet.need(90);
  await sum("Subtotal", bill.subtotal);
  if (bill.discount) await sum("Discount", -bill.discount);
  await sum("Total", bill.total, true);
  await sum("Paid", bill.paid);
  if (refunded) await sum("Refunded", -refunded);
  sheet.y += 3;
  sheet.rule({ from, gap: 6 });
  await sum("Still due", bill.status === "void" ? 0 : bill.due, true);
  sheet.y += 12;

  if (bill.voidReason) await sheet.flow({ text: `This bill was voided: ${bill.voidReason}`, bold: true, gap: 10 });
  const moves = [
    ...bill.payments.map((p) => ({ at: p.at, amount: p.amount, text: [`Paid by ${methodName(p.method)}`, p.reference].filter(Boolean).join(", "), who: `received by ${p.receivedBy}` })),
    ...(bill.refunds ?? []).map((r) => ({ at: r.at, amount: -r.amount, text: `Refund by ${methodName(r.method)}: ${r.reason}`, who: `given by ${r.refundedBy}` })),
  ];
  if (moves.length) {
    sheet.need(50);
    await sheet.flow({ text: "Payments", size: 11, bold: true, gap: 4 });
    for (const m of moves) await sheet.row([{ text: `${m.text}\n${formatMoment(m.at)}, ${m.who}`, size: 9, x: left, width: width * 0.75 }, { text: taka(m.amount), size: 9, bold: true, x: left + width * 0.75, width: width * 0.25, align: "right" }], 5);
  }
  if (hospital.invoiceNote) {
    sheet.y += 10;
    await sheet.flow({ text: hospital.invoiceNote, size: 9, color: "soft" });
  }
  return sheet.file();
}
