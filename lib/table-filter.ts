import type { FilterFn } from "@tanstack/react-table";

type SearchableValue = string | number | null | undefined;

export function createGlobalFilterFn<TData>(
  getSearchableValues: (row: TData) => SearchableValue[],
): FilterFn<TData> {
  return (row, _columnId, filterValue) => {
    const search = String(filterValue).toLowerCase().trim();

    if (!search) return true;

    return getSearchableValues(row.original).some((value) =>
      String(value ?? "")
        .toLowerCase()
        .includes(search),
    );
  };
}
