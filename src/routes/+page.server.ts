import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { auth } from '#lib/server/auth.ts';
import Ball from '#lib/server/db/models/ball.ts';
import { isYesterday } from '#lib/utils.js';
import SearchHistory from '#lib/server/db/models/searchHistory.ts';
import { decryptText, encryptText } from '#lib/server/crypto.ts';
import { toSafeInt } from '#lib/utils/number.ts';
import { findOrCreate } from '#lib/server/db/helper.ts';

export const load: PageServerLoad = async (event) => {
    if (!event.locals.user) {
        return redirect(302, '/login');
    }

    const now = new Date();

    const fetchData = async () => {
        const ball = await findOrCreate(
            Ball,
            { userId: event.locals.user?.id },
            { countEncrypted: encryptText('0'), updatedAt: now }
        );
        let count: number | null = null;

        try {
            count = toSafeInt(decryptText(ball.countEncrypted));
        } catch (error) {
            console.error('Decryption failed, resetting count to 0', error);
        }

        if (count === null) {
            ball.countEncrypted = encryptText('0');
            await ball.save();
            count = toSafeInt(decryptText(ball.countEncrypted));
        }

        const ballObject = ball.toObject();

        const searchHistory = (
            await findOrCreate(SearchHistory, { userId: event.locals.user?.id })
        ).toObject();

        return {
            ball: {
                ...ballObject,
                _id: ballObject._id.toString(),
                count
            },
            isClaimed: !isYesterday(ball.updatedAt, now),
            searchHistory: {
                ...searchHistory,
                _id: searchHistory._id.toString()
            }
        };
    };

    return {
        user: event.locals.user,
        now,
        streamResponse: fetchData()
    };
};

export const actions: Actions = {
    signOut: async (event) => {
        await auth.api.signOut({
            headers: event.request.headers
        });
        return redirect(302, '/login');
    },
    push: async (event) => {
        const now = new Date();
        const ball = await findOrCreate(
            Ball,
            { userId: event.locals.user?.id },
            { countEncrypted: encryptText('0'), updatedAt: now }
        );
        const count = toSafeInt(decryptText(ball.countEncrypted));
        if (count === null) return fail(400, 'Please refresh the page.');

        if (!isYesterday(ball.updatedAt, now)) {
            return fail(400, 'Come back tomorrow');
        }

        ball.countEncrypted = encryptText(`${count + 1}`);
        ball.updatedAt = now;
        await ball.save();

        return {
            success: true
        };
    },
    submitSearch: async (event) => {
        const searchHistory = await findOrCreate(SearchHistory, { userId: event.locals.user?.id });

        const formData = await event.request.formData();
        const query = String(formData.get('query') || '').trim();
        if (!query) return fail(400, 'Query must filled');

        const done = () => {
            return redirect(302, `https://www.google.com/search?q=${encodeURIComponent(query)}`, {
                external: true
            });
        };

        if (searchHistory.history.includes(query)) return done();

        searchHistory.history = [query, ...searchHistory.history];
        await searchHistory.save();

        return done();
    }
};
