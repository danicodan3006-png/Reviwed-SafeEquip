import { Calendar, Users, Briefcase } from 'lucide-react';

export interface Session {
    id: string;
    title: string;
    date: string; // ISO date string
    instructor: string;
    participants: number;
    status: 'Planifié' | 'En cours' | 'Terminé';
    type: string;
}

export interface Stats {
    totalTrained: number;
    sessionsMonth: number;
    successRate: number;
    activeCertifications: number;
}

export const stats: Stats = {
    totalTrained: 124,
    sessionsMonth: 12,
    successRate: 98,
    activeCertifications: 850
};

export const sessions: Session[] = [
    {
        id: '1',
        title: 'Formation Travail en Hauteur',
        date: '2025-12-30T09:00:00',
        instructor: 'Jean Dupont',
        participants: 12,
        status: 'En cours',
        type: 'Sécurité'
    },
    {
        id: '2',
        title: 'Permis Feu - Niveau 1',
        date: '2025-12-31T14:00:00',
        instructor: 'Marie Currie',
        participants: 8,
        status: 'Planifié',
        type: 'Technique'
    },
    {
        id: '3',
        title: 'Induction Site - Nouveaux',
        date: '2025-12-28T08:30:00',
        instructor: 'Paul Martin',
        participants: 15,
        status: 'Terminé',
        type: 'Onboarding'
    },
    {
        id: '4',
        title: 'Habilitation Électrique B1V',
        date: '2025-12-29T10:00:00',
        instructor: 'Sarah Connor',
        participants: 6,
        status: 'Terminé',
        type: 'Technique'
    },
    {
        id: '5',
        title: 'Gestes et Postures',
        date: '2026-01-05T09:00:00',
        instructor: 'Jean Dupont',
        participants: 20,
        status: 'Planifié',
        type: 'Santé'
    }
];
