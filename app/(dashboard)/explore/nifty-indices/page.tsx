import { notFound } from "next/navigation";

import { getIndices } from "@/lib/api";
import IndicesTreeMap from "@/components/dashboard/indices-treemap";

export default async function Page() {
  const indices = await getIndices();

  if (!indices) {
    notFound();
  }

  return (
    <div className="px-4 w-full h-full">
      <IndicesTreeMap indices={indices} />
    </div>
  );
}
