import { useCallback, useMemo } from "react";
import { useAppStore } from "../store/appStore";

export default function ImageCard({ photo, onReact, counts }) {
    const setSelectedImage = useAppStore((s) => s.setSelectedImage);
    const openModal = useAppStore((s) => s.openModal);

    const totalReactions = useMemo(() => {
        const c = counts?.[photo.id] || {};
        return Object.values(c).reduce((sum, v) => sum + v, 0);
    }, [counts, photo.id]);

    const open = useCallback(() => {
        setSelectedImage({
            id: photo.id,
            url: photo.urls.small,
            fullUrl: photo.urls.full,
            author: photo.user?.name || "Unknown",
        });
        openModal();
    }, [photo, setSelectedImage, openModal]);

    const emojis = ["❤️", "🔥", "👍", "😊", "🎉"];
    const heartCount = useMemo(() => {
        const c = counts?.[photo.id] || {};
        return c["❤️"] || 0;
    }, [counts, photo.id]);
    const aspects = ["aspect-[4/5]", "aspect-square", "aspect-[3/4]"];
    const aspectClass = aspects[photo.id.length % aspects.length];

    return (
        <div
            className={`relative group rounded overflow-hidden bg-surface-dark ${aspectClass}`}
        >
            <img
                src={photo.urls.small}
                alt={photo.alt_description || "Photo"}
                className="w-full h-full object-cover cursor-pointer transform transition-transform duration-300 group-hover:scale-105"
                onClick={open}
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors pointer-events-none" />
            <div className="absolute left-2 top-10 flex flex-col gap-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto">
                {emojis.map((e) => (
                    <button
                        key={e}
                        className="w-8 h-8 md:w-9 md:h-9 text-base md:text-lg bg-background-dark/70 hover:bg-background-dark rounded-full border border-border-dark flex items-center justify-center"
                        onClick={() => onReact(photo.id, e)}
                        aria-label={`React ${e}`}
                    >
                        {e}
                    </button>
                ))}
            </div>
            <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-background-dark/70 border border-border-dark rounded px-2 py-1">
                <span className="material-symbols-outlined text-primary">
                    favorite
                </span>
                <span className="text-sm">{heartCount}</span>
            </div>
            <div className="absolute top-2 left-2 text-xs text-[--color-text-muted] bg-background-dark/70 border border-border-dark rounded px-2 py-1 z-10">
                {totalReactions} reactions
            </div>
        </div>
    );
}
