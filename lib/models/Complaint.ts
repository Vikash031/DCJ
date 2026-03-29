import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IComplaint extends Document {
    reporterDID: string;
    description: string;
    category: string;
    severity: string;
    status: string; // 'Pending', 'Investigating', 'Resolved', 'Rejected'
    encryptedDataHash: string;
    evidence?: string;
    personalDetails: {
        name: string;
        email: string;
        mobile: string;
        aadhar: string;
    };
    createdAt: Date;
}

const ComplaintSchema = new Schema<IComplaint>({
    reporterDID: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    severity: { type: String, default: 'Medium' },
    status: { type: String, default: 'Pending' },
    encryptedDataHash: { type: String, required: true },
    evidence: { type: String },
    personalDetails: {
        name: { type: String, required: true },
        email: { type: String, required: true },
        mobile: { type: String, required: true },
        aadhar: { type: String, required: true },
    },
    createdAt: { type: Date, default: Date.now },
});

// Prevent model recompilation error in development
const Complaint: Model<IComplaint> = mongoose.models.Complaint || mongoose.model<IComplaint>('Complaint', ComplaintSchema);

export default Complaint;
