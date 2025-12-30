import Link from 'next/link';
import { LayoutDashboard, GraduationCap, FileBarChart } from 'lucide-react';

const Sidebar = () => {
    return (
        <div className="w-64 h-screen bg-slate-900 text-white fixed left-0 top-0 flex flex-col p-4">
            <div className="mb-8">
                <h1 className="text-xl font-bold text-indigo-400">SafeEquip Manager</h1>
            </div>
            <nav className="flex-1 space-y-2">
                <Link href="/" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-800 transition-colors bg-slate-800">
                    <LayoutDashboard size={20} />
                    <span>Dashboard</span>
                </Link>
                <Link href="/formations" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-800 transition-colors text-slate-400 hover:text-white">
                    <GraduationCap size={20} />
                    <span>Formations</span>
                </Link>
                <Link href="/rapports" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-800 transition-colors text-slate-400 hover:text-white">
                    <FileBarChart size={20} />
                    <span>Rapports</span>
                </Link>
                <Link href="/attendance" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-800 transition-colors text-slate-400 hover:text-white">
                    <FileBarChart size={20} />
                    <span>Attendance</span>
                </Link>
            </nav>
            <div className="pt-4 border-t border-slate-700 text-xs text-slate-500">
                v1.0.0
            </div>
        </div>
    );
};

export default Sidebar;
