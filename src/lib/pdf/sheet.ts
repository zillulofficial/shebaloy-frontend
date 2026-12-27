import { PDFDocument, rgb, StandardFonts, type PDFFont, type PDFPage } from "pdf-lib";
import { logoUrl } from "@/src/components/shared/Logo";
import type { Hospital } from "@/src/types/setting.types";

const SIZES = { A4: { width: 595.28, height: 841.89, margin: 48 }, A5: { width: 419.53, height: 595.28, margin: 30 } };
const COLORS = { ink: "#12262b", soft: "#5b6b70", teal: "#0f6e78", line: "#d5dde0" };
const LINE_HEIGHT = 1.42;
/** How much sharper than the page the pictures of Bangla text are. */
const SHARPNESS = 4;
/** What the built-in PDF font can write. Everything else, like Bangla, is drawn by the browser. */
const LATIN = /^[\x20-\x7e\xa0-\xff–—‘’“”•…]*$/;

export type Part = { text: string; size?: number; bold?: boolean; color?: keyof typeof COLORS; gap?: number };
export type Cell = Part & { x: number; width: number; align?: "left" | "right" };
type Place = { x: number; width: number; align?: "left" | "right" };

const hex = (color: keyof typeof COLORS) => {
  const value = parseInt(COLORS[color].slice(1), 16);
  return rgb((value >> 16) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255);
};

/** A page that is written from top to bottom and starts a new one when it is full. */
export class Sheet {
  y: number;
  readonly left: number;
  readonly width: number;
  private page: PDFPage;
  private pen = document.createElement("canvas").getContext("2d")!;
  private family = getComputedStyle(document.body).fontFamily;

  private constructor(private doc: PDFDocument, private regular: PDFFont, private strong: PDFFont, private paper: { width: number; height: number; margin: number }) {
    this.page = doc.addPage([paper.width, paper.height]);
    this.y = this.left = paper.margin;
    this.width = paper.width - 2 * paper.margin;
  }

  static async create(title: string, size: "A4" | "A5") {
    const doc = await PDFDocument.create();
    doc.setTitle(title);
    return new Sheet(doc, await doc.embedFont(StandardFonts.Helvetica), await doc.embedFont(StandardFonts.HelveticaBold), SIZES[size]);
  }

  private font = (bold?: boolean) => (bold ? this.strong : this.regular);
  private canvasFont = (size: number, bold?: boolean) => `${bold ? 700 : 400} ${size}px ${this.family}`;

  private measure(text: string, size: number, bold?: boolean) {
    if (LATIN.test(text)) return this.font(bold).widthOfTextAtSize(text, size);
    this.pen.font = this.canvasFont(size, bold);
    return this.pen.measureText(text).width;
  }

  private wrap({ text, size = 10, bold }: Part, width: number) {
    const lines: string[] = [];
    for (const paragraph of text.replace(/\t/g, " ").split(/\r?\n/)) {
      let line = "";
      for (let word of paragraph.split(" ")) {
        const next = line ? `${line} ${word}` : word;
        if (this.measure(next, size, bold) <= width) {
          line = next;
          continue;
        }
        if (line) lines.push(line);
        // One word longer than the line, like a long reference number
        while (this.measure(word, size, bold) > width && word.length > 1) {
          let end = word.length - 1;
          while (end > 1 && this.measure(word.slice(0, end), size, bold) > width) end--;
          lines.push(word.slice(0, end));
          word = word.slice(end);
        }
        line = word;
      }
      lines.push(line);
    }
    return lines;
  }

  private async line(text: string, top: number, { size = 10, bold, color = "ink" }: Part, { x, width, align }: Place) {
    if (!text) return;
    const textWidth = this.measure(text, size, bold);
    const at = align === "right" ? x + width - textWidth : x;
    const baseline = top + size;
    if (LATIN.test(text)) {
      this.page.drawText(text, { x: at, y: this.paper.height - baseline, size, font: this.font(bold), color: hex(color) });
      return;
    }
    const canvas = document.createElement("canvas");
    const height = size * 1.9;
    canvas.width = Math.ceil((textWidth + 2) * SHARPNESS);
    canvas.height = Math.ceil(height * SHARPNESS);
    const pen = canvas.getContext("2d")!;
    pen.scale(SHARPNESS, SHARPNESS);
    pen.font = this.canvasFont(size, bold);
    pen.fillStyle = COLORS[color];
    pen.fillText(text, 1, size * 1.25);
    const picture = await this.doc.embedPng(canvas.toDataURL("image/png"));
    this.page.drawImage(picture, { x: at - 1, y: this.paper.height - baseline - (canvas.height / SHARPNESS - size * 1.25), width: canvas.width / SHARPNESS, height: canvas.height / SHARPNESS });
  }

  /** The browser must have the Bangla letters before they can be drawn. */
  async prepare(...texts: (string | undefined)[]) {
    const text = texts.filter((t) => t && !LATIN.test(t)).join(" ");
    if (text) await Promise.all([false, true].map((bold) => document.fonts.load(this.canvasFont(16, bold), text)));
  }

  /** Starts a new page when less than this is left. */
  need(height: number) {
    if (this.y + height <= this.paper.height - this.paper.margin) return;
    this.page = this.doc.addPage([this.paper.width, this.paper.height]);
    this.y = this.paper.margin;
  }

  /** Writes parts under each other at one place, and gives back how high they are. Does not move down. */
  async stack(parts: (Part | false | undefined)[], place: Place) {
    let top = this.y;
    for (const part of parts) {
      if (!part || !part.text) continue;
      for (const line of this.wrap(part, place.width)) {
        await this.line(line, top, part, place);
        top += (part.size ?? 10) * LINE_HEIGHT;
      }
      top += part.gap ?? 0;
    }
    return top - this.y;
  }

  /** Cells next to each other. The row is as high as its highest cell, and never splits over two pages. */
  async row(cells: Cell[], gap = 0) {
    const height = Math.max(...cells.map((c) => this.wrap(c, c.width).length * (c.size ?? 10) * LINE_HEIGHT));
    this.need(height);
    for (const cell of cells) await this.stack([{ ...cell, gap: 0 }], cell);
    this.y += height + gap;
  }

  /** Text over the full width, which may run on to the next page. */
  async flow(part: Part) {
    for (const text of this.wrap(part, this.width)) await this.row([{ ...part, text, x: this.left, width: this.width }]);
    this.y += part.gap ?? 0;
  }

  rule({ color = "line", thickness = 0.75, from = this.left, to = this.left + this.width, gap = 10 }: { color?: keyof typeof COLORS; thickness?: number; from?: number; to?: number; gap?: number } = {}) {
    this.page.drawLine({ start: { x: from, y: this.paper.height - this.y }, end: { x: to, y: this.paper.height - this.y }, thickness, color: hex(color) });
    this.y += gap;
  }

  /** The hospital's logo, or the Shebaloy house. Gives back its width. */
  async logo(hospital: Hospital, x: number, size = 34) {
    const y = this.paper.height - this.y;
    if (hospital.logoVersion) {
      try {
        const bytes = new Uint8Array(await (await fetch(logoUrl(hospital.logoVersion))).arrayBuffer());
        const picture = await (bytes[0] === 0x89 ? this.doc.embedPng(bytes) : this.doc.embedJpg(bytes));
        const { width, height } = picture.scaleToFit(size * 2.5, size);
        this.page.drawImage(picture, { x, y: y - height, width, height });
        return width;
      } catch {
        // A damaged picture must not stop a patient from getting the paper
      }
    }
    this.page.drawSvgPath("M20 3 37 16.5V32a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V16.5L20 3Z", { x, y, scale: size / 40, color: hex("teal"), borderWidth: 0 });
    this.page.drawSvgPath("M17.2 14.5h5.6v5.7h5.7v5.6h-5.7v5.7h-5.6v-5.7h-5.7v-5.6h5.7v-5.7Z", { x, y, scale: size / 40, color: rgb(1, 1, 1), borderWidth: 0 });
    return size;
  }

  /** Name, address and phone beside the logo. Gives back the height. */
  async letterhead(hospital: Hospital, { x, width }: Place) {
    const used = (await this.logo(hospital, x)) + 10;
    const height = await this.stack(
      [
        { text: hospital.name, size: 14, bold: true, color: "teal" },
        { text: hospital.address ?? "", size: 8.5, color: "soft" },
        { text: [hospital.phone, hospital.email].filter(Boolean).join(", "), size: 8.5, color: "soft" },
      ],
      { x: x + used, width: width - used },
    );
    return Math.max(height, 36);
  }

  /** Adds page numbers when there is more than one page, and makes the file. */
  async file() {
    const pages = this.doc.getPages();
    if (pages.length > 1)
      for (const [i, page] of pages.entries()) {
        const text = `Page ${i + 1} of ${pages.length}`;
        page.drawText(text, { x: this.left + this.width - this.regular.widthOfTextAtSize(text, 8), y: this.paper.margin / 2, size: 8, font: this.regular, color: hex("soft") });
      }
    return new Blob([(await this.doc.save()) as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
  }
}
