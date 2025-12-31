import Gallery from "./components/Gallery";
import Feed from "./components/Feed";
import ImageModal from "./components/ImageModal";
import { useAppStore } from "./store/appStore";

export default function App() {
    const user = useAppStore((s) => s.user);

    return (
        <div className="min-h-screen bg-background-dark text-white font-body">
            <header className="sticky top-0 z-40 border-b border-border-dark bg-surface-dark/80 backdrop-blur-xl">
                <div className="max-w-8xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="text-xl font-display font-bold">
                            Image Explorer
                        </div>
                        <div className="hidden lg:flex items-center gap-2 ml-6">
                            <button className="px-3 py-1 rounded-full border border-border-dark text-xs text-[--color-text-muted] hover:bg-surface-dark">
                                Trending
                            </button>
                            <button className="px-3 py-1 rounded-full border border-border-dark text-xs text-[--color-text-muted] hover:bg-surface-dark">
                                Nature
                            </button>
                            <button className="px-3 py-1 rounded-full border border-border-dark text-xs text-[--color-text-muted] hover:bg-surface-dark">
                                3D Render
                            </button>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="max-w-sm w-full hidden md:block">
                            <div className="flex items-center gap-2 rounded-full border border-border-dark bg-surface-dark px-3 py-2">
                                <span className="material-symbols-outlined text-[--color-text-muted]">
                                    search
                                </span>
                                <input
                                    className="flex-1 bg-transparent outline-none text-sm"
                                    placeholder="Search images"
                                />
                            </div>
                        </div>
                        <button className="flex items-center gap-2 px-3 py-2 rounded border border-border-dark bg-surface-dark hover:bg-background-dark">
                            <span className="material-symbols-outlined text-primary">
                                cloud_upload
                            </span>
                            <span className="text-sm">Upload</span>
                        </button>
                        <div className="relative">
                            <button className="p-2 rounded border border-border-dark bg-surface-dark hover:bg-background-dark">
                                <span className="material-symbols-outlined">
                                    notifications
                                </span>
                            </button>
                            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-red-500" />
                        </div>
                        <div className="flex items-center gap-2">
                            <div
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: user.color }}
                                title={user.name}
                            />
                            <div className="text-sm text-[--color-text-muted]">
                                {user.name}
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-8xl mx-auto px-6 py-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2">
                        <Gallery />
                    </div>
                    <div className="lg:col-span-1">
                        <Feed />
                    </div>
                </div>
            </main>

            <ImageModal />
        </div>
    );
}
