"use server";

import prisma from "@/lib/prisma";

// ═══════════════════════════════════════════════════════════════
// ATTENDANCE (POINTAGE DIGITAL)
// ═══════════════════════════════════════════════════════════════

export async function getAttendances(teamId?: string) {
    return await prisma.attendance.findMany({
        where: teamId ? { teamId } : undefined,
        include: {
            entries: true,
            team: true,
        },
        orderBy: { shiftDate: 'desc' },
        take: 50,
    });
}

export async function getAttendanceById(id: string) {
    return await prisma.attendance.findUnique({
        where: { id },
        include: {
            entries: true,
            team: {
                include: {
                    section: {
                        include: { department: true }
                    }
                }
            },
        },
    });
}

export async function createAttendance(data: {
    teamId: string;
    shiftDate: Date;
    shiftType: string;
    supervisorName: string;
    supervisorId?: string;
    notes?: string;
    entries: {
        agentName: string;
        agentMatricule?: string;
        isPresent: boolean;
        arrivalTime?: Date;
        absenceReason?: string;
        notes?: string;
    }[];
}) {
    const totalPresent = data.entries.filter(e => e.isPresent).length;
    const totalAbsent = data.entries.filter(e => !e.isPresent).length;

    return await prisma.attendance.create({
        data: {
            teamId: data.teamId,
            shiftDate: data.shiftDate,
            shiftType: data.shiftType,
            supervisorName: data.supervisorName,
            supervisorId: data.supervisorId,
            totalPresent,
            totalAbsent,
            notes: data.notes,
            entries: {
                create: data.entries,
            },
        },
        include: { entries: true },
    });
}

export async function updateAttendanceEntry(id: string, data: {
    isPresent?: boolean;
    arrivalTime?: Date;
    departureTime?: Date;
    absenceReason?: string;
    notes?: string;
}) {
    return await prisma.attendanceEntry.update({
        where: { id },
        data,
    });
}

export async function validateAttendance(id: string, validatedBy: string) {
    const attendance = await prisma.attendance.findUnique({
        where: { id },
        include: { entries: true },
    });

    if (!attendance) throw new Error("Attendance not found");

    const totalPresent = attendance.entries.filter(e => e.isPresent).length;
    const totalAbsent = attendance.entries.filter(e => !e.isPresent).length;

    return await prisma.attendance.update({
        where: { id },
        data: {
            status: 'VALIDATED',
            validatedBy,
            validatedAt: new Date(),
            totalPresent,
            totalAbsent,
        },
    });
}

export async function rejectAttendance(id: string, validatedBy: string, reason?: string) {
    return await prisma.attendance.update({
        where: { id },
        data: {
            status: 'REJECTED',
            validatedBy,
            validatedAt: new Date(),
            notes: reason,
        },
    });
}

export async function getPendingAttendances() {
    return await prisma.attendance.findMany({
        where: { status: 'PENDING' },
        include: {
            entries: true,
            team: {
                include: {
                    section: {
                        include: { department: true }
                    }
                }
            },
        },
        orderBy: { createdAt: 'desc' },
    });
}

export async function getAttendanceStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [pending, validated, todayRecords] = await Promise.all([
        prisma.attendance.count({ where: { status: 'PENDING' } }),
        prisma.attendance.count({ where: { status: 'VALIDATED' } }),
        prisma.attendance.findMany({
            where: { shiftDate: { gte: today } },
            include: { entries: true },
        }),
    ]);

    const totalPresent = todayRecords.reduce((sum, a) => sum + a.totalPresent, 0);
    const totalAbsent = todayRecords.reduce((sum, a) => sum + a.totalAbsent, 0);

    return {
        pending,
        validated,
        totalPresent,
        totalAbsent,
        todayRecordsCount: todayRecords.length,
    };
}
