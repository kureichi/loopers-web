import type { Model, QueryFilter } from 'mongoose';

export async function findOrCreate<T>(
    model: Model<T>,
    filter: QueryFilter<T>,
    docToInsert?: Partial<T>
) {
    const result = await model.findOneAndUpdate(
        filter,
        {
            $setOnInsert: { ...filter, ...docToInsert }
        },
        {
            upsert: true,
            returnDocument: 'after'
        }
    );

    return result;
}
