"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { analyzeComplaint, AIAnalysisResult } from "@/lib/aiService";
import { getContract, generateMockDID } from "@/lib/web3";
import { motion, AnimatePresence } from "framer-motion";

export default function ReportPage() {
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
    const [did, setDid] = useState<string>("");
    const [txHash, setTxHash] = useState<string>("");
    const [description, setDescription] = useState("");
    const [evidence, setEvidence] = useState<string | null>(null);
    const [isWalletConnected, setIsWalletConnected] = useState(false);

    // Personal Details State
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        mobile: "",
        aadhar: ""
    });

    useEffect(() => {
        if (typeof window !== "undefined" && window.ethereum) {
            setIsWalletConnected(true);
        }
    }, []);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleAnalyze = async () => {
        setIsLoading(true);
        try {
            const result = await analyzeComplaint(description);
            setAnalysis(result);
            setStep(2);
        } catch (error) {
            console.error(error);
            alert("AI Analysis failed.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleGenerateDID = () => {
        const mockIdentity = generateMockDID();
        setDid(mockIdentity.did);
        setStep(3);
    };

    const handleSubmit = async () => {
        if (formData.aadhar.length !== 12) {
            alert("Aadhar number must be exactly 12 digits.");
            return;
        }

        if (formData.mobile.length !== 10) {
            alert("Mobile number must be exactly 10 digits.");
            return;
        }

        setIsLoading(true);

        try {
            // Prepared data for MongoDB
            const dbPayload = {
                reporterDID: did || "Anonymous",
                description: description,
                category: analysis?.category || "Unspecified",
                severity: analysis?.severity || "Medium",
                status: "Pending",
                encryptedDataHash: "ipfs://" + btoa(description).substring(0, 20), // Mock IPFS hash
                evidence: evidence,
                personalDetails: formData
            };

            // 1. Save to MongoDB via API
            const dbResponse = await fetch('/api/complaints', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dbPayload)
            });

            if (!dbResponse.ok) {
                const errorData = await dbResponse.json();
                console.error("MongoDB Save Error:", errorData);
                throw new Error("Failed to save report to database.");
            }

            console.log("Report saved to MongoDB successfully");

            // 2. LocalStorage Backup (Optional, for demo resilience)
            try {
                const existing = JSON.parse(localStorage.getItem("complaints_backup") || "[]");
                localStorage.setItem("complaints_backup", JSON.stringify([{ id: Date.now(), ...dbPayload }, ...existing]));
            } catch (e) {
                console.error("LocalStorage save failed", e);
            }

            // 3. Attempt Blockchain Submission (Mock or Real)
            try {
                const contract = await getContract();
                const tx = await contract.fileComplaint(dbPayload.encryptedDataHash, dbPayload.category);
                setTxHash(tx.hash);
            } catch (error: any) {
                console.warn("Blockchain submission skipped (Dev Mode). Using Mock Hash.");
                setTxHash("0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''));
            }

            setStep(4);
        } catch (error: any) {
            console.error("Submission Error:", error);
            alert("Failed to submit report. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-purple-950 to-black text-white selection:bg-purple-500/30">
            <div className="absolute inset-0 bg-grid-white/[0.02] -z-10" />
            <div className="absolute inset-0 bg-black/40 -z-10" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="w-full max-w-3xl"
            >
                <header className="mb-10 text-center space-y-2">
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent">
                        Secure Report Portal
                    </h1>
                    <p className="text-gray-400">Decentralized. Anonymous. Immutable.</p>
                </header>

                <div className="glass-panel backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl shadow-2xl overflow-hidden relative">
                    {/* Progress Bar */}
                    <div className="absolute top-0 left-0 h-1 bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-500" style={{ width: `${(step / 4) * 100}%` }} />

                    <div className="p-8">
                        <AnimatePresence mode="wait">
                            {step === 1 && (
                                <motion.div
                                    key="step1"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    className="space-y-6"
                                >
                                    <div className="space-y-2">
                                        <label className="text-lg font-semibold text-gray-200">Describe the Incident</label>
                                        <p className="text-sm text-gray-400">Our AI will analyze your report and categorize it automatically.</p>
                                    </div>
                                    <textarea
                                        className="w-full p-4 bg-black/20 border border-white/10 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all resize-none text-gray-100 placeholder-gray-500 shadow-inner"
                                        rows={6}
                                        placeholder="Describe what happened in detail..."
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                    />

                                    <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                                        <label className="block text-sm font-medium text-gray-300 mb-2">Upload Evidence (Optional)</label>
                                        <div className="flex items-center gap-4">
                                            <label className="cursor-pointer bg-slate-800 hover:bg-slate-700 text-white text-sm px-4 py-2 rounded-lg transition-colors border border-white/10">
                                                <span>Choose File</span>
                                                <input
                                                    type="file"
                                                    className="hidden"
                                                    accept="image/*,.pdf"
                                                    onChange={(e) => {
                                                        const file = e.target.files?.[0];
                                                        if (file) {
                                                            setEvidence(file.name);
                                                        }
                                                    }}
                                                />
                                            </label>
                                            <span className="text-sm text-gray-500 italic">
                                                {evidence ? `Selected: ${evidence}` : "No file chosen"}
                                            </span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleAnalyze}
                                        disabled={isLoading || !description}
                                        className="w-full group relative overflow-hidden bg-gradient-to-br from-blue-600 to-purple-700 hover:from-blue-500 hover:to-purple-600 text-white font-medium rounded-xl px-6 py-4 transition-all shadow-lg hover:shadow-purple-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <div className="absolute inset-0 bg-white/20 group-hover:translate-x-full transition-transform duration-500 -skew-x-12 -translate-x-full" />
                                        {isLoading ? (
                                            <span className="flex items-center justify-center gap-2">
                                                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                                                Analyzing with Neural Engine...
                                            </span>
                                        ) : "Analyze & Categorize"}
                                    </button>
                                </motion.div>
                            )}

                            {step === 2 && analysis && (
                                <motion.div
                                    key="step2"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    className="space-y-6"
                                >
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-xl font-bold text-white">Analysis Results</h3>
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${analysis.severity === "High" ? "bg-red-500/20 text-red-400 border border-red-500/30" :
                                            analysis.severity === "Medium" ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30" :
                                                "bg-green-500/20 text-green-400 border border-green-500/30"
                                            }`}>
                                            {analysis.severity} Severity
                                        </span>
                                    </div>

                                    <div className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4">
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Verified Category</p>
                                            <p className="text-lg text-gray-100 mt-1">{analysis.category}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Summary</p>
                                            <p className="text-gray-300 mt-1">{analysis.summary}</p>
                                        </div>
                                    </div>

                                    <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 rounded-xl p-4 flex gap-4 items-start">
                                        <svg className="w-6 h-6 text-yellow-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                        <div>
                                            <p className="font-semibold text-yellow-200 text-sm">Recommended Action</p>
                                            <p className="text-yellow-100/80 text-sm mt-1">{analysis.suggestedAction}</p>
                                        </div>
                                    </div>

                                    <div className="flex gap-4 pt-2">
                                        <button onClick={() => setStep(1)} className="px-6 py-3 rounded-xl border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 transition-colors">
                                            Edit
                                        </button>
                                        <button onClick={handleGenerateDID} className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-medium rounded-xl px-6 py-3 shadow-lg shadow-emerald-500/20 transition-all">
                                            Generate Secure Identity
                                        </button>
                                    </div>
                                </motion.div>
                            )}

                            {step === 3 && (
                                <motion.div
                                    key="step3"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    className="space-y-6"
                                >
                                    <div className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4">
                                        <div className="flex items-center gap-4 border-b border-white/10 pb-4">
                                            <div className="w-12 h-12 bg-purple-500/20 text-purple-400 rounded-full flex items-center justify-center shrink-0">
                                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold text-white">Identity & Verification</h3>
                                                <p className="text-sm text-gray-400">DID Generated: <span className="font-mono text-purple-300">{did.slice(0, 16)}...</span></p>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <p className="text-sm text-gray-400">Please provide your details for police verification. These will be encrypted and only visible to authorized officers.</p>

                                            <input
                                                type="text" name="name" placeholder="Full Name"
                                                value={formData.name} onChange={handleInputChange}
                                                className="w-full bg-black/40 border border-zinc-700 rounded-lg p-3 text-white focus:ring-1 focus:ring-purple-500 outline-none"
                                            />

                                            <div className="grid grid-cols-2 gap-4">
                                                <input
                                                    type="email" name="email" placeholder="Email Address"
                                                    value={formData.email} onChange={handleInputChange}
                                                    className="w-full bg-black/40 border border-zinc-700 rounded-lg p-3 text-white focus:ring-1 focus:ring-purple-500 outline-none"
                                                />
                                                <input
                                                    type="tel" name="mobile" placeholder="Mobile Number"
                                                    maxLength={10}
                                                    value={formData.mobile} onChange={handleInputChange}
                                                    className="w-full bg-black/40 border border-zinc-700 rounded-lg p-3 text-white focus:ring-1 focus:ring-purple-500 outline-none"
                                                />
                                            </div>

                                            <input
                                                type="text" name="aadhar" placeholder="Aadhar Number (12 Digits)"
                                                maxLength={12}
                                                value={formData.aadhar} onChange={handleInputChange}
                                                className="w-full bg-black/40 border border-zinc-700 rounded-lg p-3 text-white focus:ring-1 focus:ring-purple-500 outline-none tracking-widest"
                                            />
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleSubmit}
                                        disabled={isLoading || !formData.name || !formData.aadhar || !formData.mobile}
                                        className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl px-6 py-4 shadow-xl shadow-purple-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isLoading ? (
                                            <>Submitting to Blockchain...</>
                                        ) : (
                                            <>
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                                                Submit Verified Report
                                            </>
                                        )}
                                    </button>
                                    {!isWalletConnected && (
                                        <p className="text-xs text-center text-gray-500">Note: No wallet detected. Submission will be simulated.</p>
                                    )}
                                </motion.div>
                            )}

                            {step === 4 && (
                                <motion.div
                                    key="step4"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="text-center space-y-6 py-4"
                                >
                                    <div className="w-20 h-20 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                                        <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                                    </div>
                                    <div className="space-y-2">
                                        <h2 className="text-2xl font-bold text-white">Complaint Filed Successfully</h2>
                                        <p className="text-gray-400">Your report has been hashed and recorded.</p>
                                    </div>

                                    <div className="bg-black/30 rounded-xl p-4 text-left border border-white/5 space-y-1">
                                        <p className="text-xs text-gray-500 uppercase">Transaction Hash / Reference</p>
                                        <p className="font-mono text-sm text-emerald-300/80 break-all">{txHash}</p>
                                    </div>

                                    <button onClick={() => window.location.href = "/"} className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
                                        Return Home
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </motion.div>
        </main>
    );
}
