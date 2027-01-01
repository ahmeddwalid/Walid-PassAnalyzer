import { useState } from 'react';
import {
  buildReportPdf,
  buildReportText,
  downloadReport,
  reportFilename,
} from '../../services/export';
import type { AnalysisResult, BreachResult } from '../../types';
import { Icon } from '../Icon';

interface ExportReportProps {
  result: AnalysisResult;
  breach: BreachResult | null;
  disabled: boolean;
}

type ExportState = 'idle' | 'pdf' | 'text' | 'success' | 'error';

export function ExportReport({ result, breach, disabled }: ExportReportProps) {
  const [state, setState] = useState<ExportState>('idle');
  const [message, setMessage] = useState('');

  const run = async (format: 'pdf' | 'text') => {
    setState(format);
    setMessage('');
    const report = { analysis: result, breach, generatedAt: new Date() };
    try {
      if (format === 'pdf') {
        const blob = await buildReportPdf(report);
        downloadReport(blob, reportFilename('pdf', report.generatedAt));
      } else {
        const text = buildReportText(report);
        const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        downloadReport(blob, reportFilename('text', report.generatedAt));
      }
      setState('success');
      setMessage(
        `${format === 'pdf' ? 'PDF' : 'Text'} report saved. It contains no password or matched word.`,
      );
    } catch {
      setState('error');
      setMessage(
        'The report could not be generated. Try the text format, or check whether the browser blocked the download.',
      );
    }
  };

  const busy = state === 'pdf' || state === 'text';

  return (
    <section className="tool" aria-labelledby="export-title">
      <h2 id="export-title" className="tool__title">
        Save a report
      </h2>
      <p className="tool__text">
        Download the result as a PDF or text file. The password and any matched list words are left
        out.
      </p>

      <div className="tool__actions">
        <button
          type="button"
          className="button"
          onClick={() => run('pdf')}
          disabled={disabled || busy}
        >
          <Icon name="download" size={15} />
          {state === 'pdf' ? 'Building PDF...' : 'Export PDF'}
        </button>
        <button
          type="button"
          className="button"
          onClick={() => run('text')}
          disabled={disabled || busy}
        >
          <Icon name="download" size={15} />
          {state === 'text' ? 'Building text...' : 'Export text'}
        </button>
      </div>

      <p className="visually-hidden" role="status" aria-live="polite">
        {message}
      </p>
      {state === 'success' || state === 'error' ? (
        <p className={`tool__feedback tool__feedback--${state}`}>{message}</p>
      ) : null}
    </section>
  );
}
