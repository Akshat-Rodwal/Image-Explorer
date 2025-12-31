import { useInstantQuery } from "../lib/instantdb";
import { useAppStore } from "../store/appStore";

export default function Feed() {
    const setSelectedImage = useAppStore((s) => s.setSelectedImage);
    const openModal = useAppStore((s) => s.openModal);

    const { data } = useInstantQuery({ feed: {} });
    const list = Array.isArray(data?.feed) ? data.feed : [];
    const feed = list.slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

    console.log("New Feed Data:", data);

    const focusImage = (imageId) => {
        if (!imageId) return;
        setSelectedImage({ id: imageId });
        openModal();
    };

    return (
        <div className="p-4">
            <div className="text-lg font-semibold">Live Activity</div>
            <div>
                {feed.map((f) => (
                    <button
                        key={f.id}
                        onClick={() => focusImage(f.imageId)}
                        className="block w-full text-left border rounded px-3 py-2 my-2"
                    >
                        <div>{f.message}{f.emoji ? ` ${f.emoji}` : ""}</div>
                        <div className="text-xs">{f.user}</div>
                    </button>
                ))}
                {feed.length === 0 && (
                    <div className="text-sm">No activity yet</div>
                )}
            </div>
        </div>
    );
}
