import { Card } from "../ui/card";

interface DataTableProps<T> {
  columns: Array<{ key: string; header: string; render: (row: T) => React.ReactNode }>;
  data?: T[];
  loading?: boolean;
  empty?: string;
  onRowClick?: (row: T) => void;
}

export function DataTable<T>({ columns, data = [], loading, empty = "Sin registros", onRowClick }: DataTableProps<T>) {
  if (loading) {
    return (
      <Card className="overflow-hidden">
        <div className="space-y-3 p-5">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-10 animate-pulse rounded bg-slate-100" />
          ))}
        </div>
      </Card>
    );
  }

  return (
    <Card className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            {columns.map((column) => (
              <th key={column.key} className="px-4 py-3 font-bold">{column.header}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.length === 0 ? (
            <tr><td className="px-4 py-8 text-center text-slate-500" colSpan={columns.length}>{empty}</td></tr>
          ) : (
            data.map((row, index) => (
              <tr key={index} className={onRowClick ? "cursor-pointer hover:bg-slate-50" : ""} onClick={() => onRowClick?.(row)}>
                {columns.map((column) => <td key={column.key} className="px-4 py-3 align-top">{column.render(row)}</td>)}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </Card>
  );
}
