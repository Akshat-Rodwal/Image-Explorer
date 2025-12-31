import { useInfiniteQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useCallback } from "react";
import { fetchPhotos } from "../api/unsplash";
import ImageCard from "./ImageCard";
import {
    db,
    newId,
    useInstantQuery,
    fallbackAddReaction,
} from "../lib/instantdb";
import { useAppStore } from "../store/appStore";

export default function Gallery() {
    const user = useAppStore((s) => s.user);

    const {
        data,
        isLoading,
        isError,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        error,
        refetch,
    } = useInfiniteQuery({
        queryKey: ["unsplash", "photos"],
        queryFn: ({ pageParam }) => fetchPhotos({ pageParam, perPage: 18 }),
        initialPageParam: 1,
        getNextPageParam: (last) => last.page + 1,
        staleTime: 1000 * 60,
    });

    // Subscribe to all reactions and compute counts for grid items
    const { data: realtime } = useInstantQuery({ reactions: {} });
    const reactionCounts = useMemo(() => {
        const counts = {};
        const list = realtime?.reactions || [];
        for (const r of list) {
            counts[r.imageId] = counts[r.imageId] || {};
            counts[r.imageId][r.emoji] = (counts[r.imageId][r.emoji] || 0) + 1;
        }
        return counts;
    }, [realtime]);

    const sentinelRef = useRef(null);
    useEffect(() => {
        const sentinel = sentinelRef.current;
        if (!sentinel) return;
        const io = new IntersectionObserver(
            (entries) => {
                if (
                    entries[0].isIntersecting &&
                    hasNextPage &&
                    !isFetchingNextPage
                ) {
                    fetchNextPage();
                }
            },
            { rootMargin: "400px" }
        );
        io.observe(sentinel);
        return () => io.disconnect();
    }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

    const onReact = useCallback(
        (imageId, emoji) => {
            if (!db) {
                fallbackAddReaction({
                    imageId,
                    emoji,
                    user: user.name,
                    color: user.color,
                });
                return;
            }
            const txs = [
                db.tx.reactions[newId()].update({
                    imageId,
                    emoji,
                    user: user.name,
                    color: user.color,
                    createdAt: Date.now(),
                }),
                db.tx.feed[newId()].update({
                    type: "reaction",
                    message: `User reacted ${emoji} to Image`,
                    imageId,
                    emoji,
                    user: user.name,
                    createdAt: Date.now(),
                }),
            ];
            db.transact(txs);
        },
        [user]
    );

    if (isLoading) {
        return <div className="p-6 text-gray-500">Loading images…</div>;
    }
    if (isError) {
        return (
            <div className="p-6">
                <div className="text-red-500">Failed to load images</div>
                {error?.message && (
                    <div className="mt-2 text-sm text-gray-600">
                        {error.message}
                    </div>
                )}
                <button
                    className="mt-4 px-3 py-2 rounded bg-black text-white"
                    onClick={() => refetch()}
                >
                    Retry
                </button>
            </div>
        );
    }

    const photos = data?.pages.flatMap((p) => p.data) || [];

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {photos.map((photo) => (
                    <ImageCard
                        key={photo.id}
                        photo={photo}
                        onReact={onReact}
                        counts={reactionCounts}
                    />
                ))}
            </div>
            <div ref={sentinelRef} className="h-10" />
            {isFetchingNextPage && (
                <div className="text-center text-gray-400 pb-6">
                    Loading more…
                </div>
            )}
        </div>
    );
}
