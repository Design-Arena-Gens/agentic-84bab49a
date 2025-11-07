import { NextRequest, NextResponse } from 'next/server';
import { AutobiographyData } from '@/lib/types';
import jsPDF from 'jspdf';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';

export async function POST(req: NextRequest) {
  try {
    const { data, format }: { data: AutobiographyData; format: 'pdf' | 'docx' } = await req.json();

    if (format === 'pdf') {
      return generatePDF(data);
    } else if (format === 'docx') {
      return generateDOCX(data);
    }

    return NextResponse.json({ error: 'Invalid format' }, { status: 400 });
  } catch (error: any) {
    console.error('Export error:', error);
    return NextResponse.json(
      { error: error.message || 'Export failed' },
      { status: 500 }
    );
  }
}

function generatePDF(data: AutobiographyData) {
  const doc = new jsPDF();
  let yPos = 20;

  // Title
  doc.setFontSize(24);
  doc.text(data.customization?.title || 'My Autobiography', 20, yPos);
  yPos += 15;

  doc.setFontSize(16);
  doc.text(data.personalInfo?.name || '', 20, yPos);
  yPos += 20;

  // Story or sections
  doc.setFontSize(12);
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const maxWidth = pageWidth - 2 * margin;

  if (data.generatedStory) {
    const lines = doc.splitTextToSize(data.generatedStory, maxWidth);
    lines.forEach((line: string) => {
      if (yPos > 280) {
        doc.addPage();
        yPos = 20;
      }
      doc.text(line, margin, yPos);
      yPos += 7;
    });
  } else {
    // Add sections
    const sections = [
      { title: 'Background', content: data.personalInfo?.background },
      { title: 'Childhood', content: data.childhood?.memories },
      { title: 'Education', content: data.education?.experiences },
      { title: 'Career', content: data.career?.accomplishments },
      { title: 'Family', content: data.family?.relationships },
      { title: 'Challenges', content: data.challenges?.lessons },
      { title: 'Dreams', content: data.dreams?.beliefs },
    ];

    sections.forEach((section) => {
      if (section.content) {
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(section.title, margin, yPos);
        yPos += 10;

        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        const lines = doc.splitTextToSize(section.content, maxWidth);
        lines.forEach((line: string) => {
          if (yPos > 280) {
            doc.addPage();
            yPos = 20;
          }
          doc.text(line, margin, yPos);
          yPos += 7;
        });
        yPos += 10;
      }
    });
  }

  const pdfBuffer = doc.output('arraybuffer');

  return new NextResponse(pdfBuffer, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename=autobiography.pdf',
    },
  });
}

async function generateDOCX(data: AutobiographyData) {
  const children: Paragraph[] = [];

  // Title
  children.push(
    new Paragraph({
      text: data.customization?.title || 'My Autobiography',
      heading: HeadingLevel.HEADING_1,
      spacing: { after: 200 },
    })
  );

  children.push(
    new Paragraph({
      text: data.personalInfo?.name || '',
      heading: HeadingLevel.HEADING_2,
      spacing: { after: 400 },
    })
  );

  // Story or sections
  if (data.generatedStory) {
    data.generatedStory.split('\n').forEach((line) => {
      children.push(
        new Paragraph({
          text: line,
          spacing: { after: 200 },
        })
      );
    });
  } else {
    const sections = [
      { title: 'Background', content: data.personalInfo?.background },
      { title: 'Childhood Memories', content: data.childhood?.memories },
      { title: 'Education Journey', content: data.education?.experiences },
      { title: 'Career Achievements', content: data.career?.accomplishments },
      { title: 'Family & Relationships', content: data.family?.relationships },
      { title: 'Life Challenges', content: data.challenges?.lessons },
      { title: 'Dreams & Beliefs', content: data.dreams?.beliefs },
    ];

    sections.forEach((section) => {
      if (section.content) {
        children.push(
          new Paragraph({
            text: section.title,
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 400, after: 200 },
          })
        );

        children.push(
          new Paragraph({
            text: section.content,
            spacing: { after: 400 },
          })
        );
      }
    });
  }

  const doc = new Document({
    sections: [
      {
        properties: {},
        children,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': 'attachment; filename=autobiography.docx',
    },
  });
}
