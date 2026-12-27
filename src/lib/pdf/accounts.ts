import { formatMoment } from "@/src/lib/format";
import { roleName } from "@/src/lib/options";
import type { Account, AccountAccess } from "@/src/types/auth.types";
import type { Hospital } from "@/src/types/setting.types";
import { Sheet, type Part } from "./sheet";

/** Who can sign in, on A4. It never holds a password. */
export async function accountListPdf(accounts: Account[], hospital: Hospital) {
  const sheet = await Sheet.create("Accounts", "A4");
  const { left, width } = sheet;
  await sheet.prepare(hospital.name, hospital.address, ...accounts.map((a) => a.name));
  const head = await sheet.letterhead(hospital, { x: left, width: width * 0.6 });
  const side = await sheet.stack([{ text: "Accounts", size: 12, bold: true }, { text: formatMoment(new Date().toISOString()), color: "soft" }, { text: `${accounts.length} in total`, color: "soft" }], { x: left + width * 0.6, width: width * 0.4, align: "right" });
  sheet.y += Math.max(head, side) + 10;
  sheet.rule({ color: "teal", thickness: 1.5, gap: 12 });

  const columns = [0.23, 0.17, 0.15, 0.26, 0.19];
  const row = (texts: string[], look: Omit<Part, "text">) => {
    let x = left;
    return sheet.row(
      texts.map((text, i) => {
        const cell = { ...look, text, x, width: width * columns[i]! - 8 };
        x += width * columns[i]!;
        return cell;
      }),
      5,
    );
  };
  await row(["Name", "Username", "Mobile number", "Email", "Role"], { size: 8.5, color: "soft" });
  sheet.rule({ gap: 6 });
  for (const a of accounts) {
    await row([a.name, a.username ?? "Not chosen", a.phone, a.email ?? "", a.isActive ? roleName(a.role) : `${roleName(a.role)} (closed)`], { size: 8.5 });
    sheet.rule({ gap: 6 });
  }
  return sheet.file();
}

/** The paper to hand over with a new temporary password. */
export async function accessSlipPdf(access: Partial<AccountAccess>, hospital: Hospital) {
  const sheet = await Sheet.create("Your login", hospital.paperSize);
  const { left, width } = sheet;
  await sheet.prepare(hospital.name, hospital.address, access.name);
  sheet.y += (await sheet.letterhead(hospital, { x: left, width })) + 10;
  sheet.rule({ color: "teal", thickness: 1.5, gap: 16 });
  await sheet.flow({ text: "Your login", size: 16, bold: true, gap: 4 });
  if (access.name) await sheet.flow({ text: access.name, size: 12, gap: 10 });
  const facts = [["Sign in at", `${window.location.origin}/login`], ["Username", access.username], ["Mobile number", access.phone], ["Temporary password", access.temporaryPassword]] as const;
  for (const [name, value] of facts) if (value) await sheet.row([{ text: name, color: "soft", x: left, width: width * 0.35 }, { text: value, size: 12, bold: true, x: left + width * 0.35, width: width * 0.65 }], 6);
  sheet.y += 8;
  await sheet.flow({ text: "You choose your own password the first time you sign in. Keep this paper to yourself, and destroy it after that.", size: 9.5, color: "soft" });
  return sheet.file();
}

let frame: HTMLIFrameElement | undefined;
/** Opens the browser's print window for a PDF, without leaving the page. */
export function printPdf(file: Blob) {
  // Kept until the next print, because the print window still reads it
  if (frame) {
    URL.revokeObjectURL(frame.src);
    frame.remove();
  }
  frame = document.createElement("iframe");
  frame.title = "Print";
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  frame.onload = () => {
    frame?.contentWindow?.focus();
    frame?.contentWindow?.print();
  };
  frame.src = URL.createObjectURL(file);
  document.body.append(frame);
}
