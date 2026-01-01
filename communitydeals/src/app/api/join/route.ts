import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(req: Request) {
    try {
        const data = await req.json();

        const { name, email, phone, emailOptIn, referrer } = data;
        const timestamp = new Date().toISOString();

        const csvFilePath = path.join(process.cwd(), 'form-submissions.csv');
        const headers = ['timestamp', 'name', 'email', 'phone', 'emailOptIn', 'referrer'];

        const row = [
            `"${timestamp}"`,
            `"${name}"`,
            `"${email}"`,
            `"${phone}"`,
            `"${emailOptIn}"`,
            `"${referrer}"`
        ].join(',') + '\n';

        // Write headers if file doesn't exist
        if (!fs.existsSync(csvFilePath)) {
            const headerRow = headers.join(',') + '\n';
            fs.writeFileSync(csvFilePath, headerRow, { encoding: 'utf8' });
        }

        // Append new row
        fs.appendFileSync(csvFilePath, row, { encoding: 'utf8' });

        return NextResponse.json({ success: true });
    } catch (err: any) {
        console.error("🚨 API Error in /api/join:", err.message, err.stack);
        return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
    }
}