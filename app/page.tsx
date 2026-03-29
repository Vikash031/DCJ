import Link from "next/link";

export default function Home() {
    return (
        <main className="flex min-h-screen flex-col md:flex-row bg-black text-white overflow-hidden relative selection:bg-blue-500/30">
            {/* Background Effects */}
            <div className="absolute inset-0 bg-grid-white/[0.03] -z-10" />

            {/* Left Panel: Citizen Portal */}
            <div className="flex-1 flex flex-col items-center justify-center p-8 md:p-16 border-b md:border-b-0 md:border-r border-white/10 hover:bg-white/5 transition-colors duration-500 group relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                <div className="relative z-10 text-center space-y-6 max-w-md">
                    <div className="w-24 h-24 bg-blue-500/20 text-blue-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform duration-300">
                        <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </div>

                    <div>
                        <h2 className="text-4xl font-bold tracking-tight mb-2 text-white group-hover:text-blue-200 transition-colors">Citizen Reporting</h2>
                        <p className="text-gray-400 text-lg">
                            Securely file complaints with AI assistance. Anonymous, encrypted, and immutable.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 w-full max-w-xs">
                        <Link href="/report" className="inline-flex items-center justify-center px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all hover:shadow-lg hover:shadow-blue-500/30 gap-2 w-full">
                            <span>File a New Report</span>
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                        </Link>
                        <Link href="/my-reports" className="inline-flex items-center justify-center px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all hover:shadow-lg hover:shadow-blue-500/30 w-full text-sm">
                            Track Existing Complaints
                        </Link>
                    </div>
                </div>
            </div>

            {/* Right Panel: Police Dashboard */}
            <div className="flex-1 flex flex-col items-center justify-center p-8 md:p-16 hover:bg-white/5 transition-colors duration-500 group relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-bl from-purple-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                <div className="relative z-10 text-center space-y-6 max-w-md">
                    <div className="w-24 h-24 bg-purple-500/20 text-purple-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-purple-500/20 group-hover:scale-110 transition-transform duration-300">
                        <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                    </div>

                    <div>
                        <h2 className="text-4xl font-bold tracking-tight mb-2 text-white group-hover:text-purple-200 transition-colors">Police Command</h2>
                        <p className="text-gray-400 text-lg">
                            Restricted access for law enforcement officers. Verify evidence and register FIRs.
                        </p>
                    </div>

                    <Link href="/dashboard" className="inline-flex items-center justify-center px-8 py-4 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl transition-all hover:shadow-lg hover:shadow-purple-500/30 gap-2">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                        <span>Access Dashboard</span>
                    </Link>

                    <p className="text-xs text-red-400/70 font-mono mt-4 uppercase tracking-widest border border-red-500/20 rounded px-2 py-1 inline-block">
                        Authorized Personnel Only
                    </p>
                </div>
            </div>

            {/* Branding Overlay */}
            <div className="absolute top-8 left-1/2 -translate-x-1/2 text-center pointer-events-none z-20">
                <div className="inline-block px-4 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-2">
                    <span className="text-xs font-bold tracking-[0.2em] text-gray-300">DECENTRALIZED JUSTICE PROTOCOL</span>
                </div>
            </div>

            {/* Footer Stats / Decor */}
            <div className="absolute bottom-6 w-full flex justify-between text-[10px] text-gray-600 px-6 font-mono pointer-events-none z-20">
                <div className="flex gap-4">
                    <span>SYS: ONLINE</span>
                    <span>NET: ETH-MAIN</span>
                </div>
                <div>
                    SECURED BY ETHEREUM
                </div>
            </div>
        </main>
    );
}
