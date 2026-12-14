import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";

const PDF_PIXEL_RATIO = 6;

async function waitForFonts() {
  // Wait for the real 600–800 font files before rasterizing; otherwise the
  // browser may capture a thin fallback while web fonts are still loading.
  if ("fonts" in document) await document.fonts.ready;
}

/** Exports a DOM node as a PNG download. */
export async function exportPng(node: HTMLElement, filename = "calci-pro1.png") {
  await waitForFonts();
  const dataUrl = await toPng(node, { cacheBust: true, pixelRatio: PDF_PIXEL_RATIO, backgroundColor: "#0b0f14" });
  const link = document.createElement("a");
  link.download = filename;
  link.href = dataUrl;
  link.click();
}

/** Exports a DOM node as a paginated A4 report with readable margins. */
export async function exportPdf(node: HTMLElement, filename = "calci-pro.pdf") {
  await waitForFonts();
  node.classList.add("pdf-export");

  try {
    const dataUrl = await toPng(node, {
      cacheBust: true,
      pixelRatio: PDF_PIXEL_RATIO,
      backgroundColor: "#ffffff",
      // This is a lossless PNG capture. It preserves the page's exact UI
      // rathestyle: { padding: "28px" },r than converting text to low-quality JPEG data.
      
    });
    const image = new Image();
    image.src = dataUrl;
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
    });

    const orientation = image.width > image.height * 1.35 ? "landscape" : "portrait";
    const pdf = new jsPDF({ orientation, unit: "mm", format: "a4", compress: true, precision: 16 });
    const margin = 16;
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const renderWidth = pageWidth - margin * 2;
    const renderHeight = (image.height * renderWidth) / image.width;
    const usableHeight = pageHeight - margin * 2;
    let remaining = renderHeight;
    let position = margin;

    while (remaining > 0) {
      // "NONE" prevents jsPDF from applying lossy recompression to the
      // already high-resolution PNG, keeping letter edges crisp in print.
      pdf.addImage(dataUrl, "PNG", margin, position, renderWidth, renderHeight, undefined, "NONE");
      remaining -= usableHeight;
      if (remaining > 0) {
        pdf.addPage();
        position = margin - (renderHeight - remaining);
      }
    }
    pdf.save(filename);
  } finally {
    node.classList.remove("pdf-export");
  }
}
