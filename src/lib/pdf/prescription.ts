import { age, formatDate, label, momentDate } from "@/src/lib/format";
import type { Prescription } from "@/src/types/care.types";
import type { Hospital } from "@/src/types/setting.types";
import { Sheet } from "./sheet";

export async function prescriptionPdf(p: Prescription, hospital: Hospital) {
  const sheet = await Sheet.create(`Prescription ${p.prescriptionNo}`, hospital.paperSize);
  const { left, width } = sheet;
  const { doctorId: doctor, patientId: patient } = p;
  await sheet.prepare(hospital.name, hospital.address, doctor.name, doctor.qualifications, doctor.specialization, patient.name, p.diagnosis, p.advice, ...p.medicines.flatMap((m) => Object.values(m)));

  const half = width / 2 - 10;
  const head = await sheet.stack([{ text: doctor.name, size: 14, bold: true }, { text: doctor.qualifications ?? "", size: 9.5 }, { text: doctor.specialization ?? "", size: 9.5, color: "soft" }, { text: `BMDC ${doctor.bmdcNo}`, size: 9.5, color: "soft" }], { x: left, width: half });
  const side = await sheet.letterhead(hospital, { x: left + width / 2 + 10, width: half });
  sheet.y += Math.max(head, side) + 10;
  sheet.rule({ color: "teal", thickness: 1.5, gap: 12 });

  const facts = [["Patient", patient.name], ["Age", age(patient.dateOfBirth)], ["Gender", label(patient.gender)], ["Patient number", patient.patientNo], ["Date", momentDate(p.createdAt)], ["Prescription", p.prescriptionNo]];
  for (let i = 0; i < facts.length; i += 3) {
    const three = facts.slice(i, i + 3).map((fact, n) => ({ fact, x: left + (width / 3) * n, width: width / 3 - 8 }));
    await sheet.row(three.map(({ fact, ...place }) => ({ text: fact[0]!, size: 8.5, color: "soft", ...place })));
    await sheet.row(three.map(({ fact, ...place }) => ({ text: fact[1]!, bold: true, ...place })), 6);
  }
  sheet.rule({ gap: 14 });
  if (p.diagnosis) await sheet.flow({ text: `Diagnosis: ${p.diagnosis}`, bold: true, gap: 12 });

  await sheet.flow({ text: "Rx", size: 20, bold: true, color: "teal", gap: 6 });
  for (const [i, m] of p.medicines.entries()) {
    sheet.need(48);
    const at = { x: left + 22, width: width - 22 };
    await sheet.row([{ text: `${i + 1}.`, size: 11, color: "soft", x: left, width: 20 }, { text: m.name, size: 11, bold: true, ...at }]);
    const how = [m.dose, m.frequency, m.instructions].filter(Boolean).join(", ");
    if (how) await sheet.row([{ text: how, ...at }]);
    if (m.duration) await sheet.row([{ text: `For ${m.duration}`, color: "soft", ...at }]);
    sheet.y += 8;
  }
  if (p.advice) {
    sheet.need(40);
    sheet.y += 6;
    await sheet.flow({ text: "Advice", size: 11, bold: true, gap: 2 });
    await sheet.flow({ text: p.advice, gap: 8 });
  }
  if (p.followUpDate) await sheet.flow({ text: `Come back on ${formatDate(p.followUpDate)}.`, bold: true });

  sheet.need(70);
  sheet.y += 50;
  const signature = { x: left + width - 170, width: 170 };
  sheet.rule({ from: signature.x, gap: 5 });
  await sheet.row([{ text: `Signature, ${doctor.name}`, size: 9, align: "right", ...signature }]);
  return sheet.file();
}
