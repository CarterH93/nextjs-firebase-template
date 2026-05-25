import { getProperties } from "./get-properties";
import { Card, CardContent } from "@/components/ui/card";
import { PropertyCard, type PropertyCardRecord } from "./property-card";

export type PropertyRecord = PropertyCardRecord;

export async function PropertiesList() {
  const properties = await getProperties();

  if (!properties.length) {
    return (
      <Card size="sm" className="border-dashed border-slate-300 bg-slate-50">
        <CardContent className="py-8 text-center text-sm text-slate-500">
          No properties are linked to your account yet.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {properties.map((property) => {
        return <PropertyCard key={property.id} property={property} />;
      })}
    </div>
  );
}
