import React, { useState } from 'react';
import { FileUploader } from './components/FileUploader';
import { Timeline } from './components/Timeline';
import { StakeholderList } from './components/StakeholderList';
import { ChatBot } from './components/ChatBot';
import { MeetingData, UploadedFile } from './types';
import { geminiService } from './services/geminiService';
import { Calendar, Layers, FileText, ChevronRight, Download, FileJson, FileType } from 'lucide-react';

const App: React.FC = () => {
  const [meetingData, setMeetingData] = useState<MeetingData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);

  const handleFileSelect = async (file: UploadedFile) => {
    setUploadedFile(file);
    setIsLoading(true);
    setMeetingData(null); // Reset previous data

    try {
      const data = await geminiService.generateMeetingAgenda(file);
      setMeetingData(data);
    } catch (error) {
      console.error("Failed to process file", error);
      alert("Something went wrong processing the file. Please check your API key and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportICS = () => {
    if (!meetingData) return;

    // Default to tomorrow 10 AM for the placeholder date
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(10, 0, 0, 0);
    
    // Formatting date for ICS: YYYYMMDDTHHMMSS
    const formatDate = (date: Date) => date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    
    const startTime = formatDate(tomorrow);
    const endTimeDate = new Date(tomorrow.getTime() + meetingData.totalDuration * 60000);
    const endTime = formatDate(endTimeDate);

    const description = meetingData.agenda
      .map(item => `• ${item.title} (${item.durationMinutes}m) - ${item.speaker || 'No speaker'}\n  ${item.description}`)
      .join('\n\n');

    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//MeetSync AI//Agenda//EN
BEGIN:VEVENT
UID:${Date.now()}@meetsync.ai
DTSTAMP:${startTime}
DTSTART:${startTime}
DTEND:${endTime}
SUMMARY:${meetingData.title}
DESCRIPTION:${description.replace(/\n/g, '\\n')}
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `${meetingData.title.replace(/\s+/g, '_')}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportMarkdown = () => {
    if (!meetingData) return;

    let mdContent = `# ${meetingData.title}\n\n`;
    mdContent += `**Summary**: ${meetingData.summary}\n`;
    mdContent += `**Total Duration**: ${meetingData.totalDuration} minutes\n\n`;
    
    mdContent += `## Stakeholders\n`;
    meetingData.stakeholders.forEach(s => {
        mdContent += `- **${s.name}** (${s.role})\n`;
    });
    mdContent += `\n## Agenda\n`;
    meetingData.agenda.forEach((item, idx) => {
        mdContent += `### ${idx + 1}. ${item.title} (${item.durationMinutes} min)\n`;
        if (item.speaker) mdContent += `**Speaker**: ${item.speaker}\n\n`;
        mdContent += `${item.description}\n\n`;
        mdContent += `---\n\n`;
    });

    const blob = new Blob([mdContent], { type: 'text/markdown;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `${meetingData.title.replace(/\s+/g, '_')}_Agenda.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100 overflow-hidden">
      {/* Left Sidebar */}
      <div className="w-80 bg-zinc-900 border-r border-zinc-800 flex flex-col flex-shrink-0">
        <div className="p-6 border-b border-zinc-800">
          <div className="flex items-center gap-3 text-indigo-500 mb-1">
            <Layers className="w-6 h-6" />
            <h1 className="text-xl font-bold tracking-tight text-white">MeetSync AI</h1>
          </div>
          <p className="text-xs text-zinc-500 pl-9">Intelligent Agenda Builder</p>
        </div>

        <div className="flex-1 overflow-y-auto">
            <div className="p-4">
                <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4 px-2">Document Source</h2>
                <FileUploader onFileSelect={handleFileSelect} isLoading={isLoading} />
                
                {uploadedFile && !isLoading && (
                    <div className="mt-4 mx-4 p-3 bg-zinc-800/50 rounded-lg border border-zinc-700/50 flex items-center gap-3">
                        <div className="p-2 bg-zinc-700 rounded-md">
                            <FileText className="w-4 h-4 text-zinc-300" />
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-medium text-zinc-200 truncate">{uploadedFile.name}</p>
                            <p className="text-xs text-zinc-500">{(uploadedFile.size / 1024).toFixed(1)} KB</p>
                        </div>
                    </div>
                )}
            </div>
            
            <div className="mt-8 px-6">
                 <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4">Instructions</h2>
                 <ul className="space-y-3 text-sm text-zinc-400">
                    <li className="flex gap-2">
                        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-zinc-800 flex items-center justify-center text-xs border border-zinc-700">1</span>
                        <span>Upload a meeting brief, email thread, or transcript.</span>
                    </li>
                    <li className="flex gap-2">
                        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-zinc-800 flex items-center justify-center text-xs border border-zinc-700">2</span>
                        <span>AI extracts stakeholders and builds a timed agenda.</span>
                    </li>
                    <li className="flex gap-2">
                        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-zinc-800 flex items-center justify-center text-xs border border-zinc-700">3</span>
                        <span>Use the chatbot to refine details or ask questions.</span>
                    </li>
                 </ul>
            </div>
        </div>
        
        <div className="p-4 border-t border-zinc-800">
            <div className="text-xs text-zinc-600 text-center">
                Powered by Gemini 3.0 Pro
            </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Header Area */}
        <header className="h-16 border-b border-zinc-800 flex items-center justify-between px-8 bg-zinc-950/50 backdrop-blur-sm z-10">
             <div className="flex items-center gap-2 text-sm text-zinc-500">
                <span>Dashboard</span>
                <ChevronRight className="w-4 h-4" />
                <span className={meetingData ? "text-zinc-200 font-medium" : ""}>
                    {meetingData ? "Agenda View" : "Overview"}
                </span>
             </div>

             {meetingData && (
                <div className="flex items-center gap-2">
                    <button 
                        onClick={handleExportICS}
                        className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900 border border-zinc-700 rounded-md text-xs font-medium text-zinc-300 hover:text-white hover:border-zinc-500 transition-colors"
                        title="Export to Calendar (.ics)"
                    >
                        <Calendar className="w-3.5 h-3.5" />
                        Export ICS
                    </button>
                    <button 
                        onClick={handleExportMarkdown}
                        className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900 border border-zinc-700 rounded-md text-xs font-medium text-zinc-300 hover:text-white hover:border-zinc-500 transition-colors"
                        title="Export as Markdown"
                    >
                        <FileType className="w-3.5 h-3.5" />
                        Export MD
                    </button>
                </div>
             )}
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-8 lg:p-12 scroll-smooth">
            {!meetingData && !isLoading && (
                <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto pb-20">
                    <div className="w-20 h-20 bg-zinc-900 rounded-3xl flex items-center justify-center mb-6 border border-zinc-800 shadow-xl rotate-3">
                        <Calendar className="w-10 h-10 text-indigo-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-3">Ready to plan your meeting?</h2>
                    <p className="text-zinc-400 leading-relaxed">
                        Upload a document on the left to automatically generate a structured agenda, identify key stakeholders, and optimize time allocation using advanced AI.
                    </p>
                </div>
            )}

            {isLoading && (
                 <div className="h-full flex flex-col items-center justify-center pb-20">
                    <div className="relative w-24 h-24 mb-8">
                        <div className="absolute inset-0 border-t-4 border-indigo-500 rounded-full animate-spin"></div>
                        <div className="absolute inset-3 border-t-4 border-purple-500 rounded-full animate-spin reverse-spin"></div>
                    </div>
                    <h3 className="text-xl font-medium text-white mb-2">Analyzing Document</h3>
                    <p className="text-zinc-500 animate-pulse">Extracting topics and stakeholders...</p>
                 </div>
            )}

            {meetingData && (
                <div className="max-w-4xl mx-auto animate-fadeIn pb-24">
                    <div className="mb-10 relative">
                        <h1 className="text-4xl font-bold text-white mb-4 leading-tight">{meetingData.title}</h1>
                        <p className="text-lg text-zinc-400 leading-relaxed border-l-4 border-indigo-500 pl-4 py-1">
                            {meetingData.summary}
                        </p>
                        <div className="absolute top-0 right-0 hidden lg:block text-right">
                             <div className="text-3xl font-bold text-zinc-200">{meetingData.totalDuration}<span className="text-lg font-normal text-zinc-500 ml-1">min</span></div>
                             <div className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">Total Time</div>
                        </div>
                    </div>

                    <StakeholderList stakeholders={meetingData.stakeholders} />
                    
                    <div className="mt-12 bg-zinc-950/50 rounded-2xl border border-zinc-800/50 p-6 md:p-8">
                         <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-2 text-zinc-400 uppercase text-xs font-bold tracking-wider">
                                <Calendar className="w-4 h-4" />
                                <h3>Meeting Timeline</h3>
                            </div>
                            <span className="text-xs text-zinc-600 bg-zinc-900 px-2 py-1 rounded border border-zinc-800">
                                {meetingData.agenda.length} Items
                            </span>
                        </div>
                        <Timeline agenda={meetingData.agenda} totalDuration={meetingData.totalDuration} />
                    </div>
                </div>
            )}
        </main>
        
        {/* Chat Overlay */}
        <ChatBot initialContextSet={!!meetingData} />
      </div>
    </div>
  );
};

export default App;