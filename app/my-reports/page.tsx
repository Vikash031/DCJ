"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

// Small helper: normalize timestamp-like values to unix seconds (number) or null
function toUnixSeconds(t: any): number | null {
    if (t == null) return null;
    if (typeof t === "object" && typeof (t as any).toNumber === "function") {
        try { const n = (t as any).toNumber(); return Number.isFinite(n) ? n : null; } catch { return null; }
    }
    const n = Number(t);
    if (Number.isFinite(n)) return n;
    const parsed = parseInt(String(t), 10);
    return Number.isFinite(parsed) ? parsed : null;
}

// Re-using the interface for consistency
interface Complaint {
    id: number;
    reporter: string;
    encryptedDataHash: string;
    status: number; // 0: Pending, 1: Investigating, 2: Resolved, 3: Rejected, 4: FIR Registered
    category: string;
    timestamp: number;
    remarks: string;
    description?: string;
    rejectionReason?: string;
}

const STATUS_MAP = ["Pending", "Investigating", "Resolved", "Rejected", "FIR Registered"];
const STATUS_STYLES = [
    "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    "bg-blue-500/10 text-blue-400 border-blue-500/20",
    "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    "bg-red-500/10 text-red-400 border-red-500/20",
    "bg-purple-500/10 text-purple-400 border-purple-500/20"
];

export default function MyReportsPage() {
    const [myComplaints, setMyComplaints] = useState<Complaint[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // In a real app, we would query the blockchain/API for records linked to the user's wallet/DID.
        // For this demo, we read from the same localStorage "backup" that the dashboard uses.
        const fetchMyReports = () => {
            try {
                const stored = JSON.parse(localStorage.getItem("complaints_backup") || "[]");
                // Sort by newest first
                setMyComplaints(stored.sort((a: Complaint, b: Complaint) => b.timestamp - a.timestamp));
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };

        fetchMyReports();
        const interval = setInterval(fetchMyReports, 2000); // Poll for status updates
        return () => clearInterval(interval);
    }, []);

    return (
        <main className="min-h-screen p-4 md:p-8 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-purple-950 to-black text-white selection:bg-purple-500/30">
            <div className="absolute inset-0 bg-grid-white/[0.02] -z-10" />
            <div className="absolute inset-0 bg-black/40 -z-10" />

            <div className="max-w-4xl mx-auto">
                <header className="mb-10 text-center space-y-2">
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent">
                        My Case History
                    </h1>
                    <p className="text-gray-400">Track the immutable status of your filed reports.</p>
                </header>

                <div className="space-y-6">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
                            <p className="text-gray-500 animate-pulse">Retrieving secure records...</p>
                        </div>
                    ) : myComplaints.length === 0 ? (
                        <div className="glass-panel backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-12 text-center shadow-2xl">
                            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner ring-1 ring-white/10">
                                <svg className="w-10 h-10 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                            </div>
                            <h3 className="text-xl font-bold text-gray-200 mb-2">No Reports Found</h3>
                            <p className="text-gray-400 mb-8 max-w-sm mx-auto">You haven't submitted any complaints from this device yet. Verified reports will appear here automatically.</p>
                            <a href="/report" className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-purple-900/20">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                                File New Report
                            </a>
                        </div>
                    ) : (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid gap-6">
                            {myComplaints.map((c) => (
                                <motion.div
                                    key={c.id}
                                    layout
                                    initial={{ y: 20, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    className="glass-panel backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-6 md:p-8 hover:bg-white/[0.07] transition-all relative overflow-hidden group shadow-xl"
                                >
                                    {/* Status Bar Indicator */}
                                    <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${c.status === 2 ? "bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]" :
                                            c.status === 3 ? "bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]" :
                                                c.status === 4 ? "bg-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.5)]" :
                                                    c.status === 1 ? "bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]" : "bg-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.5)]"
                                        }`} />

                                    <div className="flex flex-col md:flex-row justify-between gap-6">
                                        <div className="space-y-4 flex-1">
                                            <div className="flex flex-wrap items-center gap-3">
                                                <span className="font-mono text-xs text-blue-300 bg-blue-500/10 px-2 py-1 rounded border border-blue-500/20">#{c.id}</span>
                                                <span className="text-sm font-bold text-gray-200">{c.category}</span>
                                                <span className="text-xs text-gray-500 flex items-center gap-1">
                                                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                                    {(() => {
                                                        const secs = toUnixSeconds(c.timestamp);
                                                        return secs ? format(new Date(secs * 1000), "PPP 'at' p") : "—";
                                                    })()}
                                                </span>
                                            </div>

                                            <p className="text-gray-300 leading-relaxed bg-black/20 p-4 rounded-xl border border-white/5 shadow-inner">
                                                {c.description}
                                            </p>
                                        </div>

                                        <div className="flex flex-col items-start md:items-end gap-3 min-w-[160px]">
                                            <div className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest border shadow-lg flex items-center gap-2 ${STATUS_STYLES[c.status]}`}>
                                                <span className={`w-2 h-2 rounded-full animate-pulse ${c.status === 2 ? "bg-emerald-400" :
                                                        c.status === 3 ? "bg-red-400" :
                                                            c.status === 4 ? "bg-purple-400" :
                                                                c.status === 1 ? "bg-blue-400" : "bg-yellow-400"
                                                    }`} />
                                                {STATUS_MAP[c.status]}
                                            </div>

                                            {c.status === 4 && (
                                                <motion.div
                                                    initial={{ scale: 0.9 }} animate={{ scale: 1 }}
                                                    className="w-full text-center py-2 bg-purple-500/10 border border-purple-500/30 rounded-lg"
                                                >
                                                    <span className="text-[10px] text-purple-300 font-bold uppercase tracking-wider block">Official Action</span>
                                                    <span className="text-xs text-purple-200 font-medium flex items-center justify-center gap-1">
                                                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                                        FIR Registered
                                                    </span>
                                                </motion.div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Enhanced Feedback Section */}
                                    {(c.remarks || (c.status === 3 && c.rejectionReason)) && (
                                        <div className="mt-6 pt-6 border-t border-white/5 grid md:grid-cols-2 gap-4">
                                            {c.remarks && (
                                                <div className="bg-blue-500/5 border border-blue-500/10 rounded-xl p-4">
                                                    <span className="text-[10px] uppercase text-blue-400/80 font-bold flex items-center gap-1 mb-2">
                                                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" /></svg>
                                                        Officer Remarks
                                                    </span>
                                                    <p className="text-sm text-gray-300 italic">"{c.remarks}"</p>
                                                </div>
                                            )}
                                            {c.status === 3 && c.rejectionReason && (
                                                <div className="bg-red-500/5 border border-red-500/10 rounded-xl p-4">
                                                    <span className="text-[10px] uppercase text-red-400/80 font-bold flex items-center gap-1 mb-2">
                                                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                                        Rejection Reason
                                                    </span>
                                                    <p className="text-sm text-red-300">{c.rejectionReason}</p>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </motion.div>
                            ))}
                        </motion.div>
                    )}
                </div>
            </div>
        </main>
    );
}
