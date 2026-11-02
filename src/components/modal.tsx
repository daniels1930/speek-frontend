"use client";

import { useEffect, useId, type ReactNode } from "react";

type ModalProps = {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
};

export default function Modal({
    isOpen,
    onClose,
    title,
    children,
}: ModalProps) {
    const titleId = useId();

    useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
        if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
        onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
        }}
        >
        <section
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-box border border-base-300 bg-base-100 p-6 shadow-xl"
        >
            <header className="mb-4 flex items-center justify-between gap-4">
            <h2 id={titleId} className="text-xl font-semibold">
                {title}
            </h2>
            <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="btn btn-ghost btn-sm btn-square"
            >
                ×
            </button>
            </header>
            {children}
        </section>
        </div>
    );
}