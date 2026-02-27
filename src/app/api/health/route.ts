import { NextResponse } from 'next/server';

export function GET() {
  const uptime = process.uptime();
  return NextResponse.json({
    success: true,
    data: {
      status: 'ok',
      uptime,
      timestamp: new Date().toISOString()
    }
  });
}

export default GET;
