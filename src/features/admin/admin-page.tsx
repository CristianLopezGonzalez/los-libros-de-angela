import { PageHeader } from "@/components/common/page-header"
import { CollectionsSection } from "@/features/admin/collections-section"
import { SpecialDatesSection } from "@/features/admin/special-dates-section"
import { UsersSection } from "@/features/admin/users-section"

/** Administración (solo administradores): usuarios, fechas especiales y colecciones. */
export function AdminPage() {
  return (
    <article className="max-w-[820px] pb-10">
      <PageHeader title="Administración" intro="Solo para Angela y el otro administrador." />
      <UsersSection />
      <SpecialDatesSection />
      <CollectionsSection />
    </article>
  )
}
