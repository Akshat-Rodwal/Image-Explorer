import { init, id, i } from "@instantdb/react";
import { useEffect, useState } from "react";

// Real-time schema for the app
// - images: Unsplash images referenced by id (optional upserts)
// - reactions: emoji reactions tied to an image
// - comments: comments tied to an image
// - feed: global activity log (reaction/comment events)
export const schema = i.schema({
    entities: {
        images: i.entity({
            unsplashId: i.string(),
            url: i.string(),
            author: i.string(),
            width: i.number(),
            height: i.number(),
            createdAt: i.number(),
        }),
        reactions: i.entity({
            imageId: i.string(),
            emoji: i.string(),
            user: i.string(),
            color: i.string(),
            createdAt: i.number(),
        }),
        comments: i.entity({
            imageId: i.string(),
            text: i.string(),
            user: i.string(),
            color: i.string(),
            createdAt: i.number(),
        }),
        feed: i.entity({
            type: i.string(), // 'reaction' | 'comment'
            message: i.string(),
            imageId: i.string(),
            emoji: i.string(),
            user: i.string(),
            createdAt: i.number(),
        }),
    },
});

export const APP_ID = import.meta.env.VITE_INSTANT_APP_ID;
const isUuid = (v) =>
    typeof v === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        v
    );
export const db =
    APP_ID && isUuid(APP_ID) ? init({ appId: APP_ID, schema }) : null;

export const newId = () => id();

// Fallback realtime store (cross-tab via BroadcastChannel)
const bc =
    typeof window !== "undefined" && "BroadcastChannel" in window
        ? new BroadcastChannel("instant_fallback")
        : null;
const subscribers = new Set();
const localStore = { reactions: [], comments: [], feed: [] };

function emit(type, payload) {
    const msg = { type, payload };
    if (bc) bc.postMessage(msg);
    subscribers.forEach((fn) => {
        try {
            fn(msg);
        } catch {}
    });
}

export function fallbackAddReaction({ imageId, emoji, user, color }) {
    const rid = newId();
    const now = Date.now();
    const reaction = { id: rid, imageId, emoji, user, color, createdAt: now };
    localStore.reactions = [reaction, ...localStore.reactions];
    const fid = newId();
    const feedItem = {
        id: fid,
        type: "reaction",
        message: `User reacted ${emoji} to Image`,
        imageId,
        emoji,
        user,
        createdAt: now,
    };
    localStore.feed = [feedItem, ...localStore.feed];
    emit("reaction:add", reaction);
    emit("feed:add", feedItem);
}

export function fallbackAddComment({ imageId, text, user, color }) {
    const cid = newId();
    const now = Date.now();
    const comment = { id: cid, imageId, text, user, color, createdAt: now };
    localStore.comments = [comment, ...localStore.comments];
    const fid = newId();
    const feedItem = {
        id: fid,
        type: "comment",
        message: `New comment added on Image`,
        imageId,
        user,
        createdAt: now,
    };
    localStore.feed = [feedItem, ...localStore.feed];
    emit("comment:add", comment);
    emit("feed:add", feedItem);
}

export function fallbackDeleteReaction(idToDelete) {
    localStore.reactions = localStore.reactions.filter(
        (r) => r.id !== idToDelete
    );
    emit("reaction:delete", { id: idToDelete });
}

export function fallbackDeleteComment(idToDelete) {
    localStore.comments = localStore.comments.filter(
        (c) => c.id !== idToDelete
    );
    emit("comment:delete", { id: idToDelete });
}

export function useInstantQuery(query) {
    const dbResult = db ? db.useQuery(query) : null;
    const [fallbackData, setFallbackData] = useState({});
    useEffect(() => {
        const compute = () => {
            const out = {};
            for (const key of Object.keys(query)) {
                const q = query[key];
                if (key === "reactions") {
                    const where = q?.$?.where;
                    out.reactions = where?.imageId
                        ? localStore.reactions.filter(
                              (r) => r.imageId === where.imageId
                          )
                        : localStore.reactions.slice();
                } else if (key === "comments") {
                    const where = q?.$?.where;
                    out.comments = where?.imageId
                        ? localStore.comments.filter(
                              (c) => c.imageId === where.imageId
                          )
                        : localStore.comments.slice();
                } else if (key === "feed") {
                    out.feed = localStore.feed.slice();
                }
            }
            setFallbackData(out);
        };
        compute();
        const handler = () => compute();
        if (bc) {
            bc.addEventListener("message", handler);
        }
        subscribers.add(handler);
        return () => {
            if (bc) bc.removeEventListener("message", handler);
            subscribers.delete(handler);
        };
    }, [JSON.stringify(query)]);
    const data = dbResult?.data ?? fallbackData;
    return {
        isLoading: dbResult?.isLoading ?? false,
        error: dbResult?.error ?? null,
        data,
    };
}
