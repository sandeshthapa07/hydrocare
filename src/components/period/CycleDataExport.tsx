import { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, FileText, FileSpreadsheet, Share2, Check } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useApp } from '@/contexts/AppContext';
import { toast } from '@/hooks/use-toast';
import { format, differenceInDays } from 'date-fns';

export function CycleDataExport() {
  const { state } = useApp();
  const [exporting, setExporting] = useState<'csv' | 'pdf' | null>(null);

  const generateCSV = () => {
    const { periodLogs, periodSymptoms, ovulationLogs, cycleData } = state;

    // Period logs section
    let csv = 'PERIOD TRACKER EXPORT\n';
    csv += `Generated: ${format(new Date(), 'PPP')}\n\n`;
    
    csv += 'CYCLE SUMMARY\n';
    csv += `Average Cycle Length,${cycleData.averageCycleLength} days\n`;
    csv += `Average Period Length,${cycleData.averagePeriodLength} days\n`;
    csv += `Tracking Mode,${cycleData.mode || 'tracking_only'}\n`;
    csv += `Total Cycles Logged,${periodLogs.length}\n\n`;

    csv += 'PERIOD HISTORY\n';
    csv += 'Start Date,End Date,Duration (days),Flow Details\n';
    
    periodLogs.forEach(log => {
      const start = format(new Date(log.startDate), 'yyyy-MM-dd');
      const end = log.endDate ? format(new Date(log.endDate), 'yyyy-MM-dd') : 'Ongoing';
      const duration = log.endDate 
        ? differenceInDays(new Date(log.endDate), new Date(log.startDate)) + 1
        : '-';
      const flowDetails = log.flowIntensity.map(f => 
        `${format(new Date(f.date), 'MMM d')}: ${f.intensity}`
      ).join('; ');
      
      csv += `${start},${end},${duration},"${flowDetails}"\n`;
    });

    csv += '\nSYMPTOM LOG\n';
    csv += 'Date,Symptom,Severity\n';
    
    periodSymptoms.forEach(symptom => {
      const date = format(new Date(symptom.date), 'yyyy-MM-dd');
      const severity = symptom.severity === 1 ? 'Mild' : symptom.severity === 2 ? 'Moderate' : 'Severe';
      csv += `${date},${symptom.type},${severity}\n`;
    });

    csv += '\nOVULATION LOG\n';
    csv += 'Date,BBT (°F),Cervical Mucus,Test Result\n';
    
    ovulationLogs.forEach(log => {
      const date = format(new Date(log.date), 'yyyy-MM-dd');
      csv += `${date},${log.basalBodyTemp || '-'},${log.cervicalMucus || '-'},${log.ovulationTestResult || '-'}\n`;
    });

    return csv;
  };

  const exportCSV = async () => {
    setExporting('csv');
    try {
      const csv = generateCSV();
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `cycle-data-${format(new Date(), 'yyyy-MM-dd')}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: 'Export Successful',
        description: 'Your cycle data has been exported as CSV.',
      });
    } catch (error) {
      toast({
        title: 'Export Failed',
        description: 'There was an error exporting your data.',
        variant: 'destructive',
      });
    }
    setExporting(null);
  };

  const generatePDFContent = () => {
    const { periodLogs, periodSymptoms, cycleData } = state;
    
    let html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Cycle Data Report</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
          h1 { color: #e11d48; border-bottom: 2px solid #e11d48; padding-bottom: 10px; }
          h2 { color: #374151; margin-top: 30px; }
          .summary { background: #fef2f2; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .summary-item { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #fecaca; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e5e7eb; }
          th { background: #f9fafb; font-weight: 600; }
          .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #6b7280; }
        </style>
      </head>
      <body>
        <h1>🩸 Cycle Data Report</h1>
        <p>Generated on ${format(new Date(), 'PPPP')}</p>
        
        <div class="summary">
          <h2 style="margin-top: 0;">Cycle Summary</h2>
          <div class="summary-item"><span>Average Cycle Length</span><strong>${cycleData.averageCycleLength} days</strong></div>
          <div class="summary-item"><span>Average Period Length</span><strong>${cycleData.averagePeriodLength} days</strong></div>
          <div class="summary-item"><span>Total Cycles Logged</span><strong>${periodLogs.length}</strong></div>
          <div class="summary-item"><span>Tracking Mode</span><strong>${cycleData.mode === 'trying_to_conceive' ? 'Trying to Conceive' : 'Tracking Only'}</strong></div>
        </div>

        <h2>Period History</h2>
        <table>
          <tr><th>Start Date</th><th>End Date</th><th>Duration</th></tr>
          ${periodLogs.map(log => {
            const duration = log.endDate 
              ? differenceInDays(new Date(log.endDate), new Date(log.startDate)) + 1
              : '-';
            return `<tr>
              <td>${format(new Date(log.startDate), 'MMM d, yyyy')}</td>
              <td>${log.endDate ? format(new Date(log.endDate), 'MMM d, yyyy') : 'Ongoing'}</td>
              <td>${duration} days</td>
            </tr>`;
          }).join('')}
        </table>

        <h2>Recent Symptoms</h2>
        <table>
          <tr><th>Date</th><th>Symptom</th><th>Severity</th></tr>
          ${periodSymptoms.slice(-20).map(symptom => {
            const severity = symptom.severity === 1 ? 'Mild' : symptom.severity === 2 ? 'Moderate' : 'Severe';
            return `<tr>
              <td>${format(new Date(symptom.date), 'MMM d, yyyy')}</td>
              <td>${symptom.type.replace('_', ' ')}</td>
              <td>${severity}</td>
            </tr>`;
          }).join('')}
        </table>

        <div class="footer">
          <p>This report was generated by HydroMedi Period Tracker. The information in this report is for personal reference only and should not be used as medical advice. Please consult a healthcare provider for any health concerns.</p>
        </div>
      </body>
      </html>
    `;
    
    return html;
  };

  const exportPDF = async () => {
    setExporting('pdf');
    try {
      const html = generatePDFContent();
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
        }, 250);
      }
      
      toast({
        title: 'PDF Ready',
        description: 'Use the print dialog to save as PDF.',
      });
    } catch (error) {
      toast({
        title: 'Export Failed',
        description: 'There was an error generating your PDF.',
        variant: 'destructive',
      });
    }
    setExporting(null);
  };

  const shareData = async () => {
    if (navigator.share) {
      const csv = generateCSV();
      const blob = new Blob([csv], { type: 'text/csv' });
      const file = new File([blob], `cycle-data-${format(new Date(), 'yyyy-MM-dd')}.csv`, { type: 'text/csv' });
      
      try {
        await navigator.share({
          title: 'My Cycle Data',
          text: 'Cycle tracking data exported from HydroMedi',
          files: [file],
        });
      } catch (error) {
        // User cancelled or share failed
        exportCSV(); // Fallback to download
      }
    } else {
      exportCSV(); // Fallback to download
    }
  };

  const hasData = state.periodLogs.length > 0;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <Download className="h-5 w-5 text-rose-500" />
          Export Data
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {!hasData ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            Log some period data first to export
          </p>
        ) : (
          <>
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Button
                variant="outline"
                className="w-full justify-start gap-3"
                onClick={exportCSV}
                disabled={exporting === 'csv'}
              >
                <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
                <span className="flex-1 text-left">Export as CSV</span>
                {exporting === 'csv' ? (
                  <span className="text-xs text-muted-foreground">Exporting...</span>
                ) : (
                  <span className="text-xs text-muted-foreground">Spreadsheet</span>
                )}
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Button
                variant="outline"
                className="w-full justify-start gap-3"
                onClick={exportPDF}
                disabled={exporting === 'pdf'}
              >
                <FileText className="h-4 w-4 text-rose-500" />
                <span className="flex-1 text-left">Export as PDF</span>
                {exporting === 'pdf' ? (
                  <span className="text-xs text-muted-foreground">Generating...</span>
                ) : (
                  <span className="text-xs text-muted-foreground">For doctors</span>
                )}
              </Button>
            </motion.div>

            {navigator.share && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3"
                  onClick={shareData}
                >
                  <Share2 className="h-4 w-4 text-sky-500" />
                  <span className="flex-1 text-left">Share Data</span>
                  <span className="text-xs text-muted-foreground">Quick share</span>
                </Button>
              </motion.div>
            )}

            <p className="text-xs text-muted-foreground pt-2">
              Export your cycle data to share with healthcare providers or for backup.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}