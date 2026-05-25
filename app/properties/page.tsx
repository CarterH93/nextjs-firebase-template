import { AddPropertyForm } from "./add-property-form";
import { PropertiesList } from "./properties-list";

export default async function PropertiesPage() {
  return (
    <main className="mx-auto min-h-[calc(100vh-6rem)] max-w-6xl space-y-8 px-5 py-10">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-sky-700">
          Fire Homes
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-950">
          Properties
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-slate-600">
          Add and manage the properties tied to your signed-in account.
        </p>
      </header>

      <AddPropertyForm />

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight text-slate-950">
          Your properties
        </h2>
        <PropertiesList />
      </section>
    </main>
  );
}
