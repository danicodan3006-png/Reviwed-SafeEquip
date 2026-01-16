'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';

interface SignaturePadProps {
    onSign: (signatureData: string) => void;
    onCancel: () => void;
    signerName: string;
    signerRole: string;
    documentTitle: string;
}

/**
 * Digital Signature Pad Component
 * Captures signature on canvas and exports as Base64 PNG
 */
export function SignaturePad({
    onSign,
    onCancel,
    signerName,
    signerRole,
    documentTitle
}: SignaturePadProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [hasSignature, setHasSignature] = useState(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Set up canvas
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Draw signature line
        ctx.beginPath();
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1;
        ctx.moveTo(20, canvas.height - 40);
        ctx.lineTo(canvas.width - 20, canvas.height - 40);
        ctx.stroke();

        // Reset for drawing
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
    }, []);

    const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
        setIsDrawing(true);
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const rect = canvas.getBoundingClientRect();
        const x = 'touches' in e
            ? e.touches[0].clientX - rect.left
            : e.clientX - rect.left;
        const y = 'touches' in e
            ? e.touches[0].clientY - rect.top
            : e.clientY - rect.top;

        ctx.beginPath();
        ctx.moveTo(x, y);
    };

    const draw = (e: React.MouseEvent | React.TouchEvent) => {
        if (!isDrawing) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const rect = canvas.getBoundingClientRect();
        const x = 'touches' in e
            ? e.touches[0].clientX - rect.left
            : e.clientX - rect.left;
        const y = 'touches' in e
            ? e.touches[0].clientY - rect.top
            : e.clientY - rect.top;

        ctx.lineTo(x, y);
        ctx.stroke();
        setHasSignature(true);
    };

    const stopDrawing = () => {
        setIsDrawing(false);
    };

    const clearSignature = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Clear and redraw background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Redraw signature line
        ctx.beginPath();
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1;
        ctx.moveTo(20, canvas.height - 40);
        ctx.lineTo(canvas.width - 20, canvas.height - 40);
        ctx.stroke();

        // Reset for drawing
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;

        setHasSignature(false);
    };

    const submitSignature = () => {
        const canvas = canvasRef.current;
        if (!canvas || !hasSignature) return;

        // Get signature as Base64 PNG
        const signatureData = canvas.toDataURL('image/png');
        onSign(signatureData);
    };

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-black">Signature Numérique</h2>
                            <p className="text-white/70 text-sm">{documentTitle}</p>
                        </div>
                        <button
                            onClick={onCancel}
                            className="p-2 hover:bg-white/20 rounded-lg transition"
                            aria-label="Fermer"
                        >
                            <X size={24} />
                        </button>
                    </div>
                </div>

                {/* Signer Info */}
                <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500">Signataire</p>
                            <p className="font-bold text-slate-800">{signerName}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-slate-500">Rôle</p>
                            <p className="font-bold text-indigo-600">{signerRole}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-slate-500">Date & Heure</p>
                            <p className="font-bold text-slate-800">
                                {new Date().toLocaleString('fr-FR')}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Canvas */}
                <div className="p-6">
                    <p className="text-sm text-slate-500 mb-3 text-center">
                        Signez dans la zone ci-dessous
                    </p>
                    <div className="border-2 border-dashed border-slate-300 rounded-xl p-2 bg-slate-50">
                        <canvas
                            ref={canvasRef}
                            width={450}
                            height={200}
                            className="w-full cursor-crosshair rounded-lg touch-none"
                            onMouseDown={startDrawing}
                            onMouseMove={draw}
                            onMouseUp={stopDrawing}
                            onMouseLeave={stopDrawing}
                            onTouchStart={startDrawing}
                            onTouchMove={draw}
                            onTouchEnd={stopDrawing}
                        />
                    </div>

                    {/* Legal Notice */}
                    <p className="text-[10px] text-slate-400 mt-3 text-center">
                        En signant, je certifie l'exactitude des informations et j'accepte la responsabilité légale associée.
                        Cette signature est horodatée et cryptographiquement liée au document.
                    </p>
                </div>

                {/* Actions */}
                <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-between">
                    <button
                        onClick={clearSignature}
                        className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-xl font-bold text-sm transition"
                    >
                        <RotateCcw size={16} />
                        Effacer
                    </button>
                    <div className="flex gap-3">
                        <button
                            onClick={onCancel}
                            className="px-5 py-2.5 text-slate-600 hover:bg-slate-200 rounded-xl font-bold text-sm transition"
                        >
                            Annuler
                        </button>
                        <button
                            onClick={submitSignature}
                            disabled={!hasSignature}
                            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-xl font-bold text-sm transition flex items-center gap-2"
                        >
                            <Check size={16} />
                            Signer
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SignaturePad;
