import { useMemo, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import { useAppStore } from "../store/appStore";
import {
    db,
    newId,
    useInstantQuery,
    fallbackAddReaction,
    fallbackAddComment,
    fallbackDeleteComment,
    fallbackDeleteReaction,
} from "../lib/instantdb";

function Backdrop({ onClose }) {
    return (
        <div
            className="fixed inset-0 bg-black/50"
            onClick={onClose}
            aria-label="Close modal"
        />
    );
}

export default function ImageModal() {
    const { selectedImage, modalOpen, closeModal, user } = useAppStore();
    const [commentText, setCommentText] = useState("");

    const handleClose = useCallback(() => {
        setCommentText("");
        closeModal();
    }, [closeModal]);

    const imageId = selectedImage?.id ?? "__none__";

    const query = {
        reactions: {
            $: {
                where: { imageId },
            },
        },
        comments: {
            $: {
                where: { imageId },
            },
        },
    };
    const { data, error } = useInstantQuery(query);
    const reactionsList = useMemo(() => data?.reactions || [], [data]);
    const comments = data?.comments || [];

    const counts = useMemo(() => {
        const c = {};
        for (const r of reactionsList) {
            c[r.emoji] = (c[r.emoji] || 0) + 1;
        }
        return c;
    }, [reactionsList]);

    const emojis = ["❤️", "🔥", "👍", "😊", "🎉"];

    const addReaction = useCallback(
        (emoji) => {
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
        [imageId, user]
    );

    const addComment = useCallback(
        (e) => {
            e.preventDefault();
            const text = commentText.trim();
            if (!text) return;
            if (!db) {
                fallbackAddComment({
                    imageId,
                    text,
                    user: user.name,
                    color: user.color,
                });
                setCommentText("");
                return;
            }
            const txs = [
                db.tx.comments[newId()].update({
                    imageId,
                    text,
                    user: user.name,
                    color: user.color,
                    createdAt: Date.now(),
                }),
                db.tx.feed[newId()].update({
                    type: "comment",
                    message: `New comment added on Image`,
                    imageId,
                    user: user.name,
                    createdAt: Date.now(),
                }),
            ];
            db.transact(txs);
            setCommentText("");
        },
        [commentText, imageId, user]
    );

    const deleteComment = useCallback(
        (comment) => {
            if (comment.user !== user.name) return;
            if (!db) {
                fallbackDeleteComment(comment.id);
                return;
            }
            db.transact(db.tx.comments[comment.id].delete());
        },
        [user]
    );

    const deleteReaction = useCallback(
        (reaction) => {
            if (reaction.user !== user.name) return;
            if (!db) {
                fallbackDeleteReaction(reaction.id);
                return;
            }
            db.transact(db.tx.reactions[reaction.id].delete());
        },
        [user]
    );

    return createPortal(
        !modalOpen || !selectedImage ? null : (
            <div className="fixed inset-0 z-50 flex items-center justify-center">
                <Backdrop onClose={handleClose} />
                <div className="relative bg-white rounded shadow-xl max-w-5xl w-full mx-4 overflow-hidden">
                    <button
                        className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"
                        onClick={handleClose}
                    >
                        ✕
                    </button>
                    <div className="grid grid-cols-2 gap-0">
                        <div className="bg-black">
                            <img
                                src={selectedImage.fullUrl || selectedImage.url}
                                alt="Selected"
                                className="w-full h-full object-contain"
                            />
                        </div>
                        <div className="p-4 space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="font-semibold">
                                    {selectedImage.author}
                                </div>
                                <div className="text-sm text-gray-500">
                                    {error ? "Realtime error" : "Live"}
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                {emojis.map((e) => (
                                    <button
                                        key={e}
                                        className="w-9 h-9 text-xl bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center"
                                        onClick={() => addReaction(e)}
                                    >
                                        {e}
                                    </button>
                                ))}
                                <div className="ml-2 text-xs text-gray-600">
                                    {Object.entries(counts).map(([k, v]) => (
                                        <span key={k} className="mr-2">
                                            {k} {v}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <form onSubmit={addComment} className="flex gap-2">
                                <input
                                    className="flex-1 border rounded px-3 py-2"
                                    placeholder="Add a comment…"
                                    value={commentText}
                                    onChange={(e) =>
                                        setCommentText(e.target.value)
                                    }
                                />
                                <button className="px-4 py-2 rounded bg-black text-white">
                                    Send
                                </button>
                            </form>

                            <div className="space-y-2 max-h-80 overflow-y-auto">
                                {comments.map((c) => (
                                    <div
                                        key={c.id}
                                        className="flex items-start justify-between border rounded px-3 py-2"
                                    >
                                        <div>
                                            <div
                                                className="font-medium"
                                                style={{
                                                    color: c.color || "#374151",
                                                }}
                                            >
                                                {c.user}
                                            </div>
                                            <div className="text-sm text-gray-700">
                                                {c.text}
                                            </div>
                                        </div>
                                        {c.user === user.name && (
                                            <button
                                                className="text-xs text-red-500"
                                                onClick={() => deleteComment(c)}
                                            >
                                                delete
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>

                            <div className="space-y-2">
                                <div className="text-sm text-gray-500">
                                    Recent reactions
                                </div>
                                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                                    {reactionsList.map((r) => (
                                        <div
                                            key={r.id}
                                            className="flex items-center justify-between border rounded px-3 py-2"
                                        >
                                            <div className="flex items-center gap-2">
                                                <span className="text-xl">
                                                    {r.emoji}
                                                </span>
                                                <span
                                                    className="text-sm font-medium"
                                                    style={{
                                                        color:
                                                            r.color ||
                                                            "#374151",
                                                    }}
                                                >
                                                    {r.user}
                                                </span>
                                            </div>
                                            {r.user === user.name && (
                                                <button
                                                    className="text-xs text-red-500"
                                                    onClick={() =>
                                                        deleteReaction(r)
                                                    }
                                                >
                                                    delete
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        ),
        document.body
    );
}
