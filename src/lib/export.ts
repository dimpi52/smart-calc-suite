import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";

/** Exports a DOM node as a PNG download. */
export async function exportPng(node: HTMLElement, filename = "calci-pro.png") {
  const dataUrl = await toPng(node, { cacheBust: true, pixelRatio: 2, backgroundColor: "#0b0f14" });
  const link = document.createElement("a");
  link.download = filename;
  link.href = dataUrl;
  link.click();
}

/** Exports a DOM node into a single-page PDF sized to the capture. */
export async function exportPdf(node: HTMLElement, filename = "calci-pro.pdf") {
  const dataUrl = await toPng(node, { cacheBust: true, pixelRatio: 2, backgroundColor: "#ffffff" });
  const image = new Image();
  image.src = dataUrl;
  await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = reject;
  });
  const orientation = image.width > image.height ? "landscape" : "portrait";
  const pdf = new jsPDF({ orientation, unit: "px", format: [image.width, image.height] });
  pdf.addImage(dataUrl, "PNG", 0, 0, image.width, image.height);
  pdf.save(filename);
}
