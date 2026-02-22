// Smart Query Engine — MongoDB-like fluent API for JSON data
// Usage: query("users").filter({ techStack: "React" }).sort("createdAt", "desc").limit(10).exec()

import { engineRead } from './json-engine';

type SortDirection = 'asc' | 'desc';
type Operator = '$gt' | '$lt' | '$gte' | '$lte' | '$ne' | '$in' | '$nin' | '$regex' | '$exists' | '$contains';

interface FilterCondition {
    [key: string]: any;
}

interface AggregateResult {
    count: number;
    sum?: number;
    avg?: number;
    min?: number;
    max?: number;
    groups?: Record<string, any[]>;
}

class QueryBuilder<T = any> {
    private collection: string;
    private _filters: FilterCondition[] = [];
    private _sort: { field: string; direction: SortDirection } | null = null;
    private _limit: number = Infinity;
    private _skip: number = 0;
    private _select: string[] | null = null;
    private _collectionKey: string | null = null;

    constructor(collection: string) {
        this.collection = collection;
    }

    // Tell the engine which key in the JSON holds the array
    from(key: string): this {
        this._collectionKey = key;
        return this;
    }

    // Simple equality + operator filters
    filter(conditions: FilterCondition): this {
        this._filters.push(conditions);
        return this;
    }

    // Shorthand for common filters
    where(field: string, operator: Operator | '=', value: any): this {
        if (operator === '=') {
            this._filters.push({ [field]: value });
        } else {
            this._filters.push({ [field]: { [operator]: value } });
        }
        return this;
    }

    sort(field: string, direction: SortDirection = 'asc'): this {
        this._sort = { field, direction };
        return this;
    }

    limit(n: number): this {
        this._limit = n;
        return this;
    }

    skip(n: number): this {
        this._skip = n;
        return this;
    }

    select(...fields: string[]): this {
        this._select = fields;
        return this;
    }

    // Pagination helper
    paginate(page: number, pageSize: number): this {
        this._skip = (page - 1) * pageSize;
        this._limit = pageSize;
        return this;
    }

    // Execute the query
    exec(): T[] {
        let data = this.loadData();

        // Apply filters
        for (const filter of this._filters) {
            data = data.filter((item: any) => this.matchFilter(item, filter));
        }

        // Sort
        if (this._sort) {
            const { field, direction } = this._sort;
            data.sort((a: any, b: any) => {
                const aVal = this.getNestedValue(a, field);
                const bVal = this.getNestedValue(b, field);
                if (aVal === bVal) return 0;
                const cmp = aVal < bVal ? -1 : 1;
                return direction === 'desc' ? -cmp : cmp;
            });
        }

        // Skip + Limit
        data = data.slice(this._skip, this._skip + this._limit);

        // Select fields
        if (this._select) {
            const fields = this._select;
            data = data.map((item: any) => {
                const obj: any = {};
                for (const f of fields) obj[f] = this.getNestedValue(item, f);
                return obj;
            });
        }

        return data;
    }

    // Count (without materializing all records)
    count(): number {
        let data = this.loadData();
        for (const filter of this._filters) {
            data = data.filter((item: any) => this.matchFilter(item, filter));
        }
        return data.length;
    }

    // First match
    first(): T | null {
        const results = this.limit(1).exec();
        return results[0] || null;
    }

    // Aggregate functions
    aggregate(field?: string): AggregateResult {
        let data = this.loadData();
        for (const filter of this._filters) {
            data = data.filter((item: any) => this.matchFilter(item, filter));
        }

        const result: AggregateResult = { count: data.length };

        if (field) {
            const values = data.map((item: any) => Number(this.getNestedValue(item, field))).filter((v: number) => !isNaN(v));
            if (values.length > 0) {
                result.sum = values.reduce((a: number, b: number) => a + b, 0);
                result.avg = result.sum / values.length;
                result.min = Math.min(...values);
                result.max = Math.max(...values);
            }
        }

        return result;
    }

    // Group by
    groupBy(field: string): Record<string, T[]> {
        const data = this.exec();
        const groups: Record<string, T[]> = {};
        for (const item of data) {
            const key = String(this.getNestedValue(item, field) || 'undefined');
            if (!groups[key]) groups[key] = [];
            groups[key].push(item);
        }
        return groups;
    }

    // Full-text search across all string fields
    search(query: string): this {
        const q = query.toLowerCase();
        this._filters.push({ __search: q });
        return this;
    }

    // ─── Internal Helpers ───

    private loadData(): any[] {
        const filename = this.collection.endsWith('.json') ? this.collection : `${this.collection}.json`;
        const raw = engineRead<any>(filename);

        // Auto-detect collection array
        if (this._collectionKey) return raw[this._collectionKey] || [];
        if (Array.isArray(raw)) return raw;

        // Try common keys
        for (const key of [this.collection.replace('.json', ''), 'data', 'items', 'records']) {
            if (Array.isArray(raw[key])) return raw[key];
        }

        // Try first array value
        for (const val of Object.values(raw)) {
            if (Array.isArray(val)) return val as any[];
        }

        return [];
    }

    private matchFilter(item: any, filter: FilterCondition): boolean {
        for (const [key, condition] of Object.entries(filter)) {
            // Full-text search
            if (key === '__search') {
                const searchStr = String(condition);
                const allValues = JSON.stringify(item).toLowerCase();
                if (!allValues.includes(searchStr)) return false;
                continue;
            }

            const value = this.getNestedValue(item, key);

            // Operator conditions
            if (condition !== null && typeof condition === 'object' && !Array.isArray(condition)) {
                for (const [op, opVal] of Object.entries(condition)) {
                    const v = opVal as any;
                    switch (op) {
                        case '$gt': if (!(value > v)) return false; break;
                        case '$lt': if (!(value < v)) return false; break;
                        case '$gte': if (!(value >= v)) return false; break;
                        case '$lte': if (!(value <= v)) return false; break;
                        case '$ne': if (value === v) return false; break;
                        case '$in': if (!Array.isArray(v) || !v.includes(value)) return false; break;
                        case '$nin': if (Array.isArray(v) && v.includes(value)) return false; break;
                        case '$regex': if (!new RegExp(v as string, 'i').test(String(value))) return false; break;
                        case '$exists': if ((v && value === undefined) || (!v && value !== undefined)) return false; break;
                        case '$contains': if (!Array.isArray(value) || !value.includes(v)) return false; break;
                    }
                }
            } else {
                // Simple equality
                if (Array.isArray(value)) {
                    if (!value.includes(condition)) return false;
                } else if (value !== condition) {
                    return false;
                }
            }
        }
        return true;
    }

    private getNestedValue(obj: any, path: string): any {
        return path.split('.').reduce((o, k) => o?.[k], obj);
    }
}

// ─── Export ───

export function query<T = any>(collection: string): QueryBuilder<T> {
    return new QueryBuilder<T>(collection);
}

export { QueryBuilder };
