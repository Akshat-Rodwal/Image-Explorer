const BASE_URL = "https://api.unsplash.com";
const ACCESS_KEY = import.meta.env.VITE_UNSPLASH_ACCESS_KEY;

function mockPhotos(count = 18, page = 1) {
    const start = (page - 1) * count;
    const make = (i) => {
        const id = `mock-${start + i}`;
        const picsumId = (start + i) % 1000;
        const small = `https://picsum.photos/id/${picsumId}/400/400`;
        const full = `https://picsum.photos/id/${picsumId}/1600/1200`;
        return {
            id,
            urls: { small, full },
            user: { name: `MockUser${(start + i) % 50}` },
            alt_description: "Mock image",
        };
    };
    return Array.from({ length: count }, (_, i) => make(i));
}

export async function fetchPhotos({ pageParam = 1, perPage = 18 }) {
    if (!ACCESS_KEY) {
        return { page: pageParam, data: mockPhotos(perPage, pageParam) };
    }
    try {
        const url = `${BASE_URL}/photos?page=${pageParam}&per_page=${perPage}`;
        const authHeader = ACCESS_KEY.startsWith("Bearer ")
            ? ACCESS_KEY
            : `Client-ID ${ACCESS_KEY}`;
        const res = await fetch(url, {
            headers: {
                Authorization: authHeader,
            },
        });
        if (!res.ok) {
            throw new Error(`Unsplash error ${res.status}`);
        }
        const data = await res.json();
        return { page: pageParam, data };
    } catch {
        return { page: pageParam, data: mockPhotos(perPage, pageParam) };
    }
}
