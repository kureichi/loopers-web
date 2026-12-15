export function toSafeInt(str: string) {
    if (typeof str !== 'string' || str.trim() === '') {
        return null;
    }

    const num = Number(str);

    if (!Number.isSafeInteger(num)) {
        return null;
    }

    return num;
}
