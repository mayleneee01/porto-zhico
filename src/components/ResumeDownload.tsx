import { Download } from 'lucide-react';

export default function ResumeDownload() {
  return (
    <a
      href="/CV_Zhico_Pradita_ATS.pdf"
      download="CV_Zhico_Pradita_ATS.pdf"
    >
      Download CV <Download size={17} />
    </a>
  );
}
