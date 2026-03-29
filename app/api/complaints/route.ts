import connectToDatabase from '@/lib/db';
import Complaint from '@/lib/models/Complaint';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        await connectToDatabase();

        const body = await req.json();

        // Basic validation could go here

        const complaint = await Complaint.create(body);

        return NextResponse.json({ success: true, data: complaint }, { status: 201 });
    } catch (error: any) {
        console.error('Failed to create complaint:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function GET() {
    try {
        await connectToDatabase();
        const complaints = await Complaint.find({}).sort({ createdAt: -1 });
        return NextResponse.json({ success: true, data: complaints });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
