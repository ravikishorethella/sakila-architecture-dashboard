'use client';
import { useState, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import MermaidWrapper from './mermaidWrapper';

interface Method {
    name: string;
    signature: string;
    description: string;
}

interface ClassData {
    file_path: string;
    purpose: string;
    complexity_notes: string;
    methods: Method[];
    fileName?: string;
    layer?: string;
}

export default function Dashboard({ architectureData, archMapContent, readmeContent }: { architectureData: any, archMapContent: string, readmeContent: string }) {
    const [activeTab, setActiveTab] = useState('Dashboard');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedLayer, setSelectedLayer] = useState('All');
    const [expandedCard, setExpandedCard] = useState<number | null>(null);
    const [showContext, setShowContext] = useState(false);

    const classesWithLayers = useMemo(() => {
        return architectureData.classes.map((cls: ClassData) => {
            const fileName = cls.file_path.split('/').pop() || '';
            let layer = 'Other';
            if (fileName.includes('Controller')) layer = 'Controllers';
            else if (fileName.includes('Service')) layer = 'Services';
            else if (fileName.includes('Repository')) layer = 'Repositories';
            else if (fileName.includes('Filter') || fileName.includes('Security') || fileName.includes('Config')) layer = 'Config & Security';
            return { ...cls, fileName, layer };
        });
    }, [architectureData]);

    const filteredClasses = useMemo(() => {
        return classesWithLayers.filter((cls: { layer: string; file_path: string; }) => {
            const matchesLayer = selectedLayer === 'All' || cls.layer === selectedLayer;
            const matchesSearch = cls.file_path.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesLayer && matchesSearch;
        });
    }, [classesWithLayers, searchTerm, selectedLayer]);

    const tabs = ['Dashboard', 'Architecture', 'Data', 'README'];

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 p-8 font-sans">
            <div className="max-w-6xl mx-auto grid grid-cols-12 gap-10">

                <aside className="col-span-3 space-y-8">
                    <h2 className="text-lg font-bold">Project Portal</h2>
                    <nav className="space-y-1">
                        {tabs.map((tab) => (
                            <button key={tab} onClick={() => setActiveTab(tab)} className={`w-full text-left px-3 py-2 text-sm rounded-md transition ${activeTab === tab ? 'bg-slate-900 text-white font-medium' : 'text-slate-600 hover:bg-slate-200'}`}>
                                {tab}
                            </button>
                        ))}
                    </nav>
                </aside>

                <main className="col-span-9">
                    {activeTab === 'Dashboard' && (
                        <div className="space-y-4">
                            <header className="flex justify-between items-center mb-4">
                                <p className="text-xs font-mono text-emerald-600 font-bold">● {architectureData.total_files_analyzed} Units Indexed</p>
                                <button onClick={() => setShowContext(!showContext)} className="text-[10px] font-bold uppercase border border-slate-200 bg-white px-3 py-1.5 rounded hover:bg-slate-50">
                                    {showContext ? 'Hide Context' : 'Show System Context'}
                                </button>
                            </header>

                            {showContext && (
                                <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm mb-4">
                                    <ul className="grid grid-cols-1 gap-y-3">
                                        {architectureData.project_overview.split('. ').map((p: string, i: number) => (
                                            <li key={i} className="text-sm text-slate-600 leading-relaxed font-medium">• {p}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            <input type="text" placeholder="Search classes..." className="w-full bg-white border border-slate-200 rounded-lg py-2.5 px-4 text-sm shadow-sm" onChange={(e) => setSearchTerm(e.target.value)} />

                            {filteredClasses.map((cls: ClassData, idx: number) => (
                                <div key={idx} className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all">
                                    <button onClick={() => setExpandedCard(expandedCard === idx ? null : idx)} className="w-full flex items-center justify-between p-4 text-left">
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-slate-900 truncate">{cls.fileName}</p>
                                            <p className="text-[11px] text-slate-400 font-mono mt-0.5 truncate">{cls.file_path}</p>
                                        </div>
                                        <span className={`text-slate-300 transition-transform ${expandedCard === idx ? 'rotate-180' : ''}`}>▲</span>
                                    </button>
                                    {expandedCard === idx && (
                                        <div className="px-4 pb-4 pt-2 border-t border-slate-100 bg-slate-50/50">
                                            <p className="text-xs text-slate-600 leading-relaxed italic mb-4">{cls.purpose}</p>
                                            <div className="space-y-2">
                                                {cls.methods.map((m, mIdx) => (
                                                    <div key={mIdx} className="bg-white border border-slate-100 p-3 rounded shadow-inner">
                                                        <p className="text-[11px] font-bold text-slate-800">{m.name}</p>
                                                        <p className="text-[10px] text-slate-500 font-mono mt-1">{m.signature}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}


                    {activeTab === 'Architecture' && (
                        <div className="bg-white p-8 border border-slate-200 rounded-lg shadow-sm">
                            <ReactMarkdown
                                components={{
                                    code({ node, className, children, ...props }) {
                                        const match = /language-(\w+)/.exec(className || '');
                                        // If the code block is marked as 'mermaid', render it as a diagram
                                        if (match && match[1] === 'mermaid') {
                                            return <MermaidWrapper chart={String(children).replace(/\n$/, '')} />;
                                        }
                                        return <code className={className} {...props}>{children}</code>;
                                    }
                                }}
                            >
                                {archMapContent}
                            </ReactMarkdown>
                        </div>
                    )}

                    {activeTab === 'Data' && (
                        <pre className="bg-slate-900 text-emerald-400 p-6 rounded-lg text-xs overflow-auto shadow-inner">
                            {JSON.stringify(architectureData, null, 2)}
                        </pre>
                    )}

                    {activeTab === 'README' && (
                        <div className="prose prose-slate max-w-none bg-white p-8 border border-slate-200 rounded-lg shadow-sm">
                            <ReactMarkdown>{readmeContent}</ReactMarkdown>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}