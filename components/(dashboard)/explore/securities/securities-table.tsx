"use client";

import { useMemo, useState } from "react";

import { useDataTable } from "@/lib/hooks/use-data-table";
import type { Index } from "@/lib/types";
import type { Metric } from "@/lib/types/metric";
import type { Security, SecurityHolding } from "@/lib/types/security";

import { IndexSelector } from "@/components/(dashboard)/explore/index-selector";
import { SecuritiesMovers } from "@/components/(dashboard)/explore/securities/securities-movers";
import { getSecuritiesColumns } from "@/components/(dashboard)/explore/securities/securities-table-columns";
import { DataTable } from "@/components/data-table";
import { DataTableToolbar } from "@/components/data-table-toolbar";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent } from "@/components/ui/tabs";

type SecuritiesTableProps = {
  data: Security[];
  metrics: Metric[];
  holdings: SecurityHolding[];
  indices: Index[];
};

export function SecuritiesTable({
  data,
  metrics,
  holdings,
  indices,
}: SecuritiesTableProps) {
  const holdingsBySymbol = useMemo(
    () => new Map(holdings.map((holding) => [holding.symbol, holding])),
    [holdings],
  );

  const [selectedIndex, setSelectedIndex] = useState<Index | undefined>(
    () => indices.find((index) => index.name === "NIFTY 50") ?? indices[0],
  );

  const tableData = useMemo(() => {
    if (!selectedIndex) {
      return data;
    }

    const constituents = new Set(
      selectedIndex.constituents.map((constituent) => constituent.securityId),
    );

    return data.filter((security) => constituents.has(security.id));
  }, [data, selectedIndex]);

  const columns = getSecuritiesColumns({ metrics, holdingsBySymbol });

  const hiddenColumns: Record<string, boolean> = {
    isin: false,
    ohlc: false,
    volume: false,
  };
  metrics.forEach((metric) => (hiddenColumns[metric.name] = false));

  const table = useDataTable({
    data: tableData,
    columns,
    getRowId: (row) => row.id.toString(),
    visibilityKey: "securities",
    hiddenColumns,
    pageSize: data.length,
  });

  return (
    <>
      <Tabs defaultValue="outline" className="w-full h-full">
        <div className="flex flex-col h-auto md:h-[calc(100dvh-55px)] px-4">
          <SecuritiesMovers data={tableData} holdings={holdings} />
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 pb-2 md:grid md:grid-cols-[1fr_auto_1fr] md:items-center">
            <Input
              placeholder="Search"
              value={(table.getState().globalFilter as string) ?? ""}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              className="max-w-[300px] justify-self-start"
            />
            <IndexSelector
              indices={indices}
              selectedIndex={selectedIndex}
              onSelect={setSelectedIndex}
              align="center"
              className="sm:justify-center"
            />
            <DataTableToolbar table={table} className="justify-self-end" />
          </div>
          <TabsContent
            value="outline"
            className="flex flex-col gap-4 h-full min-h-0"
          >
            <DataTable
              data={tableData}
              table={table}
              columns={columns}
              skipPagination={true}
            />
          </TabsContent>
        </div>
      </Tabs>
    </>
  );
}
