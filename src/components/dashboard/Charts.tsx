'use client';

import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { EmptyState } from '@/components/ui/Common';

const COLORS = ['#4f46e5', '#ff6b4a', '#0e9f6e', '#f59e0b', '#0ea5e9', '#8b5cf6', '#ec4899', '#64748b'];

export function RevenueAreaChart({
    data,
    xKey = 'month',
    yKey = 'revenue',
    label = 'Revenue',
}: {
    data: Array<Record<string, string | number>>;
    xKey?: string;
    yKey?: string;
    label?: string;
}) {
    if (!data.length) {
        return <EmptyState title="No chart data yet" description="Verified transactions will populate this chart." />;
    }
    return (
        <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                    <defs>
                        <linearGradient id="pmRevenue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e4e2da" vertical={false} />
                    <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: '#5b6472' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#5b6472' }} axisLine={false} tickLine={false} />
                    <Tooltip
                        contentStyle={{ borderRadius: 12, border: '1px solid #e4e2da', fontSize: 12 }}
                        formatter={(value: number) => [`৳${Number(value).toLocaleString()}`, label]}
                    />
                    <Area
                        type="monotone"
                        dataKey={yKey}
                        stroke="#4f46e5"
                        strokeWidth={2.5}
                        fill="url(#pmRevenue)"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}

export function BarComparisonChart({
    data,
    xKey = 'month',
    bars,
}: {
    data: Array<Record<string, string | number>>;
    xKey?: string;
    bars: Array<{ key: string; label: string; color: string }>;
}) {
    if (!data.length) {
        return <EmptyState title="No data to visualize" description="Real database records will appear here." />;
    }
    return (
        <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e4e2da" vertical={false} />
                    <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: '#5b6472' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#5b6472' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e4e2da', fontSize: 12 }} />
                    {bars.map((bar) => (
                        <Bar key={bar.key} dataKey={bar.key} name={bar.label} fill={bar.color} radius={[6, 6, 0, 0]} />
                    ))}
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}

export function CategoryPieChart({
    data,
}: {
    data: Array<{ name: string; count: number }>;
}) {
    if (!data.length) {
        return <EmptyState title="No category distribution yet" description="Product categories will appear here once listings exist." />;
    }
    return (
        <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="h-60 w-full flex-1">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            dataKey="count"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={52}
                            outerRadius={82}
                            paddingAngle={3}
                        >
                            {data.map((entry, index) => (
                                <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e4e2da', fontSize: 12 }} />
                    </PieChart>
                </ResponsiveContainer>
            </div>
            <ul className="w-full space-y-2 text-xs sm:w-44">
                {data.map((entry, index) => (
                    <li key={entry.name} className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 truncate">
                            <span
                                className="h-2.5 w-2.5 shrink-0 rounded-full"
                                style={{ background: COLORS[index % COLORS.length] }}
                            />
                            <span className="truncate">{entry.name}</span>
                        </span>
                        <span className="font-bold">{entry.count}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
