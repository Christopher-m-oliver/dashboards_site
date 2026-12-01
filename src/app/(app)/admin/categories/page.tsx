import { AdminCategoryManager } from "@/components/admin/admin-category-manager";

export default function AdminCategoriesPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <header className="space-y-2">
        <p className="label-caps text-muted-foreground">
          Administração
        </p>

        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Categorias
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Gerencie as categorias utilizadas para organizar os dashboards.
          </p>
        </div>
      </header>

      <AdminCategoryManager />
    </div>
  );
}