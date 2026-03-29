
export interface AIAnalysisResult {
    category: string;
    severity: "Low" | "Medium" | "High";
    summary: string;
    suggestedAction: string;
}

export async function analyzeComplaint(description: string): Promise<AIAnalysisResult> {
    // Mock AI delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    const lowerDesc = description.toLowerCase();

    let result: AIAnalysisResult = {
        category: "General Cybercrime",
        severity: "Low",
        summary: "User reported an unspecified cyber incident.",
        suggestedAction: "File a general report and monitor accounts.",
    };

    if (lowerDesc.includes("bank") || lowerDesc.includes("money") || lowerDesc.includes("fraud") || lowerDesc.includes("otp")) {
        result = {
            category: "Financial Fraud",
            severity: "High",
            summary: "Potential financial fraud involving banking or OTP theft.",
            suggestedAction: "Immediately freeze bank accounts and file a formal FIR.",
        };
    } else if (lowerDesc.includes("threat") || lowerDesc.includes("harass") || lowerDesc.includes("message")) {
        result = {
            category: "Online Harassment",
            severity: "Medium",
            summary: "User reported harassment or threatening messages.",
            suggestedAction: "Block the sender and save screenshots as evidence.",
        };
    } else if (lowerDesc.includes("hack") || lowerDesc.includes("access")) {
        result = {
            category: "Hacking / Unauthorized Access",
            severity: "High",
            summary: "Unauthorized access to personal or system accounts.",
            suggestedAction: "Change passwords immediately and enable 2FA.",
        };
    }

    return result;
}
