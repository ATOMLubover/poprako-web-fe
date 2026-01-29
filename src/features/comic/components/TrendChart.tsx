import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp, Box, Maximize2 } from "lucide-react";
import type { ComicPageInfo } from "../types/comic";

type Props = {
  pages: ComicPageInfo[];
};

/**
 * 单元数量趋势图
 * 展示每页的框内/框外单元数量
 */
export default function TrendChart({ pages }: Props) {
  // 转换数据格式
  const data = pages.map((page) => ({
    page: page.index,
    框内: page.inboxUnitCount,
    框外: page.outboxUnitCount,
  }));

  return (
    <div className="h-full w-full rounded-lg border border-gray-200 bg-white p-4">
      {/* 简洁的标题行 */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-gray-600" />
          <h3 className="text-sm font-medium text-gray-700">趋势</h3>
        </div>
        {/* 图例：使用图标代替文字 */}
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <Box className="h-3.5 w-3.5 text-blue-500" />
            <span className="text-gray-600">框内</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Maximize2 className="h-3.5 w-3.5 text-amber-500" />
            <span className="text-gray-600">框外</span>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height="88%">
        <LineChart
          data={data}
          margin={{
            top: 5,
            right: 10,
            left: -10,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f5" />
          <XAxis
            dataKey="page"
            tick={{ fontSize: 11, fill: "#9ca3af" }}
            tickLine={false}
            axisLine={{ stroke: "#e5e7eb" }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#9ca3af" }}
            tickLine={false}
            axisLine={{ stroke: "#e5e7eb" }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#fff",
              borderRadius: "6px",
              border: "1px solid #e5e7eb",
              boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
              fontSize: "12px",
            }}
          />
          <Line
            type="monotone"
            dataKey="框内"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={{ r: 2.5, fill: "#3b82f6" }}
            activeDot={{ r: 4 }}
          />
          <Line
            type="monotone"
            dataKey="框外"
            stroke="#f59e0b"
            strokeWidth={2}
            dot={{ r: 2.5, fill: "#f59e0b" }}
            activeDot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
