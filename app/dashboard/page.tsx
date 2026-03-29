"use client";

import { useState, useEffect } from "react";
import { getContract } from "@/lib/web3";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

// Normalize various timestamp shapes to unix seconds (number) or null
function toUnixSeconds(t: any): number | null {
    if (t == null) return null;
    // ethers BigNumber-like objects
    if (typeof t === "object" && typeof (t as any).toNumber === "function") {
        try {
            const n = (t as any).toNumber();
            return Number.isFinite(n) ? n : null;
        } catch {
            return null;
        }
    }
    const n = Number(t);
    if (Number.isFinite(n)) return n;
    const parsed = parseInt(String(t), 10);
    return Number.isFinite(parsed) ? parsed : null;
}

interface Complaint {
    id: number;
    reporter: string;
    encryptedDataHash: string;
    status: number; // 0: Pending, 1: Investigating, 2: Resolved, 3: Rejected, 4: FIR Registered
    category: string;
    timestamp: number;
    remarks: string;
    description?: string; // Optional for local storage items
    evidence?: string;
    personalDetails?: {
        name: string;
        email: string;
        mobile: string;
        aadhar: string;
    };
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

const STATIC_MOCKS: Complaint[] = [
    {
        id: 101,
        reporter: "did:ethr:0x123...abc",
        encryptedDataHash: "ipfs://QmHash...",
        status: 0,
        category: "Financial Fraud",
        timestamp: Math.floor(Date.now() / 1000) - 3600,
        remarks: "",
        description: "Received a fake bank SMS asking for KYC update. Lost 50,000 INR."
    },
    {
        id: 102,
        reporter: "did:ethr:0x456...def",
        encryptedDataHash: "ipfs://QmHash2...",
        status: 1,
        category: "Online Harassment",
        timestamp: Math.floor(Date.now() / 1000) - 86400,
        remarks: "Initial trace started by officer.",
        description: "Persistent threatening messages from anonymous Instagram handle.",
        evidence: "screenshots.zip"
    },
    {
        id: 103,
        reporter: "did:ethr:0x789...ghi",
        encryptedDataHash: "ipfs://QmHash3...",
        status: 2,
        category: "Deepfake / AI Impersonation",
        timestamp: Math.floor(Date.now() / 1000) - 172800,
        remarks: "Content taken down. Case closed.",
        description: "Found a deepfake video of myself circulating on Telegram groups."
    },
    {
        id: 104,
        reporter: "did:ethr:0xabc...jkl",
        encryptedDataHash: "ipfs://QmHash4...",
        status: 3,
        category: "Phishing",
        timestamp: Math.floor(Date.now() / 1000) - 259200,
        remarks: "Insufficient evidence provided.",
        description: "Suspicious email link clicked, need to check if hacked."
    },
    {
        id: 105,
        reporter: "did:ethr:0xdef...mno",
        encryptedDataHash: "ipfs://QmHash5...",
        status: 0,
        category: "Crypto Scam",
        timestamp: Math.floor(Date.now() / 1000) - 1800,
        remarks: "",
        description: "Invested in a fake token 'MoonBaseAlpha' that was a rug pull.",
        evidence: "wallet_logs.csv"
    }
];

export default function DashboardPage() {
    const [complaints, setComplaints] = useState<Complaint[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
    const [remarks, setRemarks] = useState("");
    const [rejectionReason, setRejectionReason] = useState("");
    const [showRejectInput, setShowRejectInput] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);
    const [loginCode, setLoginCode] = useState("");
    const [viewingEvidence, setViewingEvidence] = useState<string | null>(null);

    const fetchComplaints = async () => {
        setLoading(true);
        try {
            // Simulate network delay
            await new Promise(r => setTimeout(r, 800));

            // 1. Local Storage Mock Data (from Report Page)
            const localMocks = JSON.parse(localStorage.getItem("complaints_backup") || "[]");

            // 2. Merge with Static
            const allComplaints = [...localMocks, ...STATIC_MOCKS].sort((a, b) => b.timestamp - a.timestamp);

            // Deduplicate
            const seen = new Set();
            const uniqueComplaints = allComplaints.filter(c => {
                const duplicate = seen.has(c.id);
                seen.add(c.id);
                return !duplicate;
            });

            setComplaints(uniqueComplaints);

        } catch (e) {
            console.error("Fetch failed", e);
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = () => {
        // Add a random mock case to simulate "Live Feed"
        const newCase: Complaint = {
            id: Date.now(),
            reporter: "did:ethr:0xNEW...LIVE",
            encryptedDataHash: "ipfs://QmNewHash...",
            status: 0,
            category: ["Ransomware", "Identity Theft", "Sextortion"][Math.floor(Math.random() * 3)],
            timestamp: Math.floor(Date.now() / 1000),
            remarks: "",
            description: "New incoming report detected by system listener.",
            evidence: "system_log.txt"
        };
        // Save to local storage mock to persist
        const existing = JSON.parse(localStorage.getItem("complaints_backup") || "[]");
        localStorage.setItem("complaints_backup", JSON.stringify([newCase, ...existing]));

        fetchComplaints();
    };

    useEffect(() => {
        fetchComplaints();
        // Auto-refresh every 3 seconds to pick up new localStorage items
        const interval = setInterval(fetchComplaints, 3000);
        return () => clearInterval(interval);
    }, []);

    const handleDownloadEvidence = () => {
        if (!viewingEvidence) return;
        // Create a mock file and download it
        const element = document.createElement("a");
        const file = new Blob(["This is a mock evidence file content for demonstration.\nFilename: " + viewingEvidence], { type: 'text/plain' });
        element.href = URL.createObjectURL(file);
        element.download = viewingEvidence;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    };

    const handleDelete = (id: number) => {
        if (!confirm("Are you sure you want to permanently delete this record?")) return;

        const updatedList = complaints.filter(c => c.id !== id);
        setComplaints(updatedList);

        // Sync to "Backend" (Local Storage)
        const localMocks = JSON.parse(localStorage.getItem("complaints_backup") || "[]");
        const updatedLocalMocks = localMocks.filter((c: Complaint) => c.id !== id);
        localStorage.setItem("complaints_backup", JSON.stringify(updatedLocalMocks));

        setSelectedComplaint(null);
    };

    const handleStatusUpdate = async (newStatus: number) => {
        if (!selectedComplaint) return;

        // If getting rejected, ensure we have a reason if using the specific reject flow
        const reasonToSave = newStatus === 3 ? rejectionReason : selectedComplaint.rejectionReason;

        const updatedList = complaints.map(c =>
            c.id === selectedComplaint.id ? { ...c, status: newStatus, remarks, rejectionReason: reasonToSave } : c
        );
        setComplaints(updatedList);
        setSelectedComplaint({ ...selectedComplaint, status: newStatus, remarks, rejectionReason: reasonToSave });

        // Sync to "Backend" (Local Storage)
        const localMocks = JSON.parse(localStorage.getItem("complaints_backup") || "[]");
        const isLocal = localMocks.some((c: Complaint) => c.id === selectedComplaint.id);

        if (isLocal) {
            const updatedLocalMocks = localMocks.map((c: Complaint) =>
                c.id === selectedComplaint.id ? { ...c, status: newStatus, remarks, rejectionReason: reasonToSave } : c
            );
            localStorage.setItem("complaints_backup", JSON.stringify(updatedLocalMocks));
        }

        if (newStatus === 3) setShowRejectInput(false);
        alert(newStatus === 4 ? "FIR Officially Registered & Signed!" : "Case Status Updated!");
    };

    const handleAdminLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (loginCode === "admin" || loginCode === "1234") {
            setIsAdmin(true);
        } else {
            alert("Access Denied: Invalid Command Code");
        }
    };

    if (!isAdmin) {
        return (
            <main className="min-h-screen flex items-center justify-center bg-black text-white p-4">
                <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl">
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-blue-900/20 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-blue-500/20 animate-pulse">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight">System Restricted</h1>
                        <p className="text-gray-500 text-sm mt-2">Enter Commander Authorization Code</p>
                    </div>
                    <form onSubmit={handleAdminLogin} className="space-y-4">
                        <input
                            type="password"
                            placeholder="Type 'admin' to access..."
                            className="w-full bg-black border border-zinc-700 rounded-lg px-4 py-3 text-center tracking-widest text-white focus:ring-2 focus:ring-blue-600 outline-none"
                            value={loginCode}
                            onChange={(e) => setLoginCode(e.target.value)}
                        />
                        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg transition-colors">
                            Authenticate
                        </button>
                    </form>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen p-6 md:p-8 bg-[#050505] text-gray-100 font-sans selection:bg-blue-500/30">
            <div className="max-w-7xl mx-auto">
                <header className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 bg-clip-text text-transparent">Police Command Node</h1>
                        <p className="text-gray-500 text-sm mt-1">Decentralized Incident Response System</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-green-900/20 border border-green-500/20 text-green-400 text-xs font-bold uppercase tracking-wider">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                            </span>
                            Live Feed
                        </div>
                        <button onClick={() => setIsAdmin(false)} className="text-xs text-gray-500 hover:text-white transition-colors">Logout</button>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* List Column */}
                    <div className="lg:col-span-2 space-y-4">
                        <div className="flex items-center justify-between mb-2 px-1">
                            <h2 className="text-lg font-semibold text-gray-200">Incident Stream</h2>
                            <button
                                onClick={handleRefresh}
                                className="flex items-center gap-2 text-xs bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg transition-all group"
                            >
                                <svg className={`w-3 h-3 ${loading ? "animate-spin" : "group-hover:rotate-180 transition-transform"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                                {loading ? "Syncing..." : "Refresh Feed"}
                            </button>
                        </div>

                        <div className="bg-zinc-900/50 border border-white/5 rounded-2xl overflow-hidden shadow-2xl min-h-[500px] backdrop-blur-sm">
                            {loading ? (
                                <div className="h-full flex flex-col items-center justify-center py-20 space-y-4">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                                    <p className="text-xs text-gray-500 animate-pulse">Decrypting Blockchain Data...</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead className="bg-black/40 text-gray-500 text-xs uppercase tracking-wider">
                                            <tr>
                                                <th className="px-6 py-4 font-medium">Ticket</th>
                                                <th className="px-6 py-4 font-medium">Classification</th>
                                                <th className="px-6 py-4 font-medium">Timestamp</th>
                                                <th className="px-6 py-4 font-medium">Status</th>
                                                <th className="px-6 py-4 font-medium text-right"></th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5 text-sm">
                                            {complaints.length === 0 ? (
                                                <tr>
                                                    <td colSpan={5} className="px-6 py-20 text-center text-gray-500">No active signals detected.</td>
                                                </tr>
                                            ) : (
                                                complaints.map((c) => (
                                                    <tr key={c.id} onClick={() => setSelectedComplaint(c)} className={`group cursor-pointer hover:bg-white/5 transition-colors ${selectedComplaint?.id === c.id ? "bg-blue-500/5 border-l-2 border-blue-500" : "border-l-2 border-transparent"}`}>
                                                        <td className="px-6 py-4 font-mono text-gray-400 group-hover:text-white transition-colors">#{c.id.toString().slice(-4)}</td>
                                                        <td className="px-6 py-4 font-medium text-gray-300 group-hover:text-blue-200">{c.category}</td>
                                                        <td className="px-6 py-4 text-gray-500">
                                                            {(() => {
                                                                const secs = toUnixSeconds(c.timestamp);
                                                                return secs ? format(new Date(secs * 1000), "HH:mm") : "—";
                                                            })()}
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase border ${STATUS_STYLES[c.status] || "bg-gray-800 text-gray-400"}`}>
                                                                {STATUS_MAP[c.status] || "Unknown"}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 text-right">
                                                            <svg className="w-5 h-5 text-gray-600 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Detail Column */}
                    <div className="lg:col-span-1">
                        <AnimatePresence mode="wait">
                            {selectedComplaint ? (
                                <motion.div
                                    key="detail"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    className="bg-zinc-900 border border-white/10 rounded-2xl shadow-2xl p-6 sticky top-6"
                                >
                                    <div className="flex justify-between items-start mb-6">
                                        <div>
                                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                                Case #{selectedComplaint.id.toString().slice(-4)}
                                                {selectedComplaint.status === 4 && (
                                                    <span className="bg-purple-600 text-white text-[10px] px-2 py-0.5 rounded shadow">FIR FILED</span>
                                                )}
                                            </h2>
                                            <p className="text-xs text-gray-400 mt-1">Detailed Analysis</p>
                                        </div>
                                        <button onClick={() => setSelectedComplaint(null)} className="text-gray-500 hover:text-gray-300">
                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                        </button>
                                    </div>

                                    <div className="space-y-6">

                                        {/* Evidence Section - Highlights logic user asked for */}
                                        {selectedComplaint.evidence ? (
                                            <div className="bg-emerald-900/20 border border-emerald-500/30 rounded-lg p-3 flex items-center gap-3">
                                                <div className="p-2 bg-emerald-500/20 rounded text-emerald-400">
                                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                                </div>
                                                <div className="overflow-hidden">
                                                    <p className="text-xs font-bold text-emerald-400 uppercase">Evidence Attached</p>
                                                    <p className="text-xs text-emerald-300/70 truncate">{selectedComplaint.evidence}</p>
                                                </div>
                                                <button onClick={() => setViewingEvidence(selectedComplaint.evidence || "No File")} className="ml-auto text-xs bg-emerald-600 hover:bg-emerald-500 text-white px-2 py-1 rounded">View</button>
                                            </div>
                                        ) : (
                                            <div className="bg-white/5 rounded-lg p-3 text-center text-xs text-gray-500 border border-dashed border-white/10">
                                                No digital evidence provided by reporter.
                                            </div>
                                        )}

                                        <div className="bg-black/40 rounded-xl p-4 space-y-4">
                                            {selectedComplaint.description && (
                                                <div>
                                                    <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold mb-1">Description</p>
                                                    <p className="text-sm text-gray-300 leading-relaxed bg-white/5 p-3 rounded">{selectedComplaint.description}</p>
                                                </div>
                                            )}

                                            {selectedComplaint.personalDetails && (
                                                <div className="bg-blue-500/10 border border-blue-500/20 rounded p-3">
                                                    <p className="text-xs text-blue-400 uppercase tracking-widest font-semibold mb-2 flex items-center gap-2">
                                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                                        Verified Citizen Details
                                                    </p>
                                                    <div className="grid grid-cols-2 gap-2 text-sm">
                                                        <div>
                                                            <p className="text-[10px] text-gray-500">Name</p>
                                                            <p className="text-blue-200 font-medium">{selectedComplaint.personalDetails.name}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-[10px] text-gray-500">Aadhar</p>
                                                            <p className="text-blue-200 font-mono tracking-widest">{selectedComplaint.personalDetails.aadhar}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-[10px] text-gray-500">Mobile</p>
                                                            <p className="text-blue-200 font-mono">{selectedComplaint.personalDetails.mobile}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-[10px] text-gray-500">Email</p>
                                                            <p className="text-blue-200 truncate">{selectedComplaint.personalDetails.email}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            <div>
                                                <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold mb-1">Reporter DID</p>
                                                <p className="font-mono text-[10px] text-purple-300 break-all bg-purple-500/10 p-2 rounded border border-purple-500/20">{selectedComplaint.reporter}</p>
                                            </div>
                                        </div>

                                        <div className="space-y-3">
                                            <label className="block text-sm font-medium text-gray-300">Officer Remarks</label>
                                            <textarea
                                                className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-sm text-gray-200 focus:ring-1 focus:ring-blue-500 outline-none resize-none placeholder-gray-600"
                                                rows={3}
                                                value={remarks || selectedComplaint.remarks}
                                                onChange={(e) => setRemarks(e.target.value)}
                                                placeholder="Add notes for FIR documentation..."
                                            ></textarea>
                                        </div>

                                        <div className="pt-2 space-y-2">
                                            <div className="grid grid-cols-2 gap-2">
                                                <button onClick={() => handleStatusUpdate(1)} className="bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/50 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-all">Investigate</button>
                                                <button onClick={() => handleStatusUpdate(2)} className="bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/50 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-all">Resolve</button>
                                            </div>

                                            {/* Reason Display for Rejected Cases */}
                                            {selectedComplaint.status === 3 && selectedComplaint.rejectionReason && (
                                                <div className="bg-red-500/10 border border-red-500/20 p-3 rounded text-sm text-red-300">
                                                    <span className="font-bold block text-xs uppercase mb-1">Rejection Reason:</span>
                                                    {selectedComplaint.rejectionReason}
                                                </div>
                                            )}

                                            {/* Logic: FIR can only be registered if Investigating or Resolved */}
                                            <button
                                                onClick={() => handleStatusUpdate(4)}
                                                disabled={selectedComplaint.status === 4 || selectedComplaint.status === 3}
                                                className="w-full bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white border border-purple-500/50 py-3 rounded-lg text-xs font-bold uppercase tracking-widest shadow-lg shadow-purple-900/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                                {selectedComplaint.status === 4 ? "FIR Registered" : "Register Official FIR"}
                                            </button>

                                            {!showRejectInput ? (
                                                <div className="flex gap-2">
                                                    <button onClick={() => setShowRejectInput(true)} className="flex-1 text-red-500 hover:text-red-400 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 py-2 rounded text-xs font-medium transition-colors">Reject / Dismiss</button>
                                                    {(selectedComplaint.status === 2 || selectedComplaint.status === 3) && (
                                                        <button onClick={() => handleDelete(selectedComplaint.id)} className="px-3 bg-red-600/20 hover:bg-red-600/40 text-red-400 border border-red-600/30 rounded flex items-center justify-center">
                                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                        </button>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="space-y-2 bg-red-900/10 p-2 rounded border border-red-500/20 animate-in fade-in slide-in-from-top-2">
                                                    <textarea
                                                        className="w-full bg-black/40 border border-red-500/30 rounded p-2 text-xs text-white outline-none resize-none focus:ring-1 focus:ring-red-500 placeholder-red-300/30"
                                                        placeholder="Reason for rejection..."
                                                        rows={2}
                                                        autoFocus
                                                        value={rejectionReason}
                                                        onChange={(e) => setRejectionReason(e.target.value)}
                                                    ></textarea>
                                                    <div className="flex gap-2">
                                                        <button onClick={() => handleStatusUpdate(3)} className="flex-1 bg-red-600 hover:bg-red-500 text-white text-xs font-bold py-1.5 rounded">Confirm Rejection</button>
                                                        <button onClick={() => setShowRejectInput(false)} className="px-3 bg-transparent hover:bg-white/10 text-gray-400 text-xs rounded">Cancel</button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            ) : (
                                <div className="bg-zinc-900/30 border border-dashed border-white/5 rounded-2xl h-[500px] flex flex-col items-center justify-center text-gray-600 p-6 text-center">
                                    <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
                                        <svg className="w-8 h-8 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                    </div>
                                    <p className="text-sm font-medium">Select an incident to view details.</p>
                                    <p className="text-xs mt-1 max-w-[200px]">Review evidence, add remarks, and register FIRs from this panel.</p>
                                </div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {/* Evidence Viewer Modal */}
            <AnimatePresence>
                {viewingEvidence && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="bg-zinc-900 border border-zinc-700 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden"
                        >
                            <div className="flex items-center justify-between p-4 border-b border-white/10 bg-zinc-800">
                                <h3 className="text-white font-bold flex items-center gap-2">
                                    <svg className="w-5 h-5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                    Evidence Preview
                                </h3>
                                <button onClick={() => setViewingEvidence(null)} className="text-gray-400 hover:text-white transition-colors">
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                            </div>

                            <div className="p-8 flex flex-col items-center justify-center min-h-[300px] bg-[#0a0a0a]">
                                <div className="w-20 h-20 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mb-6 border border-emerald-500/20">
                                    <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                </div>
                                <p className="text-lg font-medium text-white mb-2">{viewingEvidence}</p>
                                <p className="text-sm text-gray-500 text-center max-w-sm mb-6">
                                    This file is secured on IPFS. In a production environment, this preview would render the image or PDF document directly.
                                </p>
                                <div className="flex gap-3">
                                    <button onClick={() => setViewingEvidence(null)} className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-sm border border-zinc-700">Close Preview</button>
                                    <button onClick={handleDownloadEvidence} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-medium flex items-center gap-2">
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                                        Download Original
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </main>
    );
}
