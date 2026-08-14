import jsPDF from 'jspdf';
import { toPng } from 'html-to-image';
import html2canvas from 'html2canvas-pro';

/**
 * Renders a DOM element and saves it as a high-resolution PDF document.
 * Handles A4 scaling, multi-page splitting if content is long, and fallbacks.
 */
export async function exportElementToPDF(
  element: HTMLElement,
  fileName: string,
  options?: {
    onProgress?: (status: string) => void;
  }
): Promise<void> {
  const { onProgress } = options || {};

  try {
    if (onProgress) onProgress('正在高质量渲染页面数据...');

    // 1. Capture element to high resolution image
    let dataUrl = '';
    try {
      dataUrl = await toPng(element, {
        quality: 0.98,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        cacheBust: true,
      });
    } catch (err) {
      console.warn('html-to-image failed, trying html2canvas fallback:', err);
      if (onProgress) onProgress('切换渲染引擎，生成高精图层...');
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
      });
      dataUrl = canvas.toDataURL('image/png');
    }

    if (onProgress) onProgress('正在排版 A4 标准格式 PDF...');

    // 2. Load image to obtain natural dimensions
    const img = new Image();
    img.src = dataUrl;
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
    });

    const imgWidth = img.width;
    const imgHeight = img.height;

    // 3. Initialize jsPDF with A4 size (210mm x 297mm)
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pageWidth = pdf.internal.pageSize.getWidth(); // 210mm
    const pageHeight = pdf.internal.pageSize.getHeight(); // 297mm

    // Calculate height when scaled to A4 page width
    const scaledHeight = (imgHeight * pageWidth) / imgWidth;

    if (scaledHeight <= pageHeight) {
      // Single A4 page fit
      pdf.addImage(dataUrl, 'PNG', 0, 0, pageWidth, scaledHeight, undefined, 'FAST');
    } else {
      // Multi-page standard PDF layout
      let heightLeft = scaledHeight;
      let position = 0;

      pdf.addImage(dataUrl, 'PNG', 0, position, pageWidth, scaledHeight, undefined, 'FAST');
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position -= pageHeight; // Shift down for next page
        pdf.addPage();
        pdf.addImage(dataUrl, 'PNG', 0, position, pageWidth, scaledHeight, undefined, 'FAST');
        heightLeft -= pageHeight;
      }
    }

    if (onProgress) onProgress('正在下载 PDF 文件...');

    const cleanFileName = fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`;
    pdf.save(cleanFileName);

  } catch (error) {
    console.error('PDF Export Error:', error);
    throw new Error('PDF 导出失败，请重试或使用打印功能另存为 PDF。');
  }
}
